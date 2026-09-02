import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient, { getImageUrl, formatViews } from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

export default function MyBookshelfPage() {
  const { user, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('bookmarks'); // 'bookmarks' | 'history'
  const [bookmarks, setBookmarks] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [bmRes, histRes] = await Promise.all([
        axiosClient.get('/library/bookmarks'),
        axiosClient.get('/library/history'),
      ]);
      setBookmarks(bmRes.data);
      setHistory(histRes.data);
    } catch (err) {
      console.error('Lỗi tải tủ sách:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading]);

  const handleRemoveBookmark = async (novelId) => {
    try {
      await axiosClient.post(`/library/bookmarks/${novelId}`);
      setBookmarks((prev) => prev.filter((n) => n.id !== novelId));
    } catch (err) {
      alert('Không thể bỏ theo dõi.');
    }
  };

  const handleRemoveHistory = async (novelId) => {
    try {
      await axiosClient.delete(`/library/history/${novelId}`);
      setHistory((prev) => prev.filter((item) => item.novel_id !== novelId));
    } catch (err) {
      alert('Không thể xóa lịch sử.');
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-10 text-on-surface-variant">
        Đang tải tủ sách của bạn...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex-grow flex items-center justify-center p-6">
        <div className="glass-panel rounded-xl p-8 max-w-md text-center space-y-4">
          <h2 className="font-headline-sm text-headline-sm text-primary">Tủ sách Lumie</h2>
          <p className="text-on-surface-variant">
            Vui lòng đăng nhập để lưu truyện yêu thích và đồng bộ lịch sử đọc của bạn.
          </p>
          <Link
            to="/auth?mode=login"
            className="inline-block bg-primary text-on-primary px-6 py-2.5 rounded-lg font-ui-medium"
          >
            Đăng nhập ngay
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="flex-grow w-full max-w-container-max mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="border-b border-outline-variant/30 pb-4">
        <h1 className="font-headline-lg-mobile md:text-headline-lg text-primary">
          Tủ sách của tôi
        </h1>
        <p className="text-body-sm text-on-surface-variant">
          Quản lý truyện đang theo dõi và tiếp tục những chương bạn đang đọc dở
        </p>
      </div>

      {/* Tabs chuyển đổi */}
      <div className="flex gap-3">
        <button
          onClick={() => setActiveTab('bookmarks')}
          className={`px-5 py-2.5 rounded-lg font-ui-medium flex items-center gap-2 transition-colors ${
            activeTab === 'bookmarks'
              ? 'bg-primary text-on-primary shadow-md'
              : 'bg-surface-container text-on-surface-variant hover:text-on-surface border border-outline-variant/30'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">bookmark</span>
          Đang theo dõi ({bookmarks.length})
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-5 py-2.5 rounded-lg font-ui-medium flex items-center gap-2 transition-colors ${
            activeTab === 'history'
              ? 'bg-primary text-on-primary shadow-md'
              : 'bg-surface-container text-on-surface-variant hover:text-on-surface border border-outline-variant/30'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">history</span>
          Lịch sử đọc ({history.length})
        </button>
      </div>

      {/* Tab 1: Truyện đang theo dõi */}
      {activeTab === 'bookmarks' && (
        <section>
          {bookmarks.length === 0 ? (
            <div className="glass-panel rounded-xl p-12 text-center space-y-4">
              <p className="text-on-surface-variant">Bạn chưa theo dõi bộ truyện nào.</p>
              <Link
                to="/library"
                className="inline-block bg-primary text-on-primary px-5 py-2 rounded-lg font-ui-medium"
              >
                Khám phá Thư viện
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {bookmarks.map((novel) => (
                <div
                  key={novel.id}
                  className="bg-surface-container rounded-lg border border-outline-variant/20 overflow-hidden shadow-md flex flex-col"
                >
                  <Link
                    to={`/novels/${novel.id}`}
                    className="relative aspect-[2/3] overflow-hidden bg-surface-container-low group"
                  >
                    <img
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      alt={novel.title}
                      src={getImageUrl(novel.cover_image)}
                    />
                    <div className="absolute bottom-2 right-2 bg-black/70 text-on-surface px-2 py-0.5 rounded-full text-[11px] flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px] text-tertiary">visibility</span>
                      {formatViews(novel.views)}
                    </div>
                  </Link>
                  <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                    <Link
                      to={`/novels/${novel.id}`}
                      className="font-ui-medium text-on-surface line-clamp-2 hover:text-primary"
                    >
                      {novel.title}
                    </Link>
                    <button
                      onClick={() => handleRemoveBookmark(novel.id)}
                      className="w-full py-1 rounded border border-error/40 text-error text-[12px] hover:bg-error-container/30 transition-colors"
                    >
                      Bỏ theo dõi
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab 2: Lịch sử đọc */}
      {activeTab === 'history' && (
        <section className="space-y-4">
          {history.length === 0 ? (
            <div className="glass-panel rounded-xl p-12 text-center text-on-surface-variant">
              Bạn chưa có lịch sử đọc nào.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {history.map((item) => (
                <div
                  key={item.novel_id}
                  className="glass-panel rounded-xl p-4 flex gap-4 items-center border border-outline-variant/30"
                >
                  <Link to={`/novels/${item.novel_id}`} className="flex-shrink-0">
                    <img
                      src={getImageUrl(item.cover_image)}
                      alt={item.novel_title}
                      className="w-16 h-24 object-cover rounded-lg shadow"
                    />
                  </Link>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <Link
                      to={`/novels/${item.novel_id}`}
                      className="font-ui-medium text-[17px] text-primary hover:underline block truncate"
                    >
                      {item.novel_title}
                    </Link>
                    <p className="text-body-sm text-on-surface truncate">
                      Đọc tới: <strong>Tập {item.volume_number} - Ch. {item.chapter_number}</strong>{item.chapter_title ? `: ${item.chapter_title}` : ''}
                    </p>
                    <p className="text-[12px] text-on-surface-variant">
                      Cập nhật: {new Date(item.updated_at).toLocaleString('vi-VN')}
                    </p>
                    <div className="flex items-center gap-3 pt-1">
                      <Link
                        to={`/chapters/${item.chapter_id}`}
                        className="px-3 py-1 rounded bg-primary text-on-primary text-[13px] font-medium hover:bg-primary/90"
                      >
                        Đọc tiếp →
                      </Link>
                      <button
                        onClick={() => handleRemoveHistory(item.novel_id)}
                        className="text-[12px] text-error hover:underline"
                      >
                        Xóa lịch sử
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}