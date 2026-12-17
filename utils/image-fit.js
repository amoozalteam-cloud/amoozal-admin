// عکس را پیش از آپلود اندازه می‌کند تا از محدودیت سرور رد نشود
// (پوستر و عکس محتوا حداکثر ۱۰۲۴px، همه حداکثر ۲ مگابایت). خروجی JPEG.
export function fitImage(file, max = 1024, maxBytes = 1900000) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const k = Math.min(1, max / Math.max(img.width, img.height));
      if (k === 1 && file.size <= maxBytes && /jpe?g|png|webp/.test(file.type)) return resolve(file);
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      const tryQ = (q) =>
        c.toBlob(
          (b) => {
            if (!b) return reject(new Error('image'));
            if (b.size > maxBytes && q > 0.5) return tryQ(q - 0.1);
            resolve(new File([b], (file.name || 'image').replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }));
          },
          'image/jpeg',
          q
        );
      tryQ(0.9);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('image'));
    };
    img.src = url;
  });
}

export function imageSize(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ w: img.width, h: img.height });
    };
    img.onerror = () => resolve({ w: 0, h: 0 });
    img.src = url;
  });
}

// آدرس کامل عکس دوره ← فقط اسم فایل (سرور اسم فایل می‌خواهد). آدرسی که با «/» تمام شود یعنی خالی.
export function mediaName(v) {
  if (!v) return '';
  const s = String(v);
  if (s.endsWith('/')) return '';
  return s.split('/').pop();
}

// ۴۲۰۰۰۰۰ ← «۴٫۲ مگ»، ۳۸۰۰۰۰ ← «۳۷۱ کیلوبایت»
export function humanSize(bytes) {
  const fa = (x) => String(x).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]).replace('.', '٫');
  if (bytes >= 1024 * 1024) return fa(Math.round((bytes / 1024 / 1024) * 10) / 10) + ' مگ';
  return fa(Math.max(1, Math.round(bytes / 1024))) + ' کیلوبایت';
}
