// «هدرساز»: رنگ‌های آماده‌ی نوار بالای سایت (از رنگ‌های خود سایت؛ بدون نارنجی) و ساخت رنگ از لوگو.
export const PALETTES = [
  { key: 'ink', name: 'مشکی و سبز', bg: '#111111', fg: '#ffffff', btn_bg: '#3ad4a7', btn_fg: '#111111' },
  { key: 'emerald', name: 'زمردی', bg: '#0f6b52', fg: '#ffffff', btn_bg: '#ffffff', btn_fg: '#0f6b52' },
  { key: 'stone', name: 'کرم', bg: '#e9e4dc', fg: '#111111', btn_bg: '#111111', btn_fg: '#ffffff' },
  { key: 'mint', name: 'نعنایی', bg: '#e3f7ef', fg: '#0b3d30', btn_bg: '#0f6b52', btn_fg: '#ffffff' },
  { key: 'forest', name: 'سبز تیره', bg: '#0b3d30', fg: '#ffffff', btn_bg: '#3ad4a7', btn_fg: '#0b3d30' },
  { key: 'paper', name: 'کاغذی', bg: '#faf8f4', fg: '#111111', btn_bg: '#3ad4a7', btn_fg: '#111111' }
];

export const colorsOf = (p) => ({ bg: p.bg, fg: p.fg, btn_bg: p.btn_bg, btn_fg: p.btn_fg });

const hex2hsl = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((x) => x / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60;
  return [h, s, l];
};

const hsl2hex = (h, s, l) => {
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return (
    '#' +
    [f(0), f(8), f(4)]
      .map((x) =>
        Math.round(x * 255)
          .toString(16)
          .padStart(2, '0')
      )
      .join('')
  );
};

// رنگ اصلی لوگو ← زمینه‌ی تیره از همان رنگ (متن سفید خوانا) و دکمه‌ی روشن از همان رنگ
export function fromLogo(hex) {
  const [h, s] = hex2hsl(hex);
  const sat = Math.min(0.7, Math.max(0.35, s));
  const bg = hsl2hex(h, sat, 0.22);
  return { bg, fg: '#ffffff', btn_bg: hsl2hex(h, Math.min(0.45, sat), 0.92), btn_fg: bg };
}

export const newId = () => 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export const newBar = () => ({
  id: newId(),
  on: true,
  kind: 'text',
  title: '',
  subtitle: '',
  button: 'ثبت‌نام',
  url: '',
  logo: '',
  image: '',
  image_mobile: '',
  show_clock: false,
  clock_label: 'تا پایان مهلت ثبت‌نام',
  starts_at: '',
  ends_at: '',
  stitch: false,
  palette: 'ink',
  colors: colorsOf(PALETTES[0])
});

export const KINDS = [
  { value: 'text', text: 'متنی' },
  { value: 'image', text: 'عکس + نوشته' },
  { value: 'image_only', text: 'فقط عکس' }
];
