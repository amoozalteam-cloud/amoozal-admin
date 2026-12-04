// آدرس صفحه‌ی عمومی فرم در سایت (قدم ۳ فرم‌ساز؛ اگر آدرس عوض شد فقط همین‌جا)
export const FORM_PUBLIC_BASE = 'https://amoozal.com/form/';

export const publicFormUrl = (slug) => FORM_PUBLIC_BASE + slug;

/** ذخیره‌ی فایلی که با axios (responseType: blob) گرفته شده */
export function saveBlob(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}

/** ISO از API (به وقت تهران) ← «YYYY-MM-DD HH:mm» برای datePicker */
export const isoToLocal = (iso) => (iso ? iso.slice(0, 16).replace('T', ' ') : null);

/** تاریخ و ساعت شمسی کوتاه */
export function jalaliDateTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const date = new Intl.DateTimeFormat('fa-IR', { timeZone: 'Asia/Tehran', month: 'long', day: 'numeric' }).format(d);
  const time = new Intl.DateTimeFormat('fa-IR', {
    timeZone: 'Asia/Tehran',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(d);
  return `${date} · ${time}`;
}

export function copyText(text) {
  if (navigator.clipboard) return navigator.clipboard.writeText(text);
  const el = document.createElement('textarea');
  el.value = text;
  document.body.appendChild(el);
  el.select();
  document.execCommand('copy');
  el.remove();
  return Promise.resolve();
}
