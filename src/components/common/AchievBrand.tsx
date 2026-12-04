import React from 'react';

export interface AchievBrandProps {
  variant?: 'lockup' | 'compact' | 'inline' | 'emblem';
  isDarkMode?: boolean;
  showTagline?: boolean;
  className?: string;
  imgClassName?: string;
  emblemClassName?: string;
  title?: string;
}

const resolveAssetUrl = (relativePath: string): string => {
  const base = (import.meta as any).env?.BASE_URL || '/';
  const normalizedBase = base === './' ? './' : base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${relativePath.replace(/^\/+/, '')}`;
};

export const ACHIEV_DEFAULT_LOGO_URL = resolveAssetUrl('assets/aistudio/achiev-logo-login.webp');
export const ACHIEV_LOGIN_LOGO_URL = resolveAssetUrl('assets/aistudio/Transparent_result_fff796aa.webp');
export const ACHIEV_LOGO_URL = resolveAssetUrl('assets/aistudio/achiev-logo-login.webp');
export const ACHIEV_EMBLEM_URL = resolveAssetUrl('assets/aistudio/transparent_512x512_264954dc.png');
export const ACHIEV_WORDMARK_URL = resolveAssetUrl('assets/aistudio/achiev-logo-login.webp');
export const ACHIEV_LOCKUP_URL = ACHIEV_LOGIN_LOGO_URL;
export const ACHIEV_LEATHER_HERO_URL = '';
export const ACHIEV_LEATHER_LOGIN_URL = '';

const GoldEmblem3D: React.FC<{
  sizeClass: string;
  isDarkMode?: boolean;
  ariaLabel?: string;
}> = ({ sizeClass, isDarkMode = true, ariaLabel = 'ACH1EV logo' }) => (
  <img
    src={ACHIEV_EMBLEM_URL}
    alt={ariaLabel}
    width={512}
    height={512}
    draggable={false}
    className={`select-none shrink-0 bg-transparent object-contain ${sizeClass}`}
    style={{
      filter: isDarkMode
        ? 'drop-shadow(0 4px 10px rgba(0, 0, 0, 0.55)) brightness(1.08)'
        : 'drop-shadow(0 2px 6px rgba(42, 22, 6, 0.28)) contrast(1.05)',
    }}
  />
);

export const AchievBrand: React.FC<AchievBrandProps> = ({
  variant = 'compact',
  isDarkMode,
  className = '',
  imgClassName = '',
  title = 'ACH1EV — Settle Ideas',
}) => {
  const darkFlag = isDarkMode ?? true;

  if (variant === 'emblem') {
    return (
      <GoldEmblem3D
        sizeClass={imgClassName || 'h-8 w-auto max-w-[120px]'}
        isDarkMode={darkFlag}
        ariaLabel="ACH1EV logo"
      />
    );
  }

  if (variant === 'lockup') {
    const wrapperSizeClass =
      imgClassName ||
      'w-[330px] sm:w-[428px] max-w-full h-auto select-none -my-5 sm:-my-7';

    return (
      <div
        className={`inline-flex items-center justify-center bg-transparent select-none max-w-full ${className}`}
        title={title}
      >
        <style>{`
          @keyframes achiev1SunlightSweep {
            0% {
              top: 120%;
              left: -40%;
              opacity: 0;
            }
            1.5% {
              opacity: 0.85;
            }
            14% {
              top: -50%;
              left: 45%;
              opacity: 0.85;
            }
            16% {
              top: -50%;
              left: 45%;
              opacity: 0;
            }
            100% {
              top: -50%;
              left: 45%;
              opacity: 0;
            }
          }
          @keyframes achiev1StarGlint {
            0%, 12% {
              transform: translate(-50%, -50%) scale(0.15) rotate(0deg);
              opacity: 0;
            }
            16% {
              transform: translate(-50%, -50%) scale(1.2) rotate(18deg);
              opacity: 1;
            }
            26% {
              transform: translate(-50%, -50%) scale(0.3) rotate(35deg);
              opacity: 0;
            }
            100% {
              transform: translate(-50%, -50%) scale(0.15) rotate(35deg);
              opacity: 0;
            }
          }
        `}</style>
        <div
          className={`relative inline-block ${wrapperSizeClass}`}
          style={{
            filter: 'drop-shadow(0 6px 16px rgba(0, 0, 0, 0.45))',
          }}
        >
          <img
            src={ACHIEV_LOGIN_LOGO_URL}
            alt={title}
            width={1376}
            height={768}
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            draggable={false}
            className="w-full h-auto block object-contain bg-transparent select-none"
          />

          {/* Strictly isolated to the '1' in ACH1EV: masked to logo alpha + polygon-clipped to '1' only */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{
              clipPath:
                'polygon(62.8% 24.2%, 72.3% 24.2%, 72.3% 63.5%, 63.7% 63.5%, 63.7% 58%, 64.2% 36.2%, 62.8% 35.5%)',
              WebkitMaskImage: `url(${ACHIEV_LOGIN_LOGO_URL})`,
              maskImage: `url(${ACHIEV_LOGIN_LOGO_URL})`,
              WebkitMaskSize: '100% 100%',
              maskSize: '100% 100%',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskPosition: 'center',
              maskPosition: 'center',
              mixBlendMode: 'screen',
            }}
          >
            {/* Sunlight Sweep (slower, every 5s) */}
            <div
              style={{
                position: 'absolute',
                width: '70%',
                height: '45%',
                transform: 'rotate(-25deg)',
                background:
                  'linear-gradient(135deg, rgba(255,232,175,0) 0%, rgba(255,232,175,0.45) 45%, rgba(255,245,210,0.55) 50%, rgba(255,232,175,0.25) 55%, rgba(255,232,175,0) 100%)',
                filter: 'blur(1.2px)',
                animation: 'achiev1SunlightSweep 5s ease-in-out infinite',
                willChange: 'top, left, opacity',
              }}
            />

            {/* 4-Point Star Sparkle at Top Tip (slower, every 5s) */}
            <div
              style={{
                position: 'absolute',
                top: '24.8%',
                left: '67.5%',
                width: '26px',
                height: '26px',
                transform: 'translate(-50%, -50%)',
                animation: 'achiev1StarGlint 5s ease-in-out infinite',
                willChange: 'transform, opacity',
              }}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-full h-full text-[#fffbd6]"
                style={{ filter: 'drop-shadow(0 0 7px rgba(255,230,160,0.98))' }}
              >
                <path
                  d="M12 2C12 8 14 10 22 12C14 14 12 16 12 22C12 16 10 14 2 12C10 10 12 8 12 2Z"
                  fill="currentColor"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'inline') {
    return (
      <div className={`inline-flex items-center gap-1.5 bg-transparent select-none ${className}`} title={title}>
        <img
          src={resolveAssetUrl('achiev-emblem-3d.png')}
          alt="ACH1EV"
          width={512}
          height={512}
          draggable={false}
          className={imgClassName || 'h-5 w-5 object-contain bg-transparent select-none'}
          style={{
            filter: darkFlag
              ? 'drop-shadow(0 2px 6px rgba(0, 0, 0, 0.45))'
              : 'drop-shadow(0 1px 4px rgba(42, 22, 6, 0.2))',
          }}
        />
      </div>
    );
  }

  // Default: 'compact' — Sidebar header brand displaying the crisp full ACH1EV Settle Ideas logo centered
  return (
    <div className={`flex items-center justify-center bg-transparent select-none min-w-0 w-full py-0.5 ${className}`} title={title}>
      <img
        src={ACHIEV_DEFAULT_LOGO_URL}
        alt={title}
        width={928}
        height={324}
        draggable={false}
        className={imgClassName || 'h-[43px] max-w-[190px] w-auto object-contain bg-transparent select-none'}
        style={{
          filter: darkFlag
            ? 'drop-shadow(0 3px 8px rgba(0, 0, 0, 0.5))'
            : 'drop-shadow(0 2px 6px rgba(42, 22, 6, 0.22))',
        }}
      />
    </div>
  );
};
