// سطح‌های پنل (admin_profiles.role). /auth/me برای ادمین کامل «ADMIN-PROFILE» برمی‌گرداند.
export const ROLES = [
  { value: 'administrator', text: 'ادمین کامل', hint: 'همه‌ی بخش‌ها، ویرایش و تنظیمات، تعریف کاربر' },
  { value: 'sales', text: 'فروش', hint: 'داشبورد فروش، لیدها با شماره، خریدها — بدون ویرایش و بدون اکسل' },
  { value: 'marketing', text: 'مارکتینگ', hint: 'آمار لید، منبع‌ها و لینک utm — بدون عدد فروش، بدون شماره و بدون اکسل' }
];

export function roleText(value) {
  const r = ROLES.find((x) => x.value === value);
  return r ? r.text : value;
}

export function panelRole(user) {
  const role = user && user.role;
  if (role === 'ADMIN-PROFILE' || role === 'administrator') return 'administrator';
  if (role === 'view') return 'administrator'; // نقش قدیمی؛ سرور فقط GET می‌دهد
  if (role === 'sales' || role === 'marketing') return role;
  return null;
}

// صفحه‌هایی که فروش و مارکتینگ می‌بینند (بقیه را سرور هم نمی‌دهد)
export const ROLE_PAGES = {
  sales: [{ title: 'داشبورد فروش', path: '/sales', icon: 'mdi-chart-box' }],
  marketing: [
    { title: 'داشبورد مارکتینگ', path: '/marketing', icon: 'mdi-chart-donut' },
    { title: 'گزارش محصول', path: '/marketing/products', icon: 'mdi-package-variant-closed' },
    { title: 'لینک‌ها و utm', path: '/utm', icon: 'mdi-link-variant' },
    { title: 'هیت‌مپ', path: '/heatmap', icon: 'mdi-gesture-tap' }
  ]
};

// آخرین بازدید «گزارش محصول» مارکتینگ (برای نشان «لید جدید»)
export const MK_SEEN_KEY = 'amz_mk_products_seen';

export function roleAllows(role, path) {
  if (role === 'administrator') return true;
  return (ROLE_PAGES[role] || []).some((p) => path === p.path || path.startsWith(p.path + '/'));
}
