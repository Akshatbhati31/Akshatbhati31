import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as simpleIcons from 'simple-icons';
import subsetFont from 'subset-font';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(__dirname, 'config.json');
const GITHUB_DATA_PATH = path.join(__dirname, 'data', 'github.json');
const CARDS_DIR = path.join(ROOT_DIR, 'cards');
const README_PATH = path.join(ROOT_DIR, 'README.md');

const FONTS = {
  cinzel700: path.join(ROOT_DIR, 'node_modules/@fontsource/cinzel/files/cinzel-latin-700-normal.woff2'),
  cinzel900: path.join(ROOT_DIR, 'node_modules/@fontsource/cinzel/files/cinzel-latin-900-normal.woff2'),
  mono400: path.join(ROOT_DIR, 'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2'),
  mono600: path.join(ROOT_DIR, 'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2'),
  mono700: path.join(ROOT_DIR, 'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2'),
  inter400: path.join(ROOT_DIR, 'node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2'),
  inter600: path.join(ROOT_DIR, 'node_modules/@fontsource/inter/files/inter-latin-600-normal.woff2'),
  inter700: path.join(ROOT_DIR, 'node_modules/@fontsource/inter/files/inter-latin-700-normal.woff2')
};

const FONT_BUFFERS = {};

async function loadFonts() {
  for (const [key, p] of Object.entries(FONTS)) {
    FONT_BUFFERS[key] = await fs.readFile(p);
  }
}

