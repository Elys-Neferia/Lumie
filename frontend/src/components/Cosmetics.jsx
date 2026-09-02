import { useEffect, useState } from 'react';
import { getImageUrl } from '../api/axiosClient';

const ASSET_PATHS = {
  frames: {
    kitsune: { src: '/cosmetics/frames/kitsune.png', scale: 152 },
    'ink-sakura': { src: '/cosmetics/frames/ink-sakura.png', scale: 150 },
    'sakura-tree': { src: '/cosmetics/frames/sakura-tree.png', scale: 154 },
    'blue-spirit': { src: '/cosmetics/frames/blue-spirit.png', scale: 150 },
    'maid-shark': { src: '/cosmetics/frames/maid-shark.png', scale: 142 },
  },
  nameplates: {
    'blue-spirit': '/cosmetics/nameplates/blue-spirit (2).png',
    'sakura-glow': '/cosmetics/nameplates/sakura-glow.png',
    'crimson-plum': '/cosmetics/nameplates/crimson-plum.png',
    'starlight-ribbon': '/cosmetics/nameplates/starlight-ribbon.png',
  },
  effects: {
    'sakura-petals': '/cosmetics/effects/sakura-petals.gif',
    'kitsune-moon': '/cosmetics/effects/kitsune-moon.gif',
    'fallen-feathers': '/cosmetics/effects/fallen-feathers.gif',
  },
};

export const COSMETIC_CATALOG = {
  avatarFrames: [
    { id: 'none', name: 'Không có' },
    { id: 'kitsune', name: 'Hồ Ly Kitsune' },
    { id: 'ink-sakura', name: 'Thủy Mặc Anh Đào' },
    { id: 'sakura-tree', name: 'Cây Anh Đào' },
    { id: 'blue-spirit', name: 'Tinh Linh Xanh' },
    { id: 'maid-shark', name: 'Hầu Gái Cá Mập' },
    { id: 'custom', name: 'Link GIF/PNG tùy chỉnh' },
  ],
  nameplates: [
    { id: 'none', name: 'Mặc định' },
    { id: 'blue-spirit', name: 'Ngọn Lửa Tinh Linh' },
    { id: 'sakura-glow', name: 'Anh Đào Phát Sáng' },
    { id: 'crimson-plum', name: 'Hồng Mai Thủy Mặc' },
    { id: 'starlight-ribbon', name: 'Dải Ngân Hà' },
  ],
  nameEffects: [
    { id: 'none', name: 'Mặc định' },
    { id: 'kitsune', name: 'Hồng Tím Kitsune' },
    { id: 'sakura', name: 'Ánh Kim Sakura' },
    { id: 'angel', name: 'Bạc Xanh Tinh Linh' },
  ],
  profileEffects: [
    { id: 'none', name: 'Không có' },
    { id: 'sakura-petals', name: 'Mưa Hoa Anh Đào' },
    { id: 'kitsune-moon', name: 'Trăng Hồng & Bụi Sao' },
    { id: 'fallen-feathers', name: 'Tinh Linh Xanh Bay' },
  ],
};

export function getNameEffectClass(effect) {
  if (effect === 'kitsune') return 'name-effect-kitsune';
  if (effect === 'sakura') return 'name-effect-sakura';
  if (effect === 'angel') return 'name-effect-angel';
  return '';
}

const processedFrameCache = new Map();

// Tự động tách nền 
function useTransparentFrame(src) {
  const [outputSrc, setOutputSrc] = useState(() => processedFrameCache.get(src) || src);

  useEffect(() => {
    if (!src || /\.gif(\?|$)/i.test(src)) {
      setOutputSrc(src);
      return;
    }
    if (processedFrameCache.has(src)) {
      setOutputSrc(processedFrameCache.get(src));
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        // Nếu góc trên trái đã trong suốt sẵn thì giữ nguyên file gốc
        if (data[3] < 20) {
          processedFrameCache.set(src, src);
          if (!cancelled) setOutputSrc(src);
          return;
        }

        // Biến nền đen thành trong suốt với viền làm mịn 
        for (let i = 0; i < data.length; i += 4) {
          const maxC = Math.max(data[i], data[i + 1], data[i + 2]);
          if (maxC <= 14) {
            data[i + 3] = 0;
          } else if (maxC < 44) {
            const factor = (maxC - 14) / 30;
            data[i + 3] = Math.min(data[i + 3], Math.round(factor * 255));
          }
        }

        ctx.putImageData(imageData, 0, 0);
        const cleanUrl = canvas.toDataURL('image/png');
        processedFrameCache.set(src, cleanUrl);
        if (!cancelled) setOutputSrc(cleanUrl);
      } catch {
        if (!cancelled) setOutputSrc(src);
      }
    };
    img.onerror = () => {
      if (!cancelled) setOutputSrc(src);
    };
    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [src]);

  return outputSrc;
}

