import { useRef, useState } from 'react';
import axiosClient from '../api/axiosClient';

// Chuyển văn bản thô từ ô nhập thành HTML sạch (<p> và <img>) khi lưu
export function formatTextToHtml(rawText) {
  if (!rawText) return '';
  return rawText
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      if (/^<(p|img|h1|h2|h3|div|blockquote)/i.test(line)) {
        return line;
      }
      return `<p>${line}</p>`;
    })
    .join('\n');
}

// Chuyển HTML từ DB về lại dạng dễ đọc/sửa trong ô soạn thảo
export function htmlToEditableText(html) {
  if (!html) return '';
  return html
    .replace(/<\/p>\s*/gi, '\n\n')
    .replace(/<p[^>]*>/gi, '')
    .replace(/(<img[^>]*>)/gi, '\n$1\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export default function ChapterEditor({
  initialData,
  onSave,
  onCancel,
  saving,
}) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [chapterNumber, setChapterNumber] = useState(
    initialData?.chapter_number ?? 1
  );
  const [rawContent, setRawContent] = useState(
    initialData?.content ? htmlToEditableText(initialData.content) : ''
  );
  const [previewMode, setPreviewMode] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const insertAtCursor = (textToInsert) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      setRawContent((prev) => prev + textToInsert);
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const updated =
      rawContent.substring(0, start) +
      textToInsert +
      rawContent.substring(end);
    setRawContent(updated);

    setTimeout(() => {
      textarea.focus();
      const newPos = start + textToInsert.length;
      textarea.setSelectionRange(newPos, newPos);
    }, 0);
  };

  const wrapSelection = (tag) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = rawContent.substring(start, end) || 'văn bản';
    const wrapped = `<${tag}>${selected}</${tag}>`;
    const updated =
      rawContent.substring(0, start) + wrapped + rawContent.substring(end);
    setRawContent(updated);
  };

  // Upload ảnh minh họa lên Backend và chèn thẻ <img> vào chương
  const handleUploadIllustration = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImg(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await axiosClient.post('/upload?type=illustration', formData);
      const imgTag = `\n\n<img src="${res.data.url}" alt="Minh họa" />\n\n`;
      insertAtCursor(imgTag);
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi khi upload ảnh minh họa.');
    } finally {
      setUploadingImg(false);
      e.target.value = ''; // Reset input để chọn lại cùng file nếu muốn
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const htmlContent = formatTextToHtml(rawContent);
    if (chapterNumber === '' || chapterNumber === undefined || !htmlContent) {
      alert('Vui lòng nhập số chương và nội dung chương.');
      return;
    }
    onSave({
      title: title.trim(),
      chapter_number: Number(chapterNumber),
      content: htmlContent,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="sm:col-span-1">
          <label className="block text-ui-small text-on-surface-variant mb-1">
            Số chương *
          </label>
          <input
            type="number"
            step="0.1"
            required
            value={chapterNumber}
            onChange={(e) => setChapterNumber(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface focus:outline-none focus:border-primary"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="block text-ui-small text-on-surface-variant mb-1">
            Tên chương 
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="vd: Chương 1: Cuộc gặp gỡ định mệnh"
            className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      <div className="rounded-xl border border-outline-variant/40 overflow-hidden bg-surface-container-low">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-surface-container-high border-b border-outline-variant/30">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={previewMode}
              onClick={() => wrapSelection('b')}
              className="px-2.5 py-1 rounded bg-surface-container hover:bg-surface-bright text-on-surface font-bold text-ui-small disabled:opacity-40"
              title="In đậm"
            >
              B
            </button>
            <button
              type="button"
              disabled={previewMode}
              onClick={() => wrapSelection('i')}
              className="px-2.5 py-1 rounded bg-surface-container hover:bg-surface-bright text-on-surface italic text-ui-small disabled:opacity-40"
              title="In nghiêng"
            >
              I
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUploadIllustration}
              className="hidden"
            />
            <button
              type="button"
              disabled={previewMode || uploadingImg}
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1 rounded bg-secondary-container text-on-secondary-container hover:bg-primary hover:text-on-primary transition-colors text-ui-small flex items-center gap-1.5 disabled:opacity-40"
            >
              <span className="material-symbols-outlined text-[18px]">
                add_photo_alternate
              </span>
              {uploadingImg ? 'Đang tải ảnh...' : 'Chèn ảnh minh họa'}
            </button>
          </div>

          <div className="flex bg-surface-container rounded-lg p-0.5 border border-outline-variant/30">
            <button
              type="button"
              onClick={() => setPreviewMode(false)}
              className={`px-3 py-1 rounded text-ui-small ${
                !previewMode
                  ? 'bg-primary text-on-primary font-medium'
                  : 'text-on-surface-variant'
              }`}
            >
              Soạn thảo
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode(true)}
              className={`px-3 py-1 rounded text-ui-small flex items-center gap-1 ${
                previewMode
                  ? 'bg-primary text-on-primary font-medium'
                  : 'text-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">
                visibility
              </span>
              Xem trước
            </button>
          </div>
        </div>

        {previewMode ? (
          <div
            className="chapter-content p-6 min-h-[360px] max-h-[520px] overflow-y-auto font-reading-body text-reading-body bg-background"
            dangerouslySetInnerHTML={{
              __html:
                formatTextToHtml(rawContent) ||
                '<p class="opacity-50">Chưa có nội dung để xem trước...</p>',
            }}
          />
        ) : (
          <textarea
            ref={textareaRef}
            rows={15}
            value={rawContent}
            onChange={(e) => setRawContent(e.target.value)}
            placeholder="Nhập hoặc dán nội dung chương truyện vào đây...&#10;&#10;Mẹo: Đặt con trỏ ở dòng muốn chèn tranh và bấm nút 'Chèn ảnh minh họa' ở trên."
            className="w-full p-4 bg-transparent text-on-surface font-body-md focus:outline-none resize-y min-h-[360px]"
          />
        )}
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-5 py-2 rounded-lg border border-outline-variant text-on-surface-variant hover:text-on-surface"
        >
          Hủy
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2 rounded-lg bg-primary text-on-primary font-ui-medium hover:bg-primary/90 disabled:opacity-50"
        >
          {saving ? 'Đang lưu...' : initialData ? 'Cập nhật chương' : 'Đăng chương'}
        </button>
      </div>
    </form>
  );
}