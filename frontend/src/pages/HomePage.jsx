import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axiosClient, { getImageUrl, formatViews } from '../api/axiosClient';
import Reveal3D from '../components/Reveal3D';

export default function HomePage() {
  const [novels, setNovels] = useState([]);
  const [topNovels, setTopNovels] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [novelsRes, topRes, genresRes] = await Promise.all([
          axiosClient.get('/novels', {
            params: searchQuery ? { search: searchQuery } : {},
          }),
          axiosClient.get('/novels', {
            params: { sort: 'views', limit: 5 },
          }),
          axiosClient.get('/genres'),
        ]);
        setNovels(novelsRes.data);
        setTopNovels(topRes.data);
        setGenres(genresRes.data);
      } catch (err) {
        console.error('Lỗi tải dữ liệu trang chủ:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [searchQuery]);

  const featuredNovel = topNovels[0] || novels[0];

  return (
    <main className="flex-grow w-full max-w-container-max mx-auto px-4 md:px-6 py-10 space-y-16">
      {/* Hero Section  */}
      {!searchQuery && (
        <section className="glass-panel relative rounded-2xl overflow-hidden min-h-[380px] md:h-[460px] flex items-center justify-center">
          <div className="relative z-10 w-full px-6 md:px-10 py-8 flex flex-col md:flex-row items-center gap-10">
            <div className="md:w-1/2 space-y-5">
              <span className="inline-block px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-caps text-label-caps uppercase tracking-wider">
                Featured Series
              </span>
              <h1 className="font-display-lg text-headline-lg md:text-display-lg text-primary">
                {featuredNovel ? featuredNovel.title : 'Khám phá thế giới Light Novel tại Lumie'}
              </h1>
              <p className="font-reading-body text-body-md md:text-reading-body text-on-surface-variant line-clamp-3">
                {featuredNovel?.description ||
                  'Nơi đọc và đăng tải những bộ Light Novel hấp dẫn kèm tranh minh họa sắc nét.'}
              </p>
              <div className="flex items-center gap-4 pt-2">
                {featuredNovel ? (
                  <>
                    <Link
                      to={`/novels/${featuredNovel.id}`}
                      className="bg-primary text-on-primary px-6 py-2.5 rounded-lg font-ui-medium hover:bg-primary/90 transition-colors shadow-sm"
                    >
                      Đọc ngay
                    </Link>
                    <span className="text-ui-small text-on-surface-variant flex items-center gap-1">
                      <span className="material-symbols-outlined text-[18px] text-tertiary">visibility</span>
                      {formatViews(featuredNovel.views)} lượt xem
                    </span>
                  </>
                ) : (
                  <Link
                    to="/studio"
                    className="bg-primary text-on-primary px-6 py-2.5 rounded-lg font-ui-medium hover:bg-primary/90 transition-colors shadow-sm"
                  >
                    Đăng truyện đầu tiên
                  </Link>
                )}
              </div>
            </div>

            <div className="hidden md:flex md:w-1/2 justify-end">
              <img
                className="w-60 aspect-[2/3] object-cover rounded-lg shadow-2xl transform rotate-3 hover:rotate-0 transition-transform duration-500 border border-white/20"
                alt={featuredNovel?.title || 'Featured cover'}
                src={
                  <img
                className="w-60 aspect-[2/3] object-cover rounded-lg shadow-2xl transform rotate-3 hover:rotate-0 transition-transform duration-500 border border-white/20"
                alt={featuredNovel?.title || 'Featured cover'}
                src={getImageUrl(featuredNovel?.cover_image)}
              />
                }
              />
            </div>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Danh sách truyện chính */}
        <div className="lg:col-span-8 space-y-12">
          <section>
            <div className="glass-panel rounded-xl px-5 py-3 flex justify-between items-center mb-6">
              <h2 className="font-headline-sm text-headline-sm text-primary">
                {searchQuery ? `Kết quả tìm kiếm: "${searchQuery}"` : 'Mới cập nhật'}
              </h2>
              <Link
                to="/library"
                className="font-ui-small text-ui-small text-secondary hover:underline flex items-center"
              >
                Xem thư viện <span className="material-symbols-outlined text-[16px] ml-1">arrow_forward</span>
              </Link>
            </div>

            {loading ? (
              <p className="text-on-surface-variant">Đang tải danh sách truyện...</p>
            ) : novels.length === 0 ? (
              <div className="glass-panel rounded-xl p-10 text-center space-y-4">
                <p className="text-on-surface-variant">Chưa có bộ truyện nào.</p>
                <Link
                  to="/studio"
                  className="inline-block bg-primary text-on-primary px-5 py-2 rounded-lg font-ui-medium"
                >
                  + Đăng bộ truyện đầu tiên
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
                {novels.map((novel, idx) => (
                  <Reveal3D key={novel.id} delay={(idx % 4) * 60}>
                    <Link
                      to={`/novels/${novel.id}`}
                      className="block h-full group glass-panel rounded-lg overflow-hidden book-card-hover transition-all duration-300 hover:border-primary/50"
                    >
                      <div className="relative aspect-[2/3] overflow-hidden bg-surface-container-low">
                        <img
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          alt={novel.title}
                          src={getImageUrl(novel.cover_image)}
                        />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex justify-center items-center">
                          <span className="bg-primary text-on-primary px-4 py-1.5 rounded-full font-ui-small flex items-center gap-1 shadow-md">
                            <span className="material-symbols-outlined text-[16px]">menu_book</span> Đọc
                          </span>
                        </div>
                        <div className="absolute top-2 left-2 bg-secondary-container/90 text-on-secondary-container px-2 py-0.5 rounded font-label-caps text-[10px] uppercase">
                          {novel.status}
                        </div>
                        <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-0.5 rounded-full text-[11px] flex items-center gap-1">
                          <span className="material-symbols-outlined text-[13px] text-tertiary">visibility</span>
                          {formatViews(novel.views)}
                        </div>
                      </div>
                      <div className="p-3">
                        <h3 className="font-ui-medium text-ui-medium text-on-surface line-clamp-2 mb-1 group-hover:text-primary transition-colors">
                          {novel.title}
                        </h3>
                        <p className="font-ui-small text-[12px] text-on-surface-variant truncate">
                          {novel.author_name || novel.author_username}
                        </p>
                      </div>
                    </Link>
                  </Reveal3D>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Sidebar: Top Ranking & Popular Tags */}
        <aside className="lg:col-span-4 space-y-10">
          <Reveal3D>
            <div className="glass-panel rounded-xl p-6 shadow-lg">
              <h2 className="font-headline-sm text-[20px] text-primary mb-5 flex items-center gap-2">
                <span className="material-symbols-outlined text-tertiary">trending_up</span>
                Top Ranking
              </h2>
              <div className="space-y-3">
                {topNovels.length === 0 ? (
                  <p className="text-ui-small text-on-surface-variant">Chưa có dữ liệu xếp hạng.</p>
                ) : (
                  topNovels.map((novel, idx) => (
                    <Link
                      key={novel.id}
                      to={`/novels/${novel.id}`}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-container/60 transition-all duration-200 group border border-transparent hover:border-primary/40"
                    >
                      <span
                        className={`font-display-lg text-[22px] font-bold w-6 text-center ${
                          idx === 0
                            ? 'text-tertiary'
                            : idx === 1
                            ? 'text-primary'
                            : idx === 2
                            ? 'text-secondary'
                            : 'text-on-surface-variant/50'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <img
                        className="w-10 h-14 object-cover rounded shadow-sm"
                        alt={novel.title}
                        src={getImageUrl(novel.cover_image)}
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-ui-medium text-on-surface truncate group-hover:text-primary">
                          {novel.title}
                        </h4>
                        <p className="font-ui-small text-[12px] text-on-surface-variant flex items-center gap-1 mt-0.5">
                          <span className="material-symbols-outlined text-[14px] text-tertiary">visibility</span>
                          {formatViews(novel.views)} lượt xem
                        </p>
                      </div>
                    </Link>
                  ))
                )}
              </div>
              <Link
                to="/library?sort=views"
                className="block text-center w-full mt-4 py-2 text-primary font-ui-small border border-outline-variant rounded-lg hover:bg-surface-container/60 transition-colors"
              >
                Xem toàn bộ bảng xếp hạng
              </Link>
            </div>
          </Reveal3D>

          {/* Popular Tags */}
          <Reveal3D delay={100}>
            <div className="glass-panel rounded-xl p-6 shadow-lg">
              <h2 className="font-headline-sm text-[20px] text-primary mb-4">Thể loại</h2>
              <div className="flex flex-wrap gap-2">
                {genres.map((g) => (
                  <Link
                    key={g.id}
                    to={`/library?genre=${g.slug}`}
                    className="px-3 py-1 bg-surface-container/70 text-on-surface rounded-full text-[12px] hover:bg-primary hover:text-on-primary transition-colors border border-outline-variant/30"
                  >
                    {g.name}
                  </Link>
                ))}
              </div>
            </div>
          </Reveal3D>
        </aside>
      </div>
    </main>
  );
}