function SmartAsset({ src, fallback, className = '', style = {} }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) return fallback || null;
  return (
    <img
      src={src}
      alt=""
      style={style}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

function FrameOverlay({ src, className = '' }) {
  const cleanSrc = useTransparentFrame(src);
  return <SmartAsset src={cleanSrc} className={className} />;
}

export function UserAvatar({ user, size = 'md', previewOverride = null }) {
  const sizeClasses = {
    sm: 'w-8 h-8 text-ui-small',
    md: 'w-10 h-10 text-ui-small',
    lg: 'w-16 h-16 text-xl',
    xl: 'w-28 h-28 md:w-32 md:h-32 text-4xl',
  };

  const avatarUrl = previewOverride?.avatar_url ?? user?.avatar_url;
  const frame = previewOverride?.avatar_frame ?? user?.avatar_frame ?? 'none';
  const customUrl = previewOverride?.custom_frame_url ?? user?.custom_frame_url;
  const name = user?.display_name || user?.username || 'L';

  const frameConfig =
    frame === 'custom'
      ? { src: customUrl, scale: 146 }
      : ASSET_PATHS.frames[frame];

  const scale = frameConfig?.scale || 150;
  const offset = -((scale - 100) / 2);

  return (
    <div
      className={`relative inline-flex items-center justify-center flex-shrink-0 ${
        sizeClasses[size] || sizeClasses.md
      }`}
    >
      <div className="w-full h-full rounded-full overflow-hidden bg-surface-container-high border-2 border-surface-container flex items-center justify-center shadow-md">
        {avatarUrl ? (
          <img src={getImageUrl(avatarUrl)} alt={name} className="w-full h-full object-cover" />
        ) : (
          <span className="font-bold text-primary">{name.charAt(0).toUpperCase()}</span>
        )}
      </div>

      {frame && frame !== 'none' && frameConfig?.src && (
        <div
          style={{
            width: `${scale}%`,
            height: `${scale}%`,
            left: `${offset}%`,
            top: `${offset}%`,
          }}
          className="absolute pointer-events-none z-10 flex items-center justify-center"
        >
          <FrameOverlay
            src={frameConfig.src}
            className="w-full h-full object-contain"
          />
        </div>
      )}
    </div>
  );
}

export function NameplateBar({ theme = 'none', children, className = '' }) {
  if (!theme || theme === 'none') {
    return <div className={className}>{children}</div>;
  }

  const nameplateImg = ASSET_PATHS.nameplates[theme];

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-white/15 shadow-lg text-white ${className}`}
    >
      {nameplateImg && (
        <SmartAsset
          src={nameplateImg}
          className="absolute inset-0 w-full h-full object-cover object-right"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent pointer-events-none" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${(i * 7 + 4) % 94}%`,
  delay: `${(i * 0.45) % 4}s`,
  duration: `${4.5 + (i % 4) * 1.2}s`,
  size: 7 + (i % 4) * 2.5,
}));

export function ProfileEffectOverlay({ effect = 'none' }) {
  if (!effect || effect === 'none') return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
      <SmartAsset
        src={ASSET_PATHS.effects[effect]}
        className="w-full h-full object-cover object-top mix-blend-screen opacity-95"
        fallback={
          <>
            {PARTICLES.map((p) => (
              <div
                key={p.id}
                style={{
                  left: p.left,
                  animationDelay: p.delay,
                  animationDuration: p.duration,
                  width: `${p.size}px`,
                  height: `${p.size * 0.7}px`,
                  boxShadow:
                    effect === 'fallen-feathers'
                      ? '0 0 8px rgba(56, 189, 248, 0.85)'
                      : '0 0 8px rgba(255, 102, 178, 0.85)',
                }}
                className={`absolute -top-6 rounded-full animate-lumie-fall ${
                  effect === 'fallen-feathers'
                    ? 'bg-gradient-to-br from-cyan-100 to-sky-500'
                    : 'bg-gradient-to-br from-pink-100 to-pink-500'
                }`}
              />
            ))}
          </>
        }
      />
    </div>
  );
}