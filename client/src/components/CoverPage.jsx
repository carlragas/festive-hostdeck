export const COVER_THEMES = {
  classic: {
    headline: 'MERRY',
    scriptTitle: 'Christmas',
    ribbonText: 'FESTIVE HOSTDECK',
    titleSrc: '/plain-title-transparent.png',
    titleTop: '28.5%',
    titleWidth: '61%',
    ribbonSrc: null,
  },
  marquez: {
    headline: 'MERRY MARQUEZ',
    scriptTitle: 'Christmas',
    ribbonText: '2026 MARQUEZ FAMILY REUNION',
    titleSrc: '/title-transparent.png',
    titleTop: '22.0%',
    titleWidth: '58.5%',
    ribbonSrc: '/ribbon-transparent.png',
    ribbonTop: '50.8%',
    ribbonWidth: '38%',
  },
  lava: {
    headline: 'MERRY',
    scriptTitle: 'Christmas',
    ribbonText: '2026 LAVA FAMILY REUNION',
    titleSrc: '/plain-title-transparent.png',
    titleTop: '24.5%',
    titleWidth: '58.5%',
    ribbonSrc: '/lava-ribbon-transparent.png',
    ribbonTop: '50.0%',
    ribbonWidth: '39%',
  },
};

export const DEFAULT_COVER_CONFIG = {
  headline: 'MERRY',
  scriptTitle: 'Christmas',
  ribbonText: 'FESTIVE HOSTDECK',
  assets: {
    frame: '/frame-transparent.png',
    title: '/plain-title-transparent.png',
    giftsLeft: '/gifts-left-transparent.png',
    giftsRight: '/gifts-right-transparent.png',
    star: '/star-transparent.png',
  },
};

// 6 key twinkling radial glints (lightweight GPU-only, zero mix-blend-mode overhead)
const GLINTS = [
  { left: '34.4%', top: '66.2%', size: 52, delay: '0.1s', duration: '1.7s', bright: true },
  { left: '66.0%', top: '65.8%', size: 52, delay: '0.8s', duration: '1.8s', bright: true },
  { left: '50.0%', top: '53.5%', size: 40, delay: '0.4s', duration: '2.1s', bright: true },
  { left: '20.5%', top: '28.5%', size: 26, delay: '0.3s', duration: '2.5s' },
  { left: '78.6%', top: '27.5%', size: 30, delay: '0.6s', duration: '2.3s' },
  { left: '16.5%', top: '79.2%', size: 24, delay: '0.5s', duration: '2.6s' },
];

// 4 lightweight sparkler bursts
const SPARKLER_BURSTS = [
  { left: '34.4%', top: '66.2%', sx: '-18px', sy: '-24px', delay: '0.0s' },
  { left: '34.4%', top: '66.2%', sx: '14px', sy: '-28px', delay: '0.8s' },
  { left: '66.0%', top: '65.8%', sx: '18px', sy: '-24px', delay: '0.4s' },
  { left: '66.0%', top: '65.8%', sx: '-14px', sy: '-28px', delay: '1.2s' },
];

// Base pure-white snow dots (14 in Static mode, 24 in Animated mode — crisp & 60fps)
const BASE_SNOW_DOTS = [
  { left: '5%', size: 4, duration: '11.4s', delay: '-1.2s', opacity: 0.88 },
  { left: '12%', size: 3, duration: '13.5s', delay: '-5.4s', opacity: 0.78 },
  { left: '19%', size: 5, duration: '10.6s', delay: '-2.8s', opacity: 0.92 },
  { left: '26%', size: 3, duration: '14.0s', delay: '-8.1s', opacity: 0.75 },
  { left: '33%', size: 4, duration: '11.8s', delay: '-4.0s', opacity: 0.86 },
  { left: '40%', size: 3, duration: '12.6s', delay: '-9.3s', opacity: 0.78 },
  { left: '47%', size: 5, duration: '10.8s', delay: '-0.7s', opacity: 0.92 },
  { left: '54%', size: 3, duration: '13.9s', delay: '-6.5s', opacity: 0.76 },
  { left: '61%', size: 4, duration: '11.4s', delay: '-3.2s', opacity: 0.88 },
  { left: '68%', size: 3, duration: '12.9s', delay: '-7.6s', opacity: 0.8 },
  { left: '75%', size: 5, duration: '10.5s', delay: '-1.9s', opacity: 0.92 },
  { left: '82%', size: 3, duration: '14.0s', delay: '-10.1s', opacity: 0.76 },
  { left: '89%', size: 4, duration: '12.1s', delay: '-4.8s', opacity: 0.86 },
  { left: '95%', size: 5, duration: '10.9s', delay: '-6.1s', opacity: 0.9 },
];

