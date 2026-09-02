import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import CommentSection from '../components/CommentSection';
const THEMES = {
  dark: {
    name: "Tối",
    bg: "bg-[#13131b]",
    text: "text-[#e4e1ed]",
    panel: "bg-[#1f1f27] border-[#464554]/40",
  },
  sepia: {
    name: "Vàng giấy",
    bg: "bg-[#f4ecd8]",
    text: "text-[#3b2e1e]",
    panel: "bg-[#eae0c8] border-[#c8b99b]",
  },
  light: {
    name: "Sáng",
    bg: "bg-[#ffffff]",
    text: "text-[#1f2937]",
    panel: "bg-[#f3f4f6] border-[#d1d5db]",
  },
};

export default function ReadChapter() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [chapter, setChapter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showSettings, setShowSettings] = useState(false);

  // Cấu hình đọc truyện lưu trong localStorage
  const { theme: globalTheme } = useTheme();

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('reader_theme');
    return saved === 'sepia' ? 'sepia' : globalTheme;
  });

  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setTheme(globalTheme);
  }, [globalTheme]);
  const [fontSize, setFontSize] = useState(
    () => Number(localStorage.getItem("reader_fontSize")) || 18,
  );
  const [fontFamily, setFontFamily] = useState(
    () => localStorage.getItem("reader_font") || "serif",
  );

  useEffect(() => {
    localStorage.setItem("reader_theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("reader_fontSize", String(fontSize));
  }, [fontSize]);

  useEffect(() => {
    localStorage.setItem("reader_font", fontFamily);
  }, [fontFamily]);

  useEffect(() => {
    const fetchChapter = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await axiosClient.get(`/chapters/${id}`);
        setChapter(res.data);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (err) {
        setError("Không tìm thấy chương truyện này.");
      } finally {
        setLoading(false);
      }
    };
    fetchChapter();
  }, [id]);

  // Hỗ trợ phím mũi tên Trái / Phải để chuyển chương
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!chapter) return;
      if (e.key === "ArrowLeft" && chapter.prevChapterId) {
        navigate(`/chapters/${chapter.prevChapterId}`);
      } else if (e.key === "ArrowRight" && chapter.nextChapterId) {
        navigate(`/chapters/${chapter.nextChapterId}`);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [chapter, navigate]);
  
  // Tự động lưu lịch sử đọc vào Database nếu đã đăng nhập
  useEffect(() => {
    if (user && chapter) {
      axiosClient
        .post("/library/history", {
          novel_id: chapter.novel_id,
          chapter_id: chapter.id,
        })
        .catch(() => {});
    }
  }, [user, chapter]);

  const currentTheme = THEMES[theme] || THEMES.dark;

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-10 text-on-surface-variant">
        Đang tải nội dung chương...
      </div>
    );
  }

  if (error || !chapter) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center p-10 space-y-4">
        <p className="text-error text-headline-sm">{error}</p>
        <Link
          to="/"
          className="bg-primary text-on-primary px-5 py-2 rounded-lg"
        >
          Về trang chủ
        </Link>
      </div>
    );
  }

  const NavigationBar = () => (
    <div className="flex items-center justify-between gap-3 py-4">
      {chapter.prevChapterId ? (
        <Link
          to={`/chapters/${chapter.prevChapterId}`}
          className="px-4 py-2 rounded-lg bg-primary text-on-primary font-ui-small flex items-center gap-1 hover:bg-primary/90 transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">
            chevron_left
          </span>
          Chương trước
        </Link>
      ) : (
        <span className="px-4 py-2 rounded-lg border border-outline-variant/40 opacity-40 font-ui-small cursor-not-allowed">
          Chương trước
        </span>
      )}

      <Link
        to={`/novels/${chapter.novel_id}`}
        className="px-4 py-2 rounded-lg border border-outline-variant/50 font-ui-small hover:border-primary transition-colors flex items-center gap-1"
      >
        <span className="material-symbols-outlined text-[18px]">list</span>
        Mục lục
      </Link>

      {chapter.nextChapterId ? (
        <Link
          to={`/chapters/${chapter.nextChapterId}`}
          className="px-4 py-2 rounded-lg bg-primary text-on-primary font-ui-small flex items-center gap-1 hover:bg-primary/90 transition-colors"
        >
          Chương sau
          <span className="material-symbols-outlined text-[18px]">
            chevron_right
          </span>
        </Link>
      ) : (
        <span className="px-4 py-2 rounded-lg border border-outline-variant/40 opacity-40 font-ui-small cursor-not-allowed">
          Chương sau
        </span>
      )}
    </div>
  );

  return (
    <div
      className={`flex-grow transition-colors duration-300 ${currentTheme.bg} ${currentTheme.text}`}
    >
      <div className="max-w-3xl mx-auto px-4 md:px-8 py-8">
        {/* Header thông tin chương & Nút cài đặt */}
        <div className="flex flex-col gap-3 border-b border-outline-variant/30 pb-6 mb-6">
          <div className="flex items-center justify-between gap-4">
            <Link
              to={`/novels/${chapter.novel_id}`}
              className="text-primary font-ui-medium hover:underline flex items-center gap-1 truncate"
            >
              <span className="material-symbols-outlined text-[18px]">
                arrow_back
              </span>
              {chapter.novel_title}
            </Link>

            <button
              type="button"
              onClick={() => setShowSettings(!showSettings)}
              className={`px-3 py-1.5 rounded-lg border text-ui-small flex items-center gap-1.5 transition-colors ${currentTheme.panel}`}
            >
              <span className="material-symbols-outlined text-[18px]">
                tune
              </span>
              Tùy chỉnh
            </button>
          </div>

          <div className="text-center space-y-1 pt-2">
            <p className="text-ui-small opacity-75">
              Tập {chapter.volume_number}: {chapter.volume_title}
            </p>
            <h1 className="font-headline-lg-mobile md:text-headline-lg font-bold">
              Chương {chapter.chapter_number}{chapter.title ? `: ${chapter.title}` : ''}
            </h1>
          </div>

          {/* Bảng tùy chỉnh giao diện đọc */}
          {showSettings && (
            <div
              className={`mt-4 p-4 rounded-xl border space-y-4 ${currentTheme.panel}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="text-ui-small font-medium">Màu nền:</span>
                <div className="flex gap-2">
                  {Object.entries(THEMES).map(([key, item]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setTheme(key)}
                      className={`px-3 py-1 rounded-md text-ui-small border ${
                        theme === key
                          ? "border-primary ring-2 ring-primary/50 font-semibold"
                          : "border-outline-variant/40 opacity-80"
                      }`}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="text-ui-small font-medium">
                  Cỡ chữ ({fontSize}px):
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFontSize((s) => Math.max(14, s - 2))}
                    className="px-3 py-1 rounded border border-outline-variant/50 hover:border-primary"
                  >
                    A-
                  </button>
                  <button
                    type="button"
                    onClick={() => setFontSize(18)}
                    className="px-3 py-1 rounded border border-outline-variant/50 text-ui-small"
                  >
                    Mặc định
                  </button>
                  <button
                    type="button"
                    onClick={() => setFontSize((s) => Math.min(28, s + 2))}
                    className="px-3 py-1 rounded border border-outline-variant/50 hover:border-primary"
                  >
                    A+
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="text-ui-small font-medium">Phông chữ:</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFontFamily("serif")}
                    className={`px-3 py-1 rounded border text-ui-small ${
                      fontFamily === "serif"
                        ? "border-primary font-semibold"
                        : "border-outline-variant/40"
                    }`}
                  >
                    Có chân (Sách)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFontFamily("sans")}
                    className={`px-3 py-1 rounded border text-ui-small ${
                      fontFamily === "sans"
                        ? "border-primary font-semibold"
                        : "border-outline-variant/40"
                    }`}
                  >
                    Không chân (Hiện đại)
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <NavigationBar />

        {/* Nội dung chương (bao gồm văn bản HTML + Ảnh minh họa) */}
        <article
          style={{ fontSize: `${fontSize}px` }}
          className={`chapter-content py-6 ${
            fontFamily === "serif" ? "font-reading-body" : "font-body-md"
          }`}
          dangerouslySetInnerHTML={{ __html: chapter.content }}
        />

        <div className="border-t border-outline-variant/30 pt-4 mt-8">
          <NavigationBar />
          <div>
            {/*khung binh luận*/}
            <div className="mt-8">
              <CommentSection
                novelId={chapter.novel_id}
                chapterId={chapter.id}
                theme={theme}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