async function fontFaceCss(family, weight, key, text) {
  const base = ' ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,:;!?\'"-_/>@#%&*()+=[]{}|·↗✓★';
  const uniqueChars = [...new Set(String(text) + base)].join('');
  const buf = await subsetFont(FONT_BUFFERS[key], uniqueChars, { targetFormat: 'woff2' });
  const b64 = Buffer.from(buf).toString('base64');
  return `@font-face{font-family:'${family}';font-style:normal;font-weight:${weight};src:url('data:font/woff2;base64,${b64}') format('woff2');}`;
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const CUSTOM_ICONS = {
  linkedin:
    'M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z',
  mail: 'M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z',
  globe:
    'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.93 6h-2.95a15.6 15.6 0 0 0-1.38-3.56A8.03 8.03 0 0 1 18.93 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14a8.1 8.1 0 0 1 0-4h3.38a16.5 16.5 0 0 0 0 4H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56A7.99 7.99 0 0 1 5.08 16zm2.95-8H5.08a7.99 7.99 0 0 1 4.33-3.56A15.6 15.6 0 0 0 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66a14.6 14.6 0 0 1 0-4h4.68a14.6 14.6 0 0 1 0 4zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 0 1-4.33 3.56zM16.36 14a16.5 16.5 0 0 0 0-4h3.38a8.1 8.1 0 0 1 0 4h-3.38z',
  flame:
    'M13.5 2.2c.2 2.4-.7 4.2-2.2 5.6C9.7 9.2 8 10.6 8 13.5a4 4 0 0 0 8 0c0-1.6-.6-2.8-1.4-3.7.2 1.3-.4 2.3-1.5 2.6.9-1.7.8-4-.1-5.6-.3-.6-.6-1.2-.7-1.9 1.9 1.1 3.8 2.6 5.1 4.8 1.1 1.8 1.6 3.7 1.6 5.6A7 7 0 0 1 5 15.3c0-3.2 1.8-5.7 4-7.8 1.8-1.7 3.7-3.3 4.5-5.3z',
  building:
    'M3 21V7l7-4 7 4v4h4v10h-2v-8h-2v8h-4v-4h-2v4H9v-4H7v4H3zm4-11h2V8H7v2zm4 0h2V8h-2v2zm-4 4h2v-2H7v2zm4 0h2v-2h-2v2z',
  book:
    'M18 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zM9 4h2v5l-1-.75L9 9V4zm9 16H6V4h1v9l3-2.25L13 13V4h5v16z',
  home:
    'M12 3L2 11h3v9h6v-6h2v6h6v-9h3L12 3zm0 2.6L17 9.6V18h-2v-6H9v6H7V9.6l5-4z',
  eye:
    'M12 5C6.5 5 2 9.4 1 12c1 2.6 5.5 7 11 7s10-4.4 11-7c-1-2.6-5.5-7-11-7zm0 12a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  swords:
    'M6.92 5H5l9 9 1-.94m4.96 6.06-1.41 1.41-2.83-2.83-2.12 2.12-1.41-1.41 2.12-2.12-1.41-1.41-2.12 2.12-1.41-1.41 2.12-2.12-1.42-1.42-1.41 1.41-1.41-1.41L9.75 7.75 5 3V5l4 4L4.76 13.24l1.41 1.41 4.24-4.24 1.41 1.41-4.24 4.24 1.41 1.41 4.24-4.24 2.83 2.83 1.41-1.41-2.83-2.83L19 7.5V5h-1.92l-3.84 3.84L6.92 5z',
  openai:
    'M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.8956zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z',
  antigravity:
    'M12 2.5C9.4 2.5 7.4 5.8 5.2 12.2 3.8 16.3 2.8 19.6 2.8 20.6c0 .9.7 1.4 1.5 1.4 1.1 0 2.2-1.1 3.7-3.3 1.4-2.1 2.7-3.1 4-3.1s2.6 1 4 3.1c1.5 2.2 2.6 3.3 3.7 3.3.8 0 1.5-.5 1.5-1.4 0-1-1-4.3-2.4-8.4C16.6 5.8 14.6 2.5 12 2.5zm0 4.4c1 0 2.1 2.2 3.2 5.4-1-.6-2.1-.9-3.2-.9s-2.2.3-3.2.9c1.1-3.2 2.2-5.4 3.2-5.4z'
};

const LANG_COLORS = {
  TypeScript: '#3b82f6',
  Python: '#38bdf8',
  JavaScript: '#facc15',
  CSS: '#a78bfa',
  PLpgSQL: '#2dd4bf',
  HTML: '#fb7185',
  Dockerfile: '#64748b',
  Mako: '#94a3b8'
};

function getIcon(slug) {
  if (slug) {
    const key = 'si' + slug.charAt(0).toUpperCase() + slug.slice(1);
    if (simpleIcons[key]?.path) {
      return {
        path: simpleIcons[key].path,
        hex: simpleIcons[key].hex ? `#${simpleIcons[key].hex}` : null
      };
    }
    if (CUSTOM_ICONS[slug]) {
      const hexMap = {
        linkedin: '#38bdf8',
        mail: '#e5be67',
        globe: '#f3d58d',
        flame: '#fb7185',
        building: '#a78bfa',
        book: '#38bdf8',
        home: '#fbbf24',
        eye: '#34d399',
        openai: '#e2e8f0',
        antigravity: '#a78bfa'
      };
      return { path: CUSTOM_ICONS[slug], hex: hexMap[slug] || '#e5be67' };
    }
  }
  return { path: CUSTOM_ICONS.globe, hex: '#e5be67' };
}

function hexToRgb(hex) {
  const clean = String(hex || '#888888').replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function readableIconColor(hex, mode, fallback) {
  if (!hex) return fallback;
  const { r, g, b } = hexToRgb(hex);
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  if (mode === 'dark' && lum < 55) return '#f1f5f9';
  if (mode === 'light' && lum > 210) return '#2a1b0b';
  return hex;
}

function wrapLines(text, maxChars, maxLines = 3) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= maxChars) {
      cur = next;
    } else {
      if (cur) lines.push(cur);
      cur = w;
      if (lines.length === maxLines) break;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines;
}

function baseMotionCss(animated) {
  if (!animated) return '';
  return `
    .rv { animation: rv .8s cubic-bezier(.2,.7,.2,1) both; animation-delay: var(--d, 0s); }
    @keyframes rv { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
    .blink { animation: bl 1.1s steps(2, start) infinite; }
    @keyframes bl { 0%,49% { opacity: 1; } 50%,100% { opacity: 0; } }
    .pulse { animation: pl 2.3s ease-in-out infinite; animation-delay: var(--d, 0s); }
    @keyframes pl { 0%,100% { opacity: .45; } 50% { opacity: 1; } }
    .sheen { animation: sh 7s ease-in-out infinite; animation-delay: var(--d, 0s); }
    @keyframes sh { 0% { opacity: 0; transform: translateX(-180px) skewX(-16deg); } 18% { opacity: 0.2; } 46% { opacity: 0; transform: translateX(760px) skewX(-16deg); } 100% { opacity: 0; transform: translateX(760px) skewX(-16deg); } }
  `;
}

// ---------------------------------------------------------------------------
// 1. HERO BANNER — Lush Cinematic Fantasy Citadel + True Masked Crescent Moon
// ---------------------------------------------------------------------------
async function renderHero(config, t, mode, animated = true) {
  const W = 1200;
  const H = 360;
  const titleText = config.name.toUpperCase();
  const subText = config.tagline;
  const badgeText = `ESTATE OF @${config.username.toUpperCase()}  ·  BUILD · SHIP · SCALE`;

  const fonts = [
    await fontFaceCss('Cinzel', 900, 'cinzel900', titleText),
    await fontFaceCss('JetBrains Mono', 600, 'mono600', badgeText + subText)
  ].join('\n');

  let stars = '';
  for (let i = 0; i < 96; i++) {
    const h1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    const h2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
    const sx = (22 + (h1 - Math.floor(h1)) * (W - 44)).toFixed(1);
    const sy = (14 + (h2 - Math.floor(h2)) * 228).toFixed(1);
    const sr = i % 9 === 0 ? 2.2 : i % 3 === 0 ? 1.35 : 0.85;
    const op = (0.28 + ((i * 13) % 62) / 100).toFixed(2);
    const delay = ((i * 0.29) % 4.2).toFixed(2);
    const cls = animated && i % 3 === 0 ? ` class="twinkle" style="--d:${delay}s"` : '';
    const fill = mode === 'dark' ? '#f8e6b4' : '#b38632';
    stars += `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${fill}" opacity="${op}"${cls}/>`;
    if (i % 16 === 0) {
      stars += `<path d="M${Number(sx) - 7} ${sy} L${Number(sx) + 7} ${sy} M${sx} ${Number(sy) - 7} L${sx} ${Number(sy) + 7}" stroke="${fill}" stroke-width="0.7" opacity="0.5"${cls}/>`;
    }
  }

  const constellations = `
    <g stroke="${mode === 'dark' ? '#e5be67' : '#9a6b19'}" stroke-width="0.75" fill="none" opacity="${mode === 'dark' ? '0.24' : '0.28'}"${animated ? ' class="constel"' : ''}>
      <polyline points="82,72 138,48 194,86 248,54 298,94"/>
      <polyline points="904,132 956,104 1012,134"/>
      <circle cx="82" cy="72" r="2.2" fill="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}"/>
      <circle cx="138" cy="48" r="1.9" fill="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}"/>
      <circle cx="194" cy="86" r="2.4" fill="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}"/>
      <circle cx="248" cy="54" r="1.8" fill="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}"/>
      <circle cx="298" cy="94" r="2" fill="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}"/>
      <circle cx="956" cy="104" r="2.1" fill="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}"/>
    </g>
  `;

  let ticks = '';
  for (let a = 0; a < 360; a += 15) {
    const rad = (a * Math.PI) / 180;
    const r1 = a % 45 === 0 ? 142 : 149;
    const r2 = 156;
    const x1 = (600 + r1 * Math.cos(rad)).toFixed(1);
    const y1 = (178 + r1 * Math.sin(rad)).toFixed(1);
    const x2 = (600 + r2 * Math.cos(rad)).toFixed(1);
    const y2 = (178 + r2 * Math.sin(rad)).toFixed(1);
    ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}" stroke-width="${a % 45 === 0 ? '1.4' : '0.8'}"/>`;
  }

  let embers = '';
  for (let i = 0; i < 24; i++) {
    const h = Math.sin(i * 91.7 + 17.3) * 43758.5453;
    const ex = (48 + (h - Math.floor(h)) * (W - 96)).toFixed(1);
    const ey = (255 + ((i * 23) % 82)).toFixed(1);
    const er = (1.4 + (i % 3) * 0.8).toFixed(1);
    const dur = (4.2 + (i % 5) * 1.1).toFixed(1);
    const delay = ((i * 0.37) % 4.5).toFixed(2);
    const cls = animated ? ` class="ember" style="animation-duration:${dur}s;animation-delay:${delay}s"` : '';
    embers += `<circle cx="${ex}" cy="${ey}" r="${er}" fill="#f3d58d" opacity="0.65"${cls}/>`;
  }

  const shootingStars = animated
    ? `<g stroke-linecap="round">
        <line x1="160" y1="34" x2="290" y2="70" stroke="url(#meteor)" stroke-width="2" class="meteor m1"/>
        <line x1="780" y1="22" x2="910" y2="60" stroke="url(#meteor)" stroke-width="1.7" class="meteor m2"/>
      </g>`
    : '';

  const windows = [
    [138, 224], [138, 244], [160, 214], [160, 236], [182, 230], [218, 244],
    [982, 238], [1006, 218], [1006, 240], [1034, 208], [1034, 232], [1058, 226], [1082, 244]
  ]
    .map(([wx, wy], i) => {
      const cls = animated ? ` class="lantern" style="--d:${(i * 0.41).toFixed(2)}s"` : '';
      return `<rect x="${wx}" y="${wy}" width="4.5" height="7" rx="1.2" fill="#f3d58d" opacity="0.9"${cls}/>`;
    })
    .join('');

  const animCss = animated
    ? `
    ${baseMotionCss(true)}
    .twinkle { animation: tw 3.1s ease-in-out infinite; animation-delay: var(--d, 0s); }
    @keyframes tw { 0%,100% { opacity: 0.14; } 50% { opacity: 1; } }
    .constel { animation: co 6.5s ease-in-out infinite; }
    @keyframes co { 0%,100% { opacity: 0.12; } 50% { opacity: 0.38; } }
    .lantern { animation: ln 3.9s ease-in-out infinite; animation-delay: var(--d, 0s); }
    @keyframes ln { 0%,100% { opacity: 0.4; } 50% { opacity: 1; } }
    .ember { animation: em 5s ease-in-out infinite; }
    @keyframes em { 0% { opacity: 0; transform: translate(0,0); } 28% { opacity: 0.9; } 70% { opacity: 0.45; } 100% { opacity: 0; transform: translate(12px,-98px); } }
    .orbit { transform-origin: 600px 178px; animation: orb 26s linear infinite; }
    .orbit-rev { transform-origin: 600px 178px; animation: orbR 40s linear infinite; }
    @keyframes orb { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @keyframes orbR { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
    .sweep { animation: sw 6.2s ease-in-out infinite; }
    @keyframes sw { 0% { transform: translateX(-360px) skewX(-18deg); opacity: 0; } 20% { opacity: 0.2; } 46% { transform: translateX(1340px) skewX(-18deg); opacity: 0; } 100% { transform: translateX(1340px) skewX(-18deg); opacity: 0; } }
    .meteor { opacity: 0; }
    .m1 { animation: mt 7.5s ease-in infinite 1.2s; }
    .m2 { animation: mt 9.2s ease-in infinite 4.4s; }
    @keyframes mt { 0% { opacity: 0; transform: translate(-120px,-35px); } 6% { opacity: 0.95; } 18% { opacity: 0; transform: translate(190px,56px); } 100% { opacity: 0; transform: translate(190px,56px); } }
    .mist-drift { animation: md 16s ease-in-out infinite; }
    @keyframes md { 0%,100% { transform: translateX(-20px); } 50% { transform: translateX(20px); } }
  `
    : '';

  const skyTop = mode === 'dark' ? '#070b12' : '#efe7d4';
  const skyMid = mode === 'dark' ? '#0d1320' : '#f7f1e3';
  const skyBot = mode === 'dark' ? '#161f33' : '#e5d4ae';
  const mtnFar = mode === 'dark' ? '#0f172a' : '#d9c59d';
  const mtnMid = mode === 'dark' ? '#0b101b' : '#c7ae7e';
  const mtnNear = mode === 'dark' ? '#070a11' : '#b39562';
  const castle = mode === 'dark' ? '#0a0f1a' : '#9c835c';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titleText)} — ${esc(subText)}">
  <defs>
    <style>${fonts}${animCss}</style>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${skyTop}"/>
      <stop offset="55%" stop-color="${skyMid}"/>
      <stop offset="100%" stop-color="${skyBot}"/>
    </linearGradient>
    <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f3d58d" stop-opacity="${mode === 'dark' ? '0.3' : '0.45'}"/>
      <stop offset="45%" stop-color="#d4a853" stop-opacity="0.1"/>
      <stop offset="100%" stop-color="#d4a853" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="crescentHalo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f3d58d" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="#f3d58d" stop-opacity="0"/>
    </radialGradient>
    <mask id="crescentMask">
      <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
      <circle cx="1095" cy="70" r="24" fill="#000000"/>
    </mask>
    <linearGradient id="goldTitle" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${mode === 'dark' ? '#fff4cf' : '#7a520e'}"/>
      <stop offset="50%" stop-color="${mode === 'dark' ? '#e5be67' : '#9a6b19'}"/>
      <stop offset="100%" stop-color="${mode === 'dark' ? '#b38632' : '#5e3d06'}"/>
    </linearGradient>
    <linearGradient id="goldRule" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#d4a853" stop-opacity="0"/>
      <stop offset="50%" stop-color="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}" stop-opacity="0.92"/>
      <stop offset="100%" stop-color="#d4a853" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${mode === 'dark' ? '#1e293b' : '#fff8ea'}" stop-opacity="0"/>
      <stop offset="100%" stop-color="${mode === 'dark' ? '#090d14' : '#e8d7b2'}" stop-opacity="0.9"/>
    </linearGradient>
    <linearGradient id="meteor" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#f3d58d" stop-opacity="0"/>
      <stop offset="100%" stop-color="#fff8de" stop-opacity="0.95"/>
    </linearGradient>
    <filter id="goldShadow" x="-10%" y="-20%" width="120%" height="150%">
      <feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="${mode === 'dark' ? '#000000' : '#b38632'}" flood-opacity="${mode === 'dark' ? '0.88' : '0.28'}"/>
    </filter>
    <clipPath id="heroClip"><rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="14"/></clipPath>
  </defs>

  <g clip-path="url(#heroClip)">
    <rect width="${W}" height="${H}" fill="url(#sky)"/>
    ${stars}
    ${constellations}
    ${shootingStars}

    <g opacity="${mode === 'dark' ? '0.32' : '0.35'}" stroke="${mode === 'dark' ? '#e5be67' : '#9a6b19'}" fill="none">
      <ellipse cx="600" cy="178" rx="360" ry="118" stroke-width="1" stroke-dasharray="5 8" transform="rotate(-8 600 178)"/>
      <ellipse cx="600" cy="178" rx="276" ry="90" stroke-width="1" transform="rotate(11 600 178)"/>
      <circle cx="600" cy="178" r="156" stroke-width="0.9" stroke-dasharray="2 6"/>
      <g class="${animated ? 'orbit-rev' : ''}">${ticks}</g>
      <g class="${animated ? 'orbit' : ''}">
        <circle cx="600" cy="22" r="4.2" fill="${mode === 'dark' ? '#fff1c2' : '#9a6b19'}"/>
        <circle cx="600" cy="334" r="2.8" fill="${mode === 'dark' ? '#e5be67' : '#b38632'}"/>
        <circle cx="444" cy="178" r="2.6" fill="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}"/>
      </g>
      <g class="${animated ? 'orbit-rev' : ''}">
        <circle cx="756" cy="178" r="3.2" fill="${mode === 'dark' ? '#38bdf8' : '#b38632'}" opacity="0.9"/>
      </g>
    </g>

    <circle cx="600" cy="166" r="210" fill="url(#moonGlow)"/>

    <!-- True-masked Crescent Moon cleanly on the far right -->
    <circle cx="1084" cy="78" r="64" fill="url(#crescentHalo)"/>
    <circle cx="1084" cy="78" r="25" fill="${mode === 'dark' ? '#fae3a3' : '#d4a853'}" mask="url(#crescentMask)" opacity="0.92"/>

    <path d="M0 282 L95 224 L185 256 L295 198 L405 260 L525 232 L640 264 L765 214 L885 252 L1000 192 L1115 236 L1200 208 L1200 360 L0 360 Z" fill="${mtnFar}"/>
    <path d="M0 298 L120 250 L245 278 L365 242 L510 286 L680 272 L830 238 L955 272 L1090 232 L1200 262 L1200 360 L0 360 Z" fill="${mtnMid}"/>

    <g fill="${castle}">
      <rect x="128" y="212" width="24" height="106"/>
      <polygon points="124,212 140,164 156,212"/>
      <rect x="150" y="196" width="28" height="122"/>
      <polygon points="146,196 164,146 182,196"/>
      <rect x="176" y="218" width="22" height="100"/>
      <polygon points="173,218 187,180 201,218"/>
      <rect x="198" y="242" width="54" height="76"/>
      <path d="M252 262 Q292 248 332 268 L332 298 L316 298 A16 16 0 0 0 284 298 L268 298 L252 298 Z"/>
    </g>

    <g fill="${castle}">
      <rect x="972" y="226" width="26" height="94"/>
      <polygon points="969,226 985,188 1001,226"/>
      <rect x="996" y="200" width="30" height="120"/>
      <polygon points="992,200 1011,152 1030,200"/>
      <rect x="1024" y="188" width="34" height="132"/>
      <path d="M1024 188 A17 17 0 0 1 1058 188 Z"/>
      <line x1="1041" y1="171" x2="1041" y2="150" stroke="${castle}" stroke-width="2.5"/>
      <rect x="1058" y="214" width="24" height="106"/>
      <polygon points="1055,214 1070,180 1085,214"/>
      <rect x="1080" y="234" width="34" height="86"/>
    </g>

    ${windows}
    ${embers}

    <path d="M0 318 Q180 278 390 306 Q610 332 820 300 Q1020 276 1200 306 L1200 360 L0 360 Z" fill="${mtnNear}"/>
    <g class="${animated ? 'mist-drift' : ''}">
      <ellipse cx="260" cy="326" rx="340" ry="38" fill="${mode === 'dark' ? '#1b263b' : '#fff8ea'}" opacity="0.32"/>
      <ellipse cx="920" cy="322" rx="360" ry="42" fill="${mode === 'dark' ? '#1b263b' : '#fff8ea'}" opacity="0.28"/>
    </g>
    <rect x="0" y="220" width="${W}" height="140" fill="url(#mist)"/>
    <rect x="140" y="2" width="920" height="1.5" fill="url(#goldRule)" opacity="0.88"/>
    ${animated ? `<rect x="0" y="0" width="120" height="${H}" fill="${mode === 'dark' ? '#f3d58d' : '#ffffff'}" class="sweep" pointer-events="none"/>` : ''}

    <g stroke="${t.border}" stroke-width="1.8" fill="none" opacity="0.8">
      <path d="M20 48 L20 20 L48 20"/>
      <path d="M${W - 48} 20 L${W - 20} 20 L${W - 20} 48"/>
      <path d="M20 ${H - 48} L20 ${H - 20} L48 ${H - 20}"/>
      <path d="M${W - 48} ${H - 20} L${W - 20} ${H - 20} L${W - 20} ${H - 48}"/>
    </g>

    <g class="${animated ? 'rv' : ''}" text-anchor="middle">
      <text x="600" y="92" font-family="JetBrains Mono, monospace" font-size="16" font-weight="600" letter-spacing="2.6" fill="${mode === 'dark' ? '#e5be67' : '#7a520e'}">${esc(badgeText)}</text>
      <text x="600" y="206" font-family="Cinzel, Georgia, serif" font-size="118" font-weight="900" letter-spacing="14" fill="url(#goldTitle)" filter="url(#goldShadow)">${esc(titleText)}</text>
      <rect x="330" y="228" width="540" height="2" fill="url(#goldRule)"/>
      ${mode === 'light' ? '<rect x="275" y="242" width="650" height="38" rx="19" fill="#f7f1e3" opacity="0.72"/>' : ''}
      <text x="600" y="268" font-family="JetBrains Mono, monospace" font-size="20.5" font-weight="600" letter-spacing="1.2" fill="${mode === 'dark' ? '#e2e8f0' : '#2a1d0d'}">${esc(subText)}</text>
    </g>
  </g>
  <rect x="1.5" y="1.5" width="${W - 3}" height="${H - 3}" rx="14" fill="none" stroke="${t.border}" stroke-width="2.2" opacity="0.88"/>