const EXTRA_ANIMATED_SNOW = [
  { left: '8%', size: 6, duration: '8.4s', delay: '-0.5s', opacity: 0.92 },
  { left: '16%', size: 5, duration: '8.9s', delay: '-3.4s', opacity: 0.88 },
  { left: '24%', size: 6, duration: '8.0s', delay: '-6.2s', opacity: 0.94 },
  { left: '35%', size: 5, duration: '9.0s', delay: '-1.8s', opacity: 0.88 },
  { left: '44%', size: 6, duration: '7.9s', delay: '-4.9s', opacity: 0.92 },
  { left: '52%', size: 6, duration: '7.8s', delay: '-2.1s', opacity: 0.94 },
  { left: '63%', size: 5, duration: '8.8s', delay: '-5.7s', opacity: 0.88 },
  { left: '72%', size: 6, duration: '8.2s', delay: '-0.9s', opacity: 0.92 },
  { left: '84%', size: 5, duration: '8.7s', delay: '-3.8s', opacity: 0.88 },
  { left: '92%', size: 6, duration: '8.5s', delay: '-6.4s', opacity: 0.94 },
];

// Delicate rotating snowflakes (6 in Static mode, 10 in Animated mode)
const BASE_SNOWFLAKES = [
  { left: '9%', size: 15, duration: '13.4s', delay: '-2.1s', char: '❄' },
  { left: '24%', size: 14, duration: '15.0s', delay: '-7.5s', char: '❅' },
  { left: '41%', size: 17, duration: '12.6s', delay: '-4.3s', char: '❄' },
  { left: '58%', size: 14, duration: '14.5s', delay: '-9.8s', char: '❅' },
  { left: '74%', size: 16, duration: '13.0s', delay: '-1.4s', char: '❄' },
  { left: '90%', size: 15, duration: '13.8s', delay: '-6.2s', char: '❅' },
];

const EXTRA_ANIMATED_SNOWFLAKES = [
  { left: '16%', size: 20, duration: '10.4s', delay: '-0.8s', char: '❄' },
  { left: '49%', size: 21, duration: '9.9s', delay: '-2.9s', char: '❄' },
  { left: '67%', size: 18, duration: '11.0s', delay: '-5.1s', char: '❅' },
  { left: '83%', size: 19, duration: '10.5s', delay: '-1.7s', char: '❄' },
];

