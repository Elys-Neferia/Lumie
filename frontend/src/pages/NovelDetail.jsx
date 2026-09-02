import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axiosClient, { getImageUrl, formatViews } from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import CommentSection from '../components/CommentSection';

export default function NovelDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [novel, setNovel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openVolumes, setOpenVolumes] = useState({});

  const [bookmarked, setBookmarked] = useState(false);
  const [lastRead, setLastRead] = useState(null);

  useEffect(() => {
    const fetchNovel = async () => {
      setLoading(true);
      try {
        const res = await axiosClient.get(`/novels/${id}`);
        setNovel(res.data);

        const initialOpen = {};
        res.data.volumes?.forEach((v) => {
          initialOpen[v.id] = true;
        });
        setOpenVolumes(initialOpen);
      } catch (err) {
        setError('Không tìm thấy bộ truyện này.');
      } finally {
        setLoading(false);
      }
    };
    fetchNovel();
  }, [id]);

  // Kiểm tra trạng thái Theo dõi & Lịch sử đọc của user hiện tại
  useEffect(() => {
    if (!user) {
      setBookmarked(false);
      setLastRead(null);
      return;
    }
    axiosClient
      .get(`/library/novel-status/${id}`)
      .then((res) => {
        setBookmarked(res.data.bookmarked);
        setLastRead(res.data.lastRead);
      })
      .catch(() => {});
  }, [id, user]);

  const handleToggleBookmark = async () => {
    if (!user) {
      navigate('/auth?mode=login');
      return;
    }
    try {
      const res = await axiosClient.post(`/library/bookmarks/${id}`);
      setBookmarked(res.data.bookmarked);
    } catch (err) {
      alert('Không thể cập nhật trạng thái theo dõi.');
    }
  };

  const toggleVolume = (volId) => {
    setOpenVolumes((prev) => ({ ...prev, [volId]: !prev[volId] }));
  };

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-10 text-on-surface-variant">
        Đang tải thông tin truyện...
      </div>
    );
  }

  if (error || !novel) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center p-10 space-y-4">
        <p className="text-error text-headline-sm">{error}</p>
        <Link to="/" className="bg-primary text-on-primary px-5 py-2 rounded-lg">
          Về trang chủ
        </Link>
      </div>
    );
  }

  const firstVolumeWithChapters = novel.volumes?.find((v) => v.chapters?.length > 0);
  const firstChapter = firstVolumeWithChapters?.chapters?.[0];
  const isOwner = user && user.id === novel.user_id;

  return (
    <main className="flex-grow w-full max-w-container-max mx-auto px-4 md:px-6 py-10 space-y-10">
      {/* Breadcrumb */}
      <div className="text-ui-small text-on-surface-variant flex items-center gap-2">
        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
        <span>/</span>
        <span className="text-on-surface truncate">{novel.title}</span>
      </div>

      {/* Thông tin truyện */}
      <section className="glass-panel rounded-xl p-6 md:p-8 shadow-xl flex flex-col md:flex-row gap-8">
        <div className="w-48 md:w-60 mx-auto md:mx-0 flex-shrink-0">
          <div className="aspect-[2/3] rounded-lg overflow-hidden shadow-2xl border border-outline-variant/30 bg-surface-container-low">
            <img
              src={getImageUrl(novel.cover_image)}
              alt={novel.title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="flex-1 flex flex-col space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-caps text-label-caps uppercase">
              {novel.status}
            </span>
            <span className="text-ui-small text-on-surface-variant flex items-center gap-1">
              <span className="material-symbols-outlined text-[18px] text-tertiary">visibility</span>
              <strong className="text-on-surface">{formatViews(novel.views)}</strong> lượt xem
            </span>
            <span className="text-ui-small text-on-surface-variant">
            Tác giả / Nhóm dịch:{' '}
            <Link
              to={`/users/${novel.user_id}`}
              className="text-primary font-semibold hover:underline"
            >
              {novel.author_name || novel.author_username}
            </Link>
          </span>
          </div>

          <h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary">
            {novel.title}
          </h1>

          {novel.genres?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {novel.genres.map((g) => (
                <Link
                  key={g.id}
                  to={`/library?genre=${g.slug}`}
                  className="px-3 py-0.5 rounded-full bg-surface-container-high text-secondary text-[12px] border border-outline-variant/40 hover:border-primary hover:text-primary transition-colors"
                >
                  {g.name}
                </Link>
              ))}
            </div>
          )}

          <p className="font-body-md text-on-surface-variant whitespace-pre-line leading-relaxed">
            {novel.description || 'Chưa có mô tả cho bộ truyện này.'}
          </p>

          <div className="pt-4 mt-auto flex flex-wrap gap-3">
            {lastRead && (
              <Link
                to={`/chapters/${lastRead.chapter_id}`}
                className="bg-tertiary text-on-tertiary px-6 py-2.5 rounded-lg font-ui-medium hover:opacity-90 transition-opacity shadow-md flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[20px]">play_arrow</span>
                Đọc tiếp Ch. {lastRead.chapter_number}
              </Link>
            )}

            {firstChapter ? (
              <Link
                to={`/chapters/${firstChapter.id}`}
                className="bg-primary text-on-primary px-6 py-2.5 rounded-lg font-ui-medium hover:bg-primary/90 transition-colors shadow-md flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[20px]">menu_book</span>
                Đọc từ đầu
              </Link>
            ) : (
              <span className="px-5 py-2.5 rounded-lg bg-surface-container text-on-surface-variant font-ui-small">
                Chưa có chương nào
              </span>
            )}

            <button
              type="button"
              onClick={handleToggleBookmark}
              className={`px-5 py-2.5 rounded-lg font-ui-medium border transition-colors flex items-center gap-2 ${
                bookmarked
                  ? 'bg-error-container/50 border-error text-error'
                  : 'border-outline-variant text-on-surface hover:border-primary hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">
                {bookmarked ? 'bookmark_added' : 'bookmark_add'}
              </span>
              {bookmarked ? 'Đã theo dõi' : 'Theo dõi'}
            </button>

            {isOwner && (
              <Link
                to="/studio"
                className="border border-primary/50 text-primary px-5 py-2.5 rounded-lg font-ui-medium hover:bg-primary/10 transition-colors flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[20px]">edit</span>
                Quản lý
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Danh sách Tập & Chương */}
      <section className="space-y-6">
        <h2 className="font-headline-sm text-headline-sm text-primary border-b border-outline-variant/30 pb-2">
          Danh sách Tập & Chương
        </h2>

        {!novel.volumes || novel.volumes.length === 0 ? (
          <div className="glass-panel rounded-xl p-8 text-center text-on-surface-variant">
            Truyện hiện chưa có tập nào được đăng tải.
          </div>
        ) : (
          <div className="space-y-4">
            {novel.volumes.map((volume) => (
              <div
                key={volume.id}
                className="bg-surface-container rounded-xl border border-outline-variant/30 overflow-hidden shadow-md"
              >
                <button
                  type="button"
                  onClick={() => toggleVolume(volume.id)}
                  className="w-full px-6 py-4 flex items-center justify-between bg-surface-container-high/60 hover:bg-surface-container-high transition-colors text-left"
                >
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-0.5 rounded bg-primary/20 text-primary font-label-caps text-label-caps">
                      Tập {volume.volume_number}
                    </span>
                    <h3 className="font-ui-medium text-on-surface text-[17px]">
                      {volume.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-3 text-on-surface-variant">
                    <span className="text-ui-small">{volume.chapters?.length || 0} chương</span>
                    <span className="material-symbols-outlined">
                      {openVolumes[volume.id] ? 'expand_less' : 'expand_more'}
                    </span>
                  </div>
                </button>

                {openVolumes[volume.id] && (
                  <div className="divide-y divide-outline-variant/20">
                    {!volume.chapters || volume.chapters.length === 0 ? (
                      <p className="px-6 py-4 text-body-sm text-on-surface-variant italic">
                        Chưa có chương nào trong tập này.
                      </p>
                    ) : (
                      volume.chapters.map((chapter) => (
                        <Link
                          key={chapter.id}
                          to={`/chapters/${chapter.id}`}
                          className="px-6 py-3.5 flex items-center justify-between hover:bg-surface-container-low transition-colors group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="text-secondary font-label-caps text-ui-small">
                              Ch. {chapter.chapter_number}
                            </span>
                            <span className="text-on-surface group-hover:text-primary transition-colors truncate">
                              {chapter.title}
                            </span>
                            {lastRead?.chapter_id === chapter.id && (
                              <span className="px-2 py-0.5 rounded bg-tertiary/20 text-tertiary text-[11px] font-medium">
                                Đang đọc
                              </span>
                            )}
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bình luận */}
      <CommentSection novelId={novel.id} />
    </main>
  );
}