</svg>`;
}

// ---------------------------------------------------------------------------
// 2A. SEPARATE CARD: about_me.exe (590 x 380)
// ---------------------------------------------------------------------------
async function renderAbout(config, t, mode, animated = true) {
  const W = 590;
  const H = 380;
  const aboutText = config.about.map((a) => a.text).join(' ');
  const fonts = [
    await fontFaceCss('JetBrains Mono', 600, 'mono600', '> about_me.exe _' + aboutText),
    await fontFaceCss('JetBrains Mono', 400, 'mono400', aboutText)
  ].join('\n');

  let y = 96;
  const rows = config.about
    .map((item) => {
      const lines = wrapLines(item.text, 44, 3);
      const rendered = lines
        .map((line, li) => {
          let content = esc(line);
          for (const hl of item.highlights || []) {
            const ehl = esc(hl);
            content = content.replace(ehl, `<tspan fill="${t.goldLight}" font-weight="600">${ehl}</tspan>`);
          }
          return `<text x="48" y="${y + li * 26}" font-family="JetBrains Mono, monospace" font-size="18.2" fill="${mode === 'dark' ? '#cbd5e1' : '#3a2d1c'}">${content}</text>`;
        })
        .join('');
      const prefix = `<text x="24" y="${y}" font-family="JetBrains Mono, monospace" font-size="19" font-weight="600" fill="${t.gold}">&gt;</text>`;
      y += lines.length * 26 + 22;
      return prefix + rendered;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="About Me">
  <defs><style>${fonts}${baseMotionCss(animated)}</style></defs>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1.6"/>
  <path d="M1 13 A12 12 0 0 1 13 1 L${W - 13} 1 A12 12 0 0 1 ${W - 1} 13 L${W - 1} 50 L1 50 Z" fill="${t.headerBg}"/>
  <line x1="1" y1="50" x2="${W - 1}" y2="50" stroke="${t.border}" stroke-width="1" opacity="0.45"/>
  <text x="24" y="32" font-family="JetBrains Mono, monospace" font-size="19.5" font-weight="600" fill="${t.gold}">&gt; about_me.exe${animated ? '<tspan class="blink" fill="#f3d58d"> _</tspan>' : ''}</text>
  ${rows}
</svg>`;
}