export default function CoverPage({
  animated = true,
  replayTick = 0,
  theme = 'classic',
  assets = DEFAULT_COVER_CONFIG.assets,
}) {
  const themeCfg = COVER_THEMES[theme] || COVER_THEMES.classic;
  const altText = `${themeCfg.headline} ${themeCfg.scriptTitle} — ${themeCfg.ribbonText}`;
  const snowDots = animated ? [...BASE_SNOW_DOTS, ...EXTRA_ANIMATED_SNOW] : BASE_SNOW_DOTS;
  const snowflakes = animated
    ? [...BASE_SNOWFLAKES, ...EXTRA_ANIMATED_SNOWFLAKES]
    : BASE_SNOWFLAKES;

  return (
    <div
      key={animated ? `cover-anim-${theme}-${replayTick}` : `cover-static-${theme}`}
      className="fixed inset-0 w-screen h-screen overflow-hidden select-none z-20 flex items-center justify-center"
      style={{
        contain: 'strict',
        background:
          'radial-gradient(ellipse 75% 68% at 50% 64%, #0d422e 0%, #07291d 48%, #041911 82%, #020e0a 100%)',
      }}
      role="img"
      aria-label={altText}
    >
      {/* Locked 16:9 Stage Canvas — zero scrollbars on 1280×720 and 1920×1080 */}
      <div className="relative w-full h-full max-w-[177.78vh] max-h-[56.25vw] aspect-video overflow-hidden">
        {/* Warm Golden Halo & Rotating Rays — dead-centered behind the Parol Star (50%, 75%) */}
        <div
          aria-hidden="true"
          className="absolute pointer-events-none"
          style={{
            left: '50%',
            top: '75%',
            width: '42%',
            aspectRatio: '1 / 1',
            transform: 'translate3d(-50%, -50%, 0)',
            mixBlendMode: 'screen',
          }}
        >
          {/* Breathing Golden Radial Glow (active on BOTH Static & Animated modes!) */}
          <div
            className={`cover-layer absolute inset-0 rounded-full ${
              animated ? 'cover-loop-halo' : 'cover-static-halo'
            }`}
            style={{
              background:
                'radial-gradient(circle, rgba(255, 248, 200, 0.85) 0%, rgba(253, 224, 71, 0.5) 26%, rgba(245, 158, 11, 0.22) 50%, rgba(245, 158, 11, 0) 72%)',
            }}
          />

          {/* Soft Rotating Golden Light Rays behind the Parol Star */}
          <div
            className={`cover-layer absolute inset-[6%] ${
              animated ? 'cover-loop-halo' : 'cover-static-halo'
            }`}
          >
            <div
              className="cover-loop-rays absolute left-1/2 top-1/2 w-full h-full"
              style={{
                background:
                  'repeating-conic-gradient(from 0deg, rgba(254, 240, 138, 0.22) 0deg 8deg, transparent 8deg 30deg)',
                WebkitMaskImage:
                  'radial-gradient(circle, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.45) 45%, transparent 72%)',
                maskImage:
                  'radial-gradient(circle, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.45) 45%, transparent 72%)',
              }}
            />
          </div>
        </div>

        {/* LAYER 1: Ornate Vintage Gold Double-Line Frame (1.6s - 3.0s) */}
        <img
          src={assets.frame}
          alt=""
          aria-hidden="true"
          draggable={false}
          decoding="async"
          className={`absolute inset-0 w-full h-full object-contain pointer-events-none ${
            animated ? 'cover-layer cover-anim-frame' : ''
          }`}
        />

        {/* LAYER 2: Embossed Gold Title */}
        <img
          src={themeCfg.titleSrc}
          alt={`${themeCfg.headline} ${themeCfg.scriptTitle}`}
          draggable={false}
          decoding="async"
          className={`absolute pointer-events-none ${animated ? 'cover-layer cover-anim-title' : ''}`}
          style={{
            left: '50%',
            top: themeCfg.titleTop,
            width: themeCfg.titleWidth,
            height: 'auto',
            transform: animated ? undefined : 'translate3d(-50%, -50%, 0)',
          }}
        />

        {/* LAYER 3: Optional Curved Ribbon Banner (rendered only when a custom ribbon asset is configured) */}
        {themeCfg.ribbonSrc && (
          <img
            src={themeCfg.ribbonSrc}
            alt={themeCfg.ribbonText}
            draggable={false}
            decoding="async"
            className={`absolute pointer-events-none ${animated ? 'cover-layer cover-anim-ribbon' : ''}`}
            style={{
              left: '50%',
              top: themeCfg.ribbonTop,
              width: themeCfg.ribbonWidth,
              height: 'auto',
              transform: animated ? undefined : 'translate3d(-50%, -50%, 0)',
            }}
          />
        )}

        {/* LAYER 4A: Left Pine Boughs, Gifts, Pinecones, Ornaments & Sparkler (3.8s - 5.4s) */}
        <img
          src={assets.giftsLeft}
          alt=""
          aria-hidden="true"
          draggable={false}
          decoding="async"
          className={`absolute pointer-events-none ${
            animated ? 'cover-layer cover-anim-gifts-left' : ''
          }`}
          style={{
            left: '29.5%',
            top: '77%',
            width: '41%',
            height: 'auto',
            transform: animated ? undefined : 'translate3d(-50%, -50%, 0)',
          }}
        />

        {/* LAYER 4B: Right Pine Boughs, Gifts, Pinecones, Ornaments & Sparkler (3.8s - 5.4s) */}
        <img
          src={assets.giftsRight}
          alt=""
          aria-hidden="true"
          draggable={false}
          decoding="async"
          className={`absolute pointer-events-none ${
            animated ? 'cover-layer cover-anim-gifts-right' : ''
          }`}
          style={{
            left: '70.5%',
            top: '76.5%',
            width: '41%',
            height: 'auto',
            transform: animated ? undefined : 'translate3d(-50%, -50%, 0)',
          }}
        />

        {/* LAYER 5 (HERO INTRO): Glowing Transparent Filipino Parol Star (0.0s - 2.2s, stays front & center!) */}
        <img
          src={assets.star}
          alt=""
          aria-hidden="true"
          draggable={false}
          decoding="async"
          className={`absolute pointer-events-none ${animated ? 'cover-layer cover-anim-star' : ''}`}
          style={{
            left: '50%',
            top: '74.8%',
            height: '40.5%',
            width: 'auto',
            transform: animated ? undefined : 'translate3d(-50%, -50%, 0)',
          }}
        />

        {/* LAYER 6: Twinkling Fairy Lights, Sparkler Bursts & Rising Golden Stardust (Animated Mode) */}
        {animated && (
          <div
            aria-hidden="true"
            className="cover-layer cover-loop-details absolute inset-0 pointer-events-none"
          >
            {GLINTS.map((g, idx) => (
              <span
                key={idx}
                className="cover-glint absolute rounded-full"
                style={{
                  left: g.left,
                  top: g.top,
                  width: `${g.size}px`,
                  height: `${g.size}px`,
                  marginLeft: `${-g.size / 2}px`,
                  marginTop: `${-g.size / 2}px`,
                  background: g.bright
                    ? 'radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(254,240,138,0.55) 30%, rgba(251,191,36,0) 70%)'
                    : 'radial-gradient(circle, rgba(255,251,235,0.85) 0%, rgba(253,224,71,0.38) 36%, rgba(251,191,36,0) 72%)',
                  animationDelay: g.delay,
                  animationDuration: g.duration,
                }}
              />
            ))}

            {SPARKLER_BURSTS.map((sp, idx) => (
              <span
                key={idx}
                className="cover-spark-dot absolute rounded-full"
                style={{
                  left: sp.left,
                  top: sp.top,
                  width: '4px',
                  height: '4px',
                  background: '#fef9c3',
                  '--sx': sp.sx,
                  '--sy': sp.sy,
                  animationDelay: sp.delay,
                }}
              />
            ))}
          </div>
        )}

        {/* LAYER 7: Pure White Snow Dots + Rotating Snowflakes (Animated flurry & cozy Static mode) */}
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
          {snowDots.map((s, idx) => (
            <span
              key={`dot-${idx}`}
              className="cover-snow-dot absolute top-0 rounded-full"
              style={{
                left: s.left,
                width: `${s.size}px`,
                height: `${s.size}px`,
                background: `rgba(255, 255, 255, ${s.opacity || 0.9})`,
                animationDuration: s.duration,
                animationDelay: s.delay,
              }}
            />
          ))}

          {snowflakes.map((f, idx) => (
            <span
              key={`flake-${idx}`}
              className="cover-snow-flake absolute top-0 text-white/85 leading-none"
              style={{
                left: f.left,
                fontSize: `${f.size}px`,
                animationDuration: f.duration,
                animationDelay: f.delay,
              }}
            >
              {f.char}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
