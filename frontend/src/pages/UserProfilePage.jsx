import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axiosClient, { getImageUrl, formatViews } from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import {
  COSMETIC_CATALOG,
  UserAvatar,
  NameplateBar,
  ProfileEffectOverlay,
  getNameEffectClass,
} from '../components/Cosmetics';

export default function UserProfilePage() {
  const { id } = useParams();
  const { user: currentUser, setUser, loading: authLoading } = useAuth();

  const targetUserId = id || currentUser?.id;
  const isOwnProfile = Boolean(currentUser && targetUserId && Number(targetUserId) === currentUser.id);

  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // State Chỉnh sửa hồ sơ
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    display_name: '',
    bio: '',
    avatar_url: '',
    banner_url: '',
  });
  const [uploading, setUploading] = useState({ avatar: false, banner: false });
  const [saving, setSaving] = useState(false);

  // State Tủ đồ Cosmetic
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [cosmeticForm, setCosmeticForm] = useState({
    avatar_frame: 'none',
    nameplate_theme: 'none',
    name_effect: 'none',
    profile_effect: 'none',
    custom_frame_url: '',
  });
  const [savingCosmetic, setSavingCosmetic] = useState(false);

  // State Đổi mật khẩu
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwMessage, setPwMessage] = useState({ type: '', text: '' });

  const fetchProfile = async (uid) => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosClient.get(`/users/${uid}`);
      const u = res.data.user;
      setProfileData(res.data);
      setEditForm({
        display_name: u.display_name || '',
        bio: u.bio || '',
        avatar_url: u.avatar_url || '',
        banner_url: u.banner_url || '',
      });
      setCosmeticForm({
        avatar_frame: u.avatar_frame || 'none',
        nameplate_theme: u.nameplate_theme || 'none',
        name_effect: u.name_effect || 'none',
        profile_effect: u.profile_effect || 'none',
        custom_frame_url: u.custom_frame_url || '',
      });
    } catch (err) {
      setError('Không tìm thấy hồ sơ người dùng này.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (targetUserId) {
      setIsEditing(false);
      setIsCustomizing(false);
      fetchProfile(targetUserId);
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [targetUserId, authLoading]);

  const handleUploadImage = async (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading((prev) => ({ ...prev, [type]: true }));
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await axiosClient.post(`/upload?type=${type}`, formData);
      const field = type === 'avatar' ? 'avatar_url' : 'banner_url';
      setEditForm((prev) => ({ ...prev, [field]: res.data.path }));
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi upload ảnh.');
    } finally {
      setUploading((prev) => ({ ...prev, [type]: false }));
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await axiosClient.put('/users/profile', editForm);
      setProfileData((prev) => ({ ...prev, user: res.data.user }));
      setUser(res.data.user);
      setIsEditing(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi khi lưu hồ sơ.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCosmetics = async (e) => {
    e.preventDefault();
    setSavingCosmetic(true);
    try {
      const res = await axiosClient.put('/users/cosmetics', cosmeticForm);
      setProfileData((prev) => ({ ...prev, user: res.data.user }));
      setUser(res.data.user);
      setIsCustomizing(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi khi lưu hiệu ứng.');
    } finally {
      setSavingCosmetic(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwMessage({ type: '', text: '' });
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwMessage({ type: 'error', text: 'Mật khẩu xác nhận không khớp.' });
      return;
    }

    try {
      const res = await axiosClient.put('/users/password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwMessage({ type: 'success', text: res.data.message });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwMessage({
        type: 'error',
        text: err.response?.data?.message || 'Không thể đổi mật khẩu.',
      });
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-10 text-on-surface-variant">
        Đang tải hồ sơ...
      </div>
    );
  }

  if (!targetUserId) {
    return (
      <div className="flex-grow flex items-center justify-center p-6">
        <div className="glass-panel rounded-xl p-8 max-w-md text-center space-y-4">
          <h2 className="font-headline-sm text-headline-sm text-primary">Hồ sơ cá nhân</h2>
          <p className="text-on-surface-variant">Vui lòng đăng nhập để xem và trang trí hồ sơ của bạn.</p>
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

  if (error || !profileData) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center p-10 space-y-4">
        <p className="text-error text-headline-sm">{error}</p>
        <Link to="/" className="bg-primary text-on-primary px-5 py-2 rounded-lg">
          Về trang chủ
        </Link>
      </div>
    );
  }

  const { user: profileUser, novels, stats } = profileData;
  const displayName = profileUser.display_name || profileUser.username;

  // Nếu đang mở Tủ đồ Trang trí thì xem trước (Live Preview) trực tiếp ngay trên thẻ Hồ sơ!
  const activeCosmetics = isCustomizing ? cosmeticForm : profileUser;

  return (
    <main className="flex-grow w-full max-w-container-max mx-auto px-4 md:px-6 py-10 space-y-10">
      {/* Thẻ Hồ sơ chính kèm Lớp phủ Hiệu ứng (Profile Effect Overlay) */}
      <section className="relative glass-panel rounded-2xl overflow-hidden border border-outline-variant/30 shadow-2xl">
        <ProfileEffectOverlay effect={activeCosmetics.profile_effect} />

        {/* Banner Ảnh bìa */}
        <div className="relative h-44 md:h-60 bg-gradient-to-r from-secondary-container via-surface-container-high to-primary/30 overflow-hidden">
          {(isEditing ? editForm.banner_url : profileUser.banner_url) && (
            <img
              src={getImageUrl(isEditing ? editForm.banner_url : profileUser.banner_url)}
              alt="Profile Banner"
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-surface-container/95 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 px-6 md:px-10 pb-8">
          {/* Hàng Avatar (có Khung) */}
          <div className="relative flex flex-wrap items-end justify-between gap-4 -mt-14 md:-mt-16 mb-6">
            <UserAvatar
              user={profileUser}
              size="xl"
              previewOverride={{
                avatar_url: isEditing ? editForm.avatar_url : profileUser.avatar_url,
                avatar_frame: activeCosmetics.avatar_frame,
                custom_frame_url: activeCosmetics.custom_frame_url,
              }}
            />

            {isOwnProfile && !isEditing && (
              <div className="flex flex-wrap gap-2.5">
                <button
                  onClick={() => setIsCustomizing(!isCustomizing)}
                  className={`px-4 py-2 rounded-lg font-ui-small font-medium flex items-center gap-1.5 transition-colors ${
                    isCustomizing
                      ? 'bg-tertiary text-on-tertiary'
                      : 'bg-secondary-container text-on-secondary-container hover:bg-primary hover:text-on-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                  {isCustomizing ? 'Đang xem trước hiệu ứng' : 'Trang trí hiệu ứng'}
                </button>
                <button
                  onClick={() => {
                    setIsCustomizing(false);
                    setIsEditing(true);
                  }}
                  className="px-4 py-2 rounded-lg bg-primary text-on-primary font-ui-small font-medium hover:bg-primary/90 flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">edit</span>
                  Sửa hồ sơ
                </button>
                <button
                  onClick={() => {
                    setPwMessage({ type: '', text: '' });
                    setShowPasswordModal(!showPasswordModal);
                  }}
                  className="px-4 py-2 rounded-lg border border-outline-variant text-on-surface hover:border-primary font-ui-small flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">lock</span>
                  Đổi mật khẩu
                </button>
              </div>
            )}
          </div>

          {/* Tủ đồ Trang trí Hiệu ứng */}
          {isOwnProfile && isCustomizing && (
            <form
              onSubmit={handleSaveCosmetics}
              className="mb-8 p-6 rounded-xl bg-surface-container-low/95 border border-primary/40 space-y-5 shadow-xl"
            >
              <div className="flex justify-between items-center border-b border-outline-variant/30 pb-3">
                <div>
                  <h2 className="font-headline-sm text-[20px] text-primary">
                    Tủ đồ Trang trí Hồ sơ
                  </h2>
                  <p className="text-[12px] text-on-surface-variant">
                    Chọn mẫu bên dưới để xem trước trực tiếp ngay trên thẻ Hồ sơ của bạn!
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Chọn Khung Avatar */}
                <div className="space-y-2">
                  <label className="block text-ui-small font-medium text-primary">
                    1. Khung Avatar (Avatar Decoration)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {COSMETIC_CATALOG.avatarFrames.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setCosmeticForm({ ...cosmeticForm, avatar_frame: item.id })}
                        className={`px-3 py-1.5 rounded-lg text-[13px] border transition-colors ${
                          cosmeticForm.avatar_frame === item.id
                            ? 'bg-primary text-on-primary border-primary font-medium'
                            : 'bg-surface-container text-on-surface-variant border-outline-variant/50 hover:border-primary'
                        }`}
                      >
                        {item.name}
                      </button>
                    ))}
                  </div>
                  {cosmeticForm.avatar_frame === 'custom' && (
                    <input
                      type="url"
                      placeholder="Dán link PNG/GIF/WebP trong suốt từ GIPHY Stickers..."
                      value={cosmeticForm.custom_frame_url}
                      onChange={(e) =>
                        setCosmeticForm({ ...cosmeticForm, custom_frame_url: e.target.value })
                      }
                      className="mt-2 w-full px-3 py-2 rounded-lg bg-surface-container border border-outline-variant text-on-surface text-ui-small"
                    />
                  )}
                </div>

                {/* Chọn Bảng tên (Nameplate) */}
                <div className="space-y-2">
                  <label className="block text-ui-small font-medium text-primary">
                    2. Bảng tên (Nameplate)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {COSMETIC_CATALOG.nameplates.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setCosmeticForm({ ...cosmeticForm, nameplate_theme: item.id })}
                        className={`px-3 py-1.5 rounded-lg text-[13px] border transition-colors ${
                          cosmeticForm.nameplate_theme === item.id
                            ? 'bg-primary text-on-primary border-primary font-medium'
                            : 'bg-surface-container text-on-surface-variant border-outline-variant/50 hover:border-primary'
                        }`}
                      >
                        {item.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Chọn Hiệu ứng chữ tên */}
                <div className="space-y-2">
                  <label className="block text-ui-small font-medium text-primary">
                    3. Hiệu ứng Tên hiển thị
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {COSMETIC_CATALOG.nameEffects.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setCosmeticForm({ ...cosmeticForm, name_effect: item.id })}
                        className={`px-3 py-1.5 rounded-lg text-[13px] border transition-colors ${
                          cosmeticForm.name_effect === item.id
                            ? 'bg-primary text-on-primary border-primary font-medium'
                            : 'bg-surface-container text-on-surface-variant border-outline-variant/50 hover:border-primary'
                        }`}
                      >
                        {item.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Chọn Hiệu ứng phủ Hồ sơ */}
                <div className="space-y-2">
                  <label className="block text-ui-small font-medium text-primary">
                    4. Hiệu ứng phủ Hồ sơ (Profile Effect)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {COSMETIC_CATALOG.profileEffects.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setCosmeticForm({ ...cosmeticForm, profile_effect: item.id })}
                        className={`px-3 py-1.5 rounded-lg text-[13px] border transition-colors ${
                          cosmeticForm.profile_effect === item.id
                            ? 'bg-primary text-on-primary border-primary font-medium'
                            : 'bg-surface-container text-on-surface-variant border-outline-variant/50 hover:border-primary'
                        }`}
                      >
                        {item.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setCosmeticForm({
                      avatar_frame: profileUser.avatar_frame || 'none',
                      nameplate_theme: profileUser.nameplate_theme || 'none',
                      name_effect: profileUser.name_effect || 'none',
                      profile_effect: profileUser.profile_effect || 'none',
                      custom_frame_url: profileUser.custom_frame_url || '',
                    });
                    setIsCustomizing(false);
                  }}
                  className="px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingCosmetic}
                  className="px-6 py-2 rounded-lg bg-primary text-on-primary font-ui-medium hover:bg-primary/90 disabled:opacity-50"
                >
                  {savingCosmetic ? 'Đang lưu...' : 'Áp dụng hiệu ứng'}
                </button>
              </div>
            </form>
          )}

          {/* Form Chỉnh sửa Hồ sơ (Ảnh, Tên, Bio) */}
          {isEditing ? (
            <form onSubmit={handleSaveProfile} className="space-y-5 border-t border-outline-variant/30 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-ui-small text-on-surface-variant mb-1.5">
                    Đổi Ảnh đại diện (Avatar)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleUploadImage(e, 'avatar')}
                    className="block w-full text-ui-small text-on-surface-variant file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-secondary-container file:text-on-secondary-container hover:file:bg-primary hover:file:text-on-primary cursor-pointer"
                  />
                  {uploading.avatar && <p className="text-[12px] text-primary mt-1">Đang tải avatar...</p>}
                </div>

                <div>
                  <label className="block text-ui-small text-on-surface-variant mb-1.5">
                    Đổi Ảnh bìa (Banner)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleUploadImage(e, 'banner')}
                    className="block w-full text-ui-small text-on-surface-variant file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-secondary-container file:text-on-secondary-container hover:file:bg-primary hover:file:text-on-primary cursor-pointer"
                  />
                  {uploading.banner && <p className="text-[12px] text-primary mt-1">Đang tải banner...</p>}
                </div>
              </div>

              <div>
                <label className="block text-ui-small text-on-surface-variant mb-1">
                  Tên hiển thị (Bút danh / Nhóm dịch)
                </label>
                <input
                  type="text"
                  value={editForm.display_name}
                  onChange={(e) => setEditForm({ ...editForm, display_name: e.target.value })}
                  className="w-full max-w-md px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-ui-small text-on-surface-variant mb-1">
                  Giới thiệu bản thân (Bio)
                </label>
                <textarea
                  rows={3}
                  value={editForm.bio}
                  onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  placeholder="Viết vài dòng giới thiệu về bạn hoặc nhóm dịch..."
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 rounded-lg bg-primary text-on-primary font-ui-medium hover:bg-primary/90 disabled:opacity-50"
                >
                  {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-5 py-2 rounded-lg border border-outline-variant text-on-surface-variant"
                >
                  Hủy
                </button>
              </div>
            </form>
          ) : (
            /* Hiển thị thông tin Hồ sơ + Bảng tên (Nameplate) */
            <div className="space-y-4">
              <NameplateBar
                theme={activeCosmetics.nameplate_theme}
                className={activeCosmetics.nameplate_theme !== 'none' ? 'p-4 max-w-xl' : ''}
              >
                <div className="flex flex-wrap items-center gap-3">
                  <h1
                    className={`font-headline-lg-mobile md:text-headline-lg font-bold ${
                      getNameEffectClass(activeCosmetics.name_effect) || 'text-primary'
                    }`}
                  >
                    {displayName}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-secondary-container/90 text-on-secondary-container text-[11px] font-label-caps uppercase">
                    {stats.totalNovels > 0 ? 'Tác giả / Nhóm dịch' : 'Thành viên Lumie'}
                  </span>
                </div>
                <p className="text-ui-small text-on-surface-variant mt-1">
                  @{profileUser.username}
                </p>
              </NameplateBar>

              <p className="text-body-md text-on-surface whitespace-pre-line max-w-3xl">
                {profileUser.bio || 'Người dùng này chưa viết lời giới thiệu nào.'}
              </p>

              <div className="flex flex-wrap gap-6 pt-3 border-t border-outline-variant/20 text-ui-small">
                <div>
                  <strong className="text-primary text-[18px] mr-1.5">{stats.totalNovels}</strong>
                  <span className="text-on-surface-variant">Bộ truyện</span>
                </div>
                <div>
                  <strong className="text-primary text-[18px] mr-1.5">{stats.totalChapters}</strong>
                  <span className="text-on-surface-variant">Chương đã đăng</span>
                </div>
                <div>
                  <strong className="text-tertiary text-[18px] mr-1.5">
                    {formatViews(stats.totalViews)}
                  </strong>
                  <span className="text-on-surface-variant">Tổng lượt xem</span>
                </div>
              </div>
            </div>
          )}

          {isOwnProfile && showPasswordModal && (
            <form
              onSubmit={handleChangePassword}
              className="mt-6 p-5 rounded-xl bg-surface-container-low border border-outline-variant/40 max-w-md space-y-4"
            >
              <h3 className="font-ui-medium text-primary">Đổi mật khẩu</h3>
              {pwMessage.text && (
                <p
                  className={`text-body-sm p-2.5 rounded ${
                    pwMessage.type === 'error'
                      ? 'bg-error-container text-on-error-container'
                      : 'bg-secondary-container text-secondary-fixed'
                  }`}
                >
                  {pwMessage.text}
                </p>
              )}
              <input
                type="password"
                required
                placeholder="Mật khẩu hiện tại"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface-container border border-outline-variant text-on-surface"
              />
              <input
                type="password"
                required
                placeholder="Mật khẩu mới (tối thiểu 6 ký tự)"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface-container border border-outline-variant text-on-surface"
              />
              <input
                type="password"
                required
                placeholder="Nhập lại mật khẩu mới"
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface-container border border-outline-variant text-on-surface"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-primary text-on-primary text-ui-small font-medium"
                >
                  Xác nhận đổi
                </button>
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="px-4 py-2 rounded-lg border border-outline-variant text-ui-small text-on-surface-variant"
                >
                  Đóng
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* Danh sách truyện của tác giả */}
      <section className="space-y-5">
        <div className="flex justify-between items-center border-b border-outline-variant/30 pb-2">
          <h2 className="font-headline-sm text-headline-sm text-primary">
            Tác phẩm đã đăng ({novels.length})
          </h2>
          {isOwnProfile && (
            <Link to="/studio" className="text-ui-small text-secondary hover:underline">
              Quản lý trong Studio →
            </Link>
          )}
        </div>

        {novels.length === 0 ? (
          <div className="glass-panel rounded-xl p-10 text-center text-on-surface-variant">
            Người dùng này chưa đăng tải bộ truyện nào.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {novels.map((novel) => (
              <Link
                key={novel.id}
                to={`/novels/${novel.id}`}
                className="group bg-surface-container rounded-lg border border-outline-variant/20 overflow-hidden book-card-hover transition-all duration-300 shadow-md hover:border-primary/50"
              >
                <div className="relative aspect-[2/3] overflow-hidden bg-surface-container-low">
                  <img
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    alt={novel.title}
                    src={getImageUrl(novel.cover_image)}
                  />
                  <div className="absolute top-2 left-2 bg-secondary-container/90 text-on-secondary-container px-2 py-0.5 rounded font-label-caps text-[10px] uppercase">
                    {novel.status}
                  </div>
                  <div className="absolute bottom-2 right-2 bg-black/70 text-on-surface px-2 py-0.5 rounded-full text-[11px] flex items-center gap-1">
                    <span className="material-symbols-outlined text-[13px] text-tertiary">visibility</span>
                    {formatViews(novel.views)}
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="font-ui-medium text-ui-medium text-on-surface line-clamp-2 group-hover:text-primary transition-colors">
                    {novel.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}