// ---------------------------------------------------------------------------
// 2B. SEPARATE CARD: stats.sh (590 x 380 — Real GitHub Stats + Live Count)
// ---------------------------------------------------------------------------
async function renderStats(gh, t, mode, animated = true) {
  const W = 590;
  const H = 380;
  const statRows = [
    { label: 'Original Repos', value: `${gh.originalRepos ?? 6} (${gh.liveDeployments ?? 5} live)`, dot: '#38bdf8' },
    { label: 'Contributions', value: gh.totalContributions.toLocaleString('en-US'), dot: '#39d353' },
    { label: 'Activity', value: 'HEATMAP', dot: null },
    { label: 'Current Streak', value: `${gh.currentStreak} days`, dot: '#f97316' },
    { label: 'Total Stars', value: String(gh.totalStars), dot: '#f6de9e' }
  ];
  const allText = '> stats.sh live API ' + statRows.map((s) => s.label + ' ' + s.value).join(' ');
  const fonts = [
    await fontFaceCss('JetBrains Mono', 600, 'mono600', allText),
    await fontFaceCss('JetBrains Mono', 400, 'mono400', allText)
  ].join('\n');

  const rowsSvg = statRows
    .map((s, i) => {
      const ry = 100 + i * 60;
      const divider =
        i < statRows.length - 1
          ? `<line x1="24" y1="${ry + 23}" x2="${W - 24}" y2="${ry + 23}" stroke="${t.divider}" stroke-width="1"/>`
          : '';
      const dot = s.dot
        ? `<circle cx="34" cy="${ry - 6}" r="5.8" fill="${s.dot}" class="${animated ? 'pulse' : ''}" style="--d:${(i * 0.4).toFixed(1)}s"/>`
        : `<rect x="28" y="${ry - 12}" width="12" height="12" rx="3" fill="${t.squares[3]}"/>`;
      const right =
        s.value === 'HEATMAP'
          ? t.squares
              .map(
                (col, ci) =>
                  `<rect x="${W - 24 - (5 - ci) * 20 + 4}" y="${ry - 13}" width="15" height="15" rx="3.2" fill="${col}"/>`
              )
              .join('')
          : `<text x="${W - 24}" y="${ry}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="21" font-weight="600" fill="${t.goldLight}">${esc(s.value)}</text>`;
      return `${dot}
        <text x="54" y="${ry}" font-family="JetBrains Mono, monospace" font-size="18.5" fill="${mode === 'dark' ? '#cbd5e1' : '#3a2d1c'}">${esc(s.label)}</text>
        ${right}
        ${divider}`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="GitHub Stats">
  <defs><style>${fonts}${baseMotionCss(animated)}</style></defs>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1.6"/>
  <path d="M1 13 A12 12 0 0 1 13 1 L${W - 13} 1 A12 12 0 0 1 ${W - 1} 13 L${W - 1} 50 L1 50 Z" fill="${t.headerBg}"/>
  <line x1="1" y1="50" x2="${W - 1}" y2="50" stroke="${t.border}" stroke-width="1" opacity="0.45"/>
  <text x="24" y="32" font-family="JetBrains Mono, monospace" font-size="19.5" font-weight="600" fill="${t.gold}">&gt; stats.sh</text>
  <text x="${W - 24}" y="32" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="15.5" font-weight="600" fill="${t.faint}">live API</text>
  ${rowsSvg}
</svg>`;
}

// ---------------------------------------------------------------------------
// 2C. SEPARATE CARD: languages (1200 x 130 — Real aggregated repo bytes bar!)
// ---------------------------------------------------------------------------
async function renderLanguages(gh, t, mode, animated = true) {
  const W = 1200;
  const H = 132;
  const top = (gh.languageBreakdown || []).filter((l) => l.pct >= 1).slice(0, 6);
  const allText = '> estate.languages --bytes ' + top.map((l) => `${l.name} ${l.pct}%`).join(' ');
  const fonts = [
    await fontFaceCss('JetBrains Mono', 600, 'mono600', allText),
    await fontFaceCss('Inter', 600, 'inter600', top.map((l) => l.name).join(' '))
  ].join('\n');

  const barX = 24;
  const barY = 64;
  const barW = W - 48;
  const barH = 18;
  const sumPct = top.reduce((s, l) => s + l.pct, 0) || 100;

  let curX = barX;
  const segments = top
    .map((l, i) => {
      const segW = (l.pct / sumPct) * barW;
      const color = LANG_COLORS[l.name] || t.gold;
      const rect = `<rect x="${curX.toFixed(1)}" y="${barY}" width="${Math.max(4, segW - 2).toFixed(1)}" height="${barH}" rx="2" fill="${color}" class="${animated ? 'seg' : ''}" style="--d:${(i * 0.1).toFixed(2)}s"><title>${esc(l.name)}: ${l.pct}%</title></rect>`;
      curX += segW;
      return rect;
    })
    .join('');

  // Horizontal legend row evenly spaced
  const itemW = barW / Math.max(1, top.length);
  const legend = top
    .map((l, i) => {
      const lx = barX + i * itemW;
      const color = LANG_COLORS[l.name] || t.gold;
      return `<g>
        <circle cx="${(lx + 6).toFixed(1)}" cy="105" r="5.5" fill="${color}"/>
        <text x="${(lx + 19).toFixed(1)}" y="110" font-family="Inter, sans-serif" font-size="15.5" font-weight="600" fill="${t.text}">${esc(l.name)} <tspan font-family="JetBrains Mono, monospace" font-size="14" fill="${t.muted}">${l.pct}%</tspan></text>
      </g>`;
    })
    .join('');

  const anim = animated
    ? `.seg { transform-box: fill-box; transform-origin: left center; animation: grow .9s cubic-bezier(.2,.7,.2,1) both; animation-delay: var(--d, 0s); } @keyframes grow { from { transform: scaleX(0); opacity: 0.3; } to { transform: scaleX(1); opacity: 1; } }`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Language Breakdown">
  <defs>
    <style>${fonts}${anim}</style>
    <clipPath id="barClip"><rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="9"/></clipPath>
  </defs>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1.6"/>
  <path d="M1 13 A12 12 0 0 1 13 1 L${W - 13} 1 A12 12 0 0 1 ${W - 1} 13 L${W - 1} 46 L1 46 Z" fill="${t.headerBg}"/>
  <line x1="1" y1="46" x2="${W - 1}" y2="46" stroke="${t.border}" stroke-width="1" opacity="0.45"/>
  <text x="24" y="29" font-family="JetBrains Mono, monospace" font-size="18" font-weight="600" fill="${t.gold}">&gt; estate.languages --bytes</text>
  <text x="${W - 24}" y="29" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="14.5" font-weight="600" fill="${t.faint}">across 6 original repos</text>
  <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="9" fill="${t.divider}"/>
  <g clip-path="url(#barClip)">${segments}</g>
  ${legend}
</svg>`;
}

// ---------------------------------------------------------------------------
// 3. FEATURED PROJECTS HEADING + 6 REAL CLICKABLE REPO CARDS (3 x 2 Grid)
// ---------------------------------------------------------------------------
async function renderProjectsHeading(config, t) {
  const W = 1200;
  const H = 64;
  const liveCount = config.projects.filter((p) => p.liveUrl).length;
  const right = `${config.projects.length} REPOSITORIES · ${liveCount} LIVE ON VERCEL ↗`;
  const fonts = await fontFaceCss('JetBrains Mono', 600, 'mono600', '> featured_work --deployed ' + right);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Featured Work — 6 repositories">
  <defs><style>${fonts}</style></defs>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="${t.headerBg}" stroke="${t.border}" stroke-width="1.6"/>
  <circle cx="34" cy="32" r="12" fill="${t.wax}" stroke="${t.waxBorder}" stroke-width="1.4"/>
  <g transform="translate(26, 24) scale(0.66)"><path d="${CUSTOM_ICONS.swords}" fill="#f5e6c0"/></g>
  <text x="58" y="39" font-family="JetBrains Mono, monospace" font-size="20.5" font-weight="600" fill="${t.gold}">&gt; featured_work --deployed</text>
  <text x="${W - 24}" y="39" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="14.5" font-weight="600" fill="${t.faint}">${esc(right)}</text>
</svg>`;
}

async function renderProjectCard(project, index, t, mode, animated = true) {
  const W = 590;
  const H = 252;
  const descLines = wrapLines(project.description, 53, 2);
  const repoPath = `@${project.repo}`;

  const fonts = [
    await fontFaceCss('Inter', 700, 'inter700', project.name),
    await fontFaceCss('Inter', 400, 'inter400', project.description),
    await fontFaceCss('JetBrains Mono', 600, 'mono600', `${project.statusLabel} ${repoPath} ${project.tags.join(' ')} ↗`)
  ].join('\n');

  const icon = getIcon(project.icon);
  const descSvg = descLines
    .map(
      (line, i) =>
        `<text x="28" y="${116 + i * 26}" font-family="Inter, sans-serif" font-size="18.2" fill="${t.muted}">${esc(line)}</text>`
    )
    .join('\n');

  let tx = 28;
  const tagsSvg = project.tags
    .map((tag) => {
      const tw = Math.max(66, tag.length * 9.8 + 24);
      const pill = `<g>
        <rect x="${tx}" y="196" width="${tw}" height="32" rx="7" fill="${t.tagBg}" stroke="${t.tagBorder}" stroke-width="1.2"/>
        <text x="${tx + tw / 2}" y="217" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="14.5" font-weight="600" fill="${t.tagText}">${esc(tag)}</text>
      </g>`;
      tx += tw + 10;
      return pill;
    })
    .join('\n');

  const statusW = Math.max(108, project.statusLabel.length * 8.4 + 34);
  const sheenDelay = ((index * 1.15) % 5).toFixed(2);
  const pulseDelay = ((index * 0.45) % 2.4).toFixed(2);
  const liveDotColor = project.liveUrl ? '#22c55e' : project.accent;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(project.name)} — ${esc(project.description)}">
  <defs>
    <style>${fonts}${baseMotionCss(animated)}</style>
    <radialGradient id="projGlow" cx="92%" cy="15%" r="65%">
      <stop offset="0%" stop-color="${project.accent}" stop-opacity="${mode === 'dark' ? '0.2' : '0.14'}"/>
      <stop offset="55%" stop-color="${t.gold}" stop-opacity="${mode === 'dark' ? '0.06' : '0.05'}"/>
      <stop offset="100%" stop-color="${t.cardBg}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="projSheen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.cardBg}"/>
      <stop offset="100%" stop-color="${mode === 'dark' ? '#131b29' : '#f7efe0'}"/>
    </linearGradient>
    <clipPath id="pClip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12"/></clipPath>
  </defs>
  <g clip-path="url(#pClip)">
    <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="url(#projSheen)"/>
    <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="url(#projGlow)"/>
    ${animated ? `<rect x="-120" y="0" width="96" height="${H}" fill="${project.accent}" opacity="0.14" class="sheen" style="--d:${sheenDelay}s"/>` : ''}
    <rect x="1" y="24" width="5" height="${H - 48}" rx="2.5" fill="${project.accent}" opacity="0.92"/>
  </g>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="none" stroke="${t.border}" stroke-width="1.6"/>

  <rect x="28" y="26" width="44" height="44" rx="10" fill="${t.headerBg}" stroke="${t.borderSoft}" stroke-width="1.2"/>
  <g transform="translate(37, 35) scale(${26 / 24})">
    <path d="${icon.path}" fill="${project.accent}"/>
  </g>

  <text x="86" y="49" font-family="Inter, sans-serif" font-size="25" font-weight="700" fill="${t.text}">${esc(project.name)}</text>
  <text x="86" y="71" font-family="JetBrains Mono, monospace" font-size="13.5" font-weight="600" fill="${t.faint}">${esc(repoPath)}</text>

  <rect x="${W - 50 - statusW}" y="28" width="${statusW}" height="30" rx="15" fill="${t.headerBg}" stroke="${t.borderSoft}" stroke-width="1.1"/>
  <circle cx="${W - 50 - statusW + 14}" cy="43" r="4" fill="${liveDotColor}" class="${animated ? 'pulse' : ''}" style="--d:${pulseDelay}s"/>
  <text x="${W - 50 - statusW / 2 + 6}" y="48" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="12.8" font-weight="600" fill="${t.gold}">${esc(project.statusLabel)}</text>
  <text x="${W - 22}" y="51" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="21" font-weight="600" fill="${t.gold}">↗</text>

  ${descSvg}
  ${tagsSvg}
</svg>`;
}

// ---------------------------------------------------------------------------
// 4. TECH STACK CARD (15 tools — balanced 6 + 6 + 3 centered grid!)
// ---------------------------------------------------------------------------
async function renderTechStack(config, t, mode, animated = true) {
  const W = 1200;
  const cols = 6;
  const rows = Math.ceil(config.techStack.length / cols);
  const padX = 24;
  const padTop = 74;
  const gap = 14;
  const tileW = (W - padX * 2 - gap * (cols - 1)) / cols;
  const tileH = 104;
  const H = padTop + rows * tileH + (rows - 1) * gap + 26;

  const allText = '> tech_stack tools ' + config.techStack.map((i) => i.name).join(' ');
  const fonts = [
    await fontFaceCss('JetBrains Mono', 600, 'mono600', `> tech_stack ${config.techStack.length} tools`),
    await fontFaceCss('Inter', 600, 'inter600', allText)
  ].join('\n');

  const tiles = config.techStack
    .map((item, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const itemsInRow = r === rows - 1 ? config.techStack.length - r * cols : cols;
      const rowWidth = itemsInRow * tileW + (itemsInRow - 1) * gap;
      const rowStartX = (W - rowWidth) / 2;
      const tx = rowStartX + c * (tileW + gap);
      const ty = padTop + r * (tileH + gap);
      const icon = getIcon(item.slug);
      let fill = readableIconColor(icon.hex, mode, t.gold);
      if (mode === 'light' && item.slug === 'react') fill = '#0284c7';
      if (mode === 'light' && item.slug === 'javascript') fill = '#ca8a04';
      if (mode === 'light' && item.slug === 'supabase') fill = '#059669';
      if (mode === 'light' && item.slug === 'fastapi') fill = '#0d9488';
      const delay = ((idx * 0.22) % 3.6).toFixed(2);

      return `<g>
        <rect x="${tx}" y="${ty}" width="${tileW}" height="${tileH}" rx="10" fill="${t.tileBg}" stroke="${t.borderSoft}" stroke-width="1.3"/>
        <line x1="${tx + 18}" y1="${ty + 1}" x2="${tx + tileW - 18}" y2="${ty + 1}" stroke="${fill}" stroke-width="1.8" opacity="${animated ? '0.6' : '0.4'}"${animated ? ` class="tileGlow" style="--d:${delay}s"` : ''}/>
        <g transform="translate(${tx + tileW / 2 - 19}, ${ty + 18}) scale(${38 / 24})"${animated ? ` class="tileBob" style="--d:${delay}s"` : ''}>
          <path d="${icon.path}" fill="${fill}"/>
        </g>
        <text x="${tx + tileW / 2}" y="${ty + 84}" text-anchor="middle" font-family="Inter, sans-serif" font-size="17.5" font-weight="600" fill="${mode === 'dark' ? '#e2e8f0' : '#3a2d1c'}">${esc(item.name)}</text>
      </g>`;
    })
    .join('\n');

  const anim = animated
    ? `.tileGlow { animation: tg 3.6s ease-in-out infinite; animation-delay: var(--d, 0s); } @keyframes tg { 0%,100% { opacity: 0.22; } 50% { opacity: 0.95; } }
       .tileBob { animation: tb 4.2s ease-in-out infinite; animation-delay: var(--d, 0s); } @keyframes tb { 0%,100% { opacity: 0.86; } 50% { opacity: 1; } }`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tech stack — 15 tools">
  <defs><style>${fonts}${anim}</style></defs>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1.6"/>
  <path d="M1 13 A12 12 0 0 1 13 1 L${W - 13} 1 A12 12 0 0 1 ${W - 1} 13 L${W - 1} 50 L1 50 Z" fill="${t.headerBg}"/>
  <line x1="1" y1="50" x2="${W - 1}" y2="50" stroke="${t.border}" stroke-width="1" opacity="0.45"/>
  <text x="24" y="32" font-family="JetBrains Mono, monospace" font-size="19.5" font-weight="600" fill="${t.gold}">&gt; tech_stack</text>
  <text x="${W - 24}" y="32" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="16" font-weight="600" fill="${t.faint}">${config.techStack.length} tools</text>
  ${tiles}
</svg>`;
}

// ---------------------------------------------------------------------------
// 5. GITHUB ACTIVITY HEATMAP (1200 x 340 — KPI Row + Radar Scan + Zero Overlap)
// ---------------------------------------------------------------------------
async function renderActivity(gh, t, mode, animated = true) {
  const W = 1200;
  const H = 342;
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let peak = '—';
  if (gh.busiestDay?.date) {
    const pd = new Date(gh.busiestDay.date + 'T00:00:00Z');
    peak = `${MONTHS[pd.getUTCMonth()]} ${pd.getUTCDate()} · ${gh.busiestDay.count}`;
  }
  const kpis = [
    { val: gh.totalContributions.toLocaleString('en-US'), lbl: 'contributions (last year)' },
    { val: `${gh.currentStreak}d`, lbl: 'current streak' },
    { val: `${gh.longestStreak}d`, lbl: 'longest streak' },
    { val: peak, lbl: 'busiest day' }
  ];
  const allText =
    '> github_activity live ' +
    kpis.map((k) => `${k.val} ${k.lbl}`).join(' ') +
    ` Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec Mon Wed Fri Less More Live from github.com/users/${gh.username}/contributions`;

  const fonts = [
    await fontFaceCss('JetBrains Mono', 600, 'mono600', allText),
    await fontFaceCss('JetBrains Mono', 400, 'mono400', allText),
    await fontFaceCss('Inter', 700, 'inter700', kpis.map((k) => k.val).join(' '))
  ].join('\n');

  const kpiSvg = kpis
    .map((k, i) => {
      const kx = 28 + i * 290;
      const div =
        i > 0
          ? `<line x1="${kx - 20}" y1="68" x2="${kx - 20}" y2="108" stroke="${t.divider}" stroke-width="1"/>`
          : '';
      return `${div}
        <text x="${kx}" y="90" font-family="Inter, sans-serif" font-size="25" font-weight="700" fill="${i === 0 ? t.goldLight : t.text}">${esc(k.val)}</text>
        <text x="${kx}" y="110" font-family="JetBrains Mono, monospace" font-size="12.5" fill="${t.faint}">${esc(k.lbl)}</text>`;
    })
    .join('');

  const days = gh.days || [];
  const firstDate = days[0]?.date ? new Date(days[0].date + 'T00:00:00Z') : new Date();
  const padStart = firstDate.getUTCDay();
  const grid = Array(padStart).fill(null).concat(days);
  const cols = Math.ceil(grid.length / 7);

  const cellSize = 15.2;
  const cellGap = 4.6;
  const step = cellSize + cellGap;
  const gridWidth = cols * step - cellGap;
  const startX = Math.max(66, (W - gridWidth) / 2 + 18);
  const startY = 148;

  let lastMonth = -1;
  let lastMonthX = -999;
  let monthLabels = '';
  let cells = '';

  for (let c = 0; c < cols; c++) {
    const firstInCol = grid.slice(c * 7, c * 7 + 7).find(Boolean);
    if (firstInCol) {
      const m = new Date(firstInCol.date + 'T00:00:00Z').getUTCMonth();
      if (m !== lastMonth) {
        lastMonth = m;
        const mx = startX + c * step;
        if (mx - lastMonthX >= 48 && c < cols - 1) {
          monthLabels += `<text x="${mx}" y="${startY - 12}" font-family="JetBrains Mono, monospace" font-size="13.5" fill="${t.faint}">${MONTHS[m]}</text>`;
          lastMonthX = mx;
        }
      }
    }
    for (let r = 0; r < 7; r++) {
      const d = grid[c * 7 + r];
      if (!d) continue;
      const fill = t.squares[d.level] || t.squares[0];
      const cx = startX + c * step;
      const cy = startY + r * step;
      const tip = `${d.count} contribution${d.count === 1 ? '' : 's'} on ${d.date}`;
      const cls = animated && d.level > 0 ? ` class="lit" style="--d:${((c * 0.045) % 2.4).toFixed(2)}s"` : '';
      cells += `<rect x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" width="${cellSize}" height="${cellSize}" rx="3.2" fill="${fill}"${cls}><title>${esc(tip)}</title></rect>`;
    }
  }

  const dayLabels = [
    { row: 1, label: 'Mon' },
    { row: 3, label: 'Wed' },
    { row: 5, label: 'Fri' }
  ]
    .map(
      (dl) =>
        `<text x="${startX - 12}" y="${startY + dl.row * step + 12}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="13.5" fill="${t.faint}">${dl.label}</text>`
    )
    .join('');

  const legendX = W - 196;
  const legendY = H - 30;
  const legend = `<text x="${legendX - 10}" y="${legendY + 12}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="13.5" fill="${t.faint}">Less</text>
    ${t.squares.map((col, i) => `<rect x="${legendX + i * 19}" y="${legendY}" width="14" height="14" rx="3" fill="${col}"/>`).join('')}
    <text x="${legendX + 5 * 19 + 8}" y="${legendY + 12}" font-family="JetBrains Mono, monospace" font-size="13.5" fill="${t.faint}">More</text>`;

  const litCss = animated
    ? `.lit { animation: lit 3.6s ease-in-out infinite; animation-delay: var(--d, 0s); } @keyframes lit { 0%,100% { opacity: 0.72; } 50% { opacity: 1; } }
       .scan { animation: sc 6.4s linear infinite; } @keyframes sc { 0% { transform: translateX(-80px); opacity: 0; } 12% { opacity: 0.24; } 85% { opacity: 0.24; } 100% { transform: translateX(1180px); opacity: 0; } }`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="GitHub contribution heatmap — ${gh.totalContributions} contributions">
  <defs>
    <style>${fonts}${litCss}</style>
    <linearGradient id="scanBeam" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.gold}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.goldLight}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${t.gold}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="heatClip"><rect x="44" y="138" width="${W - 64}" height="156"/></clipPath>
  </defs>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1.6"/>
  <path d="M1 13 A12 12 0 0 1 13 1 L${W - 13} 1 A12 12 0 0 1 ${W - 1} 13 L${W - 1} 50 L1 50 Z" fill="${t.headerBg}"/>
  <line x1="1" y1="50" x2="${W - 1}" y2="50" stroke="${t.border}" stroke-width="1" opacity="0.45"/>
  <text x="24" y="32" font-family="JetBrains Mono, monospace" font-size="19.5" font-weight="600" fill="${t.gold}">&gt; github_activity</text>
  <text x="${W - 24}" y="32" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="15" font-weight="600" fill="${t.faint}">live contributions</text>
  ${kpiSvg}
  <line x1="24" y1="122" x2="${W - 24}" y2="122" stroke="${t.divider}" stroke-width="1" opacity="0.7"/>
  ${monthLabels}
  ${dayLabels}
  <g clip-path="url(#heatClip)">
    ${cells}
    ${animated ? `<rect x="0" y="138" width="72" height="156" fill="url(#scanBeam)" class="scan" pointer-events="none"/>` : ''}
  </g>
  <line x1="24" y1="${H - 46}" x2="${W - 24}" y2="${H - 46}" stroke="${t.divider}" stroke-width="1" opacity="0.65"/>
  <text x="24" y="${H - 18}" font-family="JetBrains Mono, monospace" font-size="13.5" fill="${t.faint}">Live from github.com/users/${esc(gh.username)}/contributions</text>
  ${legend}
</svg>`;
}

// ---------------------------------------------------------------------------
// 6. CONTACT LINK CARDS (4 separate clickable cards)
// ---------------------------------------------------------------------------
async function renderLinkCard(link, t, mode) {
  const W = 288;
  const H = 88;
  const fonts = await fontFaceCss('JetBrains Mono', 600, 'mono600', link.label.toUpperCase() + ' ' + link.value + ' ↗');
  const icon = getIcon(link.icon);
  const iconColor = readableIconColor(link.accent || icon.hex, mode, t.gold);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(link.label)}: ${esc(link.value)}">
  <defs><style>${fonts}</style></defs>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1.6"/>
  <line x1="18" y1="1.5" x2="${W - 18}" y2="1.5" stroke="${iconColor}" stroke-width="1.6" opacity="0.55"/>
  <rect x="14" y="18" width="52" height="52" rx="10" fill="${t.headerBg}" stroke="${t.borderSoft}" stroke-width="1.1"/>
  <g transform="translate(26, 30) scale(${28 / 24})">
    <path d="${icon.path}" fill="${iconColor}"/>
  </g>
  <text x="76" y="38" font-family="JetBrains Mono, monospace" font-size="13.5" font-weight="600" fill="${t.gold}">${esc(link.label.toUpperCase())}</text>
  <text x="76" y="61" font-family="JetBrains Mono, monospace" font-size="${link.value.length > 18 ? '11.3' : '13'}" font-weight="600" fill="${t.text}">${esc(link.value)}</text>
  <text x="${W - 14}" y="30" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="15" font-weight="600" fill="${t.faint}">↗</text>
</svg>`;
}

// ---------------------------------------------------------------------------
// 7. FOOTER (Mini Fantasy Skyline Silhouette + Pulsing Beacon)
// ---------------------------------------------------------------------------
async function renderFooter(config, gh, t, mode, animated = true) {
  const W = 1200;
  const H = 124;
  const left = `> estate.status --all_systems_nominal`;
  const right = `BUILT AT DTU  ·  AUTO-UPDATED DAILY  ·  @${config.username.toUpperCase()}`;
  const fonts = await fontFaceCss('JetBrains Mono', 600, 'mono600', left + right);
  const pulse = animated
    ? `.pulse { animation: pl 2.1s ease-in-out infinite; } @keyframes pl { 0%,100%{opacity:.4} 50%{opacity:1} }
       .win { animation: wn 3.8s ease-in-out infinite; animation-delay: var(--d, 0s); } @keyframes wn { 0%,100%{opacity:.25} 50%{opacity:.95} }
       .horz { animation: hz 7s ease-in-out infinite; } @keyframes hz { 0% { transform: translateX(-220px); opacity:0; } 35% { opacity:0.85; } 70% { transform: translateX(1200px); opacity:0; } 100% { transform: translateX(1200px); opacity:0; } }`
    : '';

  const heights = [26, 44, 32, 54, 38, 60, 44, 30, 50, 68, 40, 34, 56, 46, 32, 62, 38, 52, 30, 44, 36, 58, 40, 26];
  let skyline = '';
  let wins = '';
  heights.forEach((h, i) => {
    const bx = i * 50;
    const bw = 46;
    const by = H - h;
    skyline += `<rect x="${bx}" y="${by}" width="${bw}" height="${h}" fill="${mode === 'dark' ? '#080c13' : '#d6c192'}" opacity="${mode === 'dark' ? '0.92' : '0.45'}"/>`;
    if (h >= 38) {
      wins += `<rect x="${bx + 12}" y="${by + 11}" width="4.5" height="6" rx="0.8" fill="#f3d58d" class="${animated ? 'win' : ''}" style="--d:${((i * 0.37) % 4).toFixed(2)}s"/>`;
      wins += `<rect x="${bx + 28}" y="${by + 20}" width="4.5" height="6" rx="0.8" fill="#f3d58d" class="${animated ? 'win' : ''}" style="--d:${((i * 0.61) % 4).toFixed(2)}s"/>`;
    }
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Footer — all systems nominal">
  <defs>
    <style>${fonts}${pulse}</style>
    <linearGradient id="fBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.headerBg}"/>
      <stop offset="100%" stop-color="${mode === 'dark' ? '#0d1320' : '#eadbc0'}"/>
    </linearGradient>
    <clipPath id="fClip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12"/></clipPath>
  </defs>
  <g clip-path="url(#fClip)">
    <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="url(#fBg)"/>
    ${skyline}
    ${wins}
    ${animated ? `<rect x="0" y="1" width="180" height="2" fill="${t.goldLight}" class="horz"/>` : ''}
    <circle cx="30" cy="36" r="5.5" fill="#22c55e" class="${animated ? 'pulse' : ''}"/>
    <text x="48" y="42" font-family="JetBrains Mono, monospace" font-size="18.5" font-weight="600" fill="${t.gold}">${esc(left)}</text>
    <text x="${W - 24}" y="42" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="13.5" font-weight="600" fill="${t.faint}" letter-spacing="0.8">${esc(right)}</text>
  </g>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="none" stroke="${t.border}" stroke-width="1.6"/>
</svg>`;
}

function pic(name, alt, width, hasStill = false) {
  const v = '?v=11';
  const stillSources = hasStill
    ? `  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="cards/${name}-dark-still.svg${v}" />\n` +
      `  <source media="(prefers-reduced-motion: reduce)" srcset="cards/${name}-light-still.svg${v}" />\n`
    : '';
  return `<picture>\n${stillSources}  <source media="(prefers-color-scheme: dark)" srcset="cards/${name}-dark.svg${v}" />\n  <source media="(prefers-color-scheme: light)" srcset="cards/${name}-light.svg${v}" />\n  <img src="cards/${name}-dark.svg${v}" alt="${esc(alt)}" width="${width}" />\n</picture>`;
}

async function main() {
  const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
  const gh = JSON.parse(await fs.readFile(GITHUB_DATA_PATH, 'utf8'));
  await loadFonts();
  await fs.mkdir(CARDS_DIR, { recursive: true });

  const writes = [];
  for (const mode of ['dark', 'light']) {
    const t = config.themes[mode];
    writes.push(fs.writeFile(path.join(CARDS_DIR, `hero-${mode}.svg`), await renderHero(config, t, mode, true)));
    writes.push(fs.writeFile(path.join(CARDS_DIR, `hero-${mode}-still.svg`), await renderHero(config, t, mode, false)));
    writes.push(fs.writeFile(path.join(CARDS_DIR, `about-${mode}.svg`), await renderAbout(config, t, mode, true)));
    writes.push(fs.writeFile(path.join(CARDS_DIR, `stats-${mode}.svg`), await renderStats(gh, t, mode, true)));
    writes.push(fs.writeFile(path.join(CARDS_DIR, `languages-${mode}.svg`), await renderLanguages(gh, t, mode, true)));
    writes.push(fs.writeFile(path.join(CARDS_DIR, `projects-heading-${mode}.svg`), await renderProjectsHeading(config, t)));
    for (let i = 0; i < config.projects.length; i++) {
      const p = config.projects[i];
      writes.push(fs.writeFile(path.join(CARDS_DIR, `${p.id}-${mode}.svg`), await renderProjectCard(p, i, t, mode, true)));
    }
    writes.push(fs.writeFile(path.join(CARDS_DIR, `tech-stack-${mode}.svg`), await renderTechStack(config, t, mode, true)));
    writes.push(fs.writeFile(path.join(CARDS_DIR, `activity-${mode}.svg`), await renderActivity(gh, t, mode, true)));
    for (const l of config.links) {
      writes.push(fs.writeFile(path.join(CARDS_DIR, `link-${l.id}-${mode}.svg`), await renderLinkCard(l, t, mode)));
    }
    writes.push(fs.writeFile(path.join(CARDS_DIR, `footer-${mode}.svg`), await renderFooter(config, gh, t, mode, true)));
    writes.push(fs.writeFile(path.join(CARDS_DIR, `footer-${mode}-still.svg`), await renderFooter(config, gh, t, mode, false)));
  }

  await Promise.all(writes);

  const readme = `<div align="center">

${pic('hero', `${config.name} — ${config.tagline}`, '100%', true)}

<br/>

<p align="center">
  ${pic('about', 'About Me', '49%')}
  ${pic('stats', 'GitHub Stats', '49%')}
</p>

${pic('languages', 'Language Breakdown across 6 original repos', '100%')}

<br/>

${pic('projects-heading', 'Featured Work — 6 repositories', '100%')}

<p align="center">
  <a href="${config.projects[0].url}">${pic('project-1', config.projects[0].name, '49%')}</a>
  <a href="${config.projects[1].url}">${pic('project-2', config.projects[1].name, '49%')}</a>
</p>
<p align="center">
  <a href="${config.projects[2].url}">${pic('project-3', config.projects[2].name, '49%')}</a>
  <a href="${config.projects[3].url}">${pic('project-4', config.projects[3].name, '49%')}</a>
</p>
<p align="center">
  <a href="${config.projects[4].url}">${pic('project-5', config.projects[4].name, '49%')}</a>
  <a href="${config.projects[5].url}">${pic('project-6', config.projects[5].name, '49%')}</a>
</p>

${pic('tech-stack', 'Technology Stack — 15 tools', '100%')}

<br/>

${pic('activity', `GitHub Contribution Activity — ${gh.totalContributions} contributions`, '100%')}

<p align="center">
  <a href="${config.links[0].url}">${pic('link-linkedin', 'LinkedIn', '24%')}</a>
  <a href="${config.links[1].url}">${pic('link-github', 'GitHub', '24%')}</a>
  <a href="${config.links[2].url}">${pic('link-email', 'Email', '24%')}</a>
  <a href="${config.links[3].url}">${pic('link-x', 'X / Twitter', '24%')}</a>
</p>

${pic('footer', 'Estate Status — All systems nominal', '100%', true)}

</div>
`;

  await fs.writeFile(README_PATH, readme);
  console.log(`Generated ${writes.length} SVG cards in cards/ and updated README.md`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
