const CLOUDINARY_CLOUD_NAME = 'fygjjyam';
const CLOUDINARY_DEFAULT_PRESET = 'sieuthiviet_unsigned';
const CLOUDINARY_PRESET_STORAGE_KEY = 'sv_cloudinary_preset';
const FREE_SHIP_THRESHOLD = 300000;

// Chế độ phân quyền hiện tại: User chỉ xem danh sách & chi tiết sản phẩm.
// Đổi sang false nếu sau này muốn bật lại giỏ hàng icon-only cho khách lẻ.
const USER_BROWSE_ONLY = true;

const CATEGORY_LABELS = {
  MEAT: 'Thịt & Hải sản',
  VEGETABLE: 'Rau củ',
  FRUIT: 'Trái cây',
  SPICE: 'Gia vị',
  STARCH: 'Tinh bột & Bánh',
  OTHER: 'Trứng, Sữa & Khác',
};

const ORDER_STATUS_LABELS = {
  PENDING: 'Chờ kiểm tra',
  PENDING_CHECK: 'Chờ kiểm tra',
  CONFIRMED: 'Đã xác nhận',
  STORE_CONFIRMED: 'Đã xác nhận',
  DISPATCHED_TO_CARRIER: 'Đã chuyển vận chuyển',
  FINDING_SHIPPER: 'Đang tìm shipper',
  SHIPPER_ASSIGNED: 'Shipper đã nhận đơn',
  SHIPPING: 'Đang giao hàng',
  DELIVERY_FAILED: 'Giao thất bại',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Đã hủy',
};

const WORKFLOW_STEPS = [
  { key: 'PENDING_CHECK', label: '1. Kiểm tra' },
  { key: 'STORE_CONFIRMED', label: '2. Xác nhận' },
  { key: 'DISPATCHED_TO_CARRIER', label: '3. Vận chuyển' },
  { key: 'FINDING_SHIPPER', label: '4. Tìm shipper' },
  { key: 'SHIPPER_ASSIGNED', label: '5. Nhận đơn' },
  { key: 'COMPLETED', label: '6. Giao xong' },
];

const UI_ICONS = {
  user: `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  plus: `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>`,
  eye: `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
  bag: `<svg class="icon-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
  pin: `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
  note: `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>`,
  truck: `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>`,
  check: `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`,
  image: `<svg class="icon-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>`,
};

const PRODUCT_SVG_MAP = {
  fish: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M18 12v.5"/><path d="M16 17.93a9.77 9.77 0 0 1 0-11.86"/><path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"/></svg>`,
  shrimp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4c4.5 0 8 3.2 8 7.2 0 3.5-2.6 6.3-6 6.8l-1.5 2.5-1-2.5c-2.8-.4-5-2.5-5.5-5.2"/><path d="M14 8.5c1.5.5 2.5 1.8 2.5 3.3"/><path d="M11 11.5c1 .4 1.8 1.2 2 2.2"/><path d="M9 6 6 3"/><path d="M10 4.5 8 2"/><circle cx="15.5" cy="7.5" r=".7" fill="currentColor"/></svg>`,
  crab: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="14" rx="5.5" ry="4"/><path d="M7.5 11.5C5.5 9.5 5 7 6.5 5.5c1 1 1.5 2.5 1 4"/><path d="M16.5 11.5C18.5 9.5 19 7 17.5 5.5c-1 1-1.5 2.5-1 4"/><path d="M6.5 14H3.5"/><path d="M7 16.5 4.5 18"/><path d="M17.5 14h3"/><path d="M17 16.5 19.5 18"/><circle cx="10" cy="12.5" r=".6" fill="currentColor"/><circle cx="14" cy="12.5" r=".6" fill="currentColor"/></svg>`,
  poultry: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15.4 15.6a5.5 5.5 0 1 1-7.8-7.8c2.2-2.2 6.8-2.8 9-1.2 1.6 1.2 1.2 6.8-1.2 9Z"/><path d="m7.6 15.6-3.1 3.1a1.5 1.5 0 0 0 2.1 2.1l3.1-3.1"/><circle cx="4.5" cy="19.5" r="1"/><circle cx="6.5" cy="21.5" r="1"/></svg>`,
  meat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12.5" cy="8.5" r="2.5"/><path d="M12.5 2a6.5 6.5 0 0 0-6.22 4.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c4 0 8.4-1.8 11.4-4.3A6.5 6.5 0 0 0 12.5 2Z"/><path d="m18.5 6 2.19 4.5a6.48 6.48 0 0 1 .31 2 6.49 6.49 0 0 1-2.6 5.2C15.4 20.2 11 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5"/></svg>`,
  vegetable: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8Z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2Z"/></svg>`,
  mushroom: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13a8 8 0 0 1 16 0H4Z"/><path d="M10 13v6a2 2 0 0 0 4 0v-6"/></svg>`,
  tomato: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 6V3"/><path d="M9 6.5c1-.8 2-.5 3 0 1-.5 2-.8 3 0"/></svg>`,
  onion: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v3"/><path d="M12 6c-4 2-6.5 5-6.5 8.5a6.5 6.5 0 0 0 13 0C18.5 11 16 8 12 6Z"/><path d="M12 6v15"/><path d="M9 10c-.8 1.8-.8 5 0 7.5"/><path d="M15 10c.8 1.8.8 5 0 7.5"/></svg>`,
  chili: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 4c0 1.5-1 2.5-2 3"/><path d="M14 7c3 1 4 4.5 2.5 8.5C15 19.5 10.5 21.5 6 20c3-1.5 5-4 5.5-7 .5-2.5-.5-5 2.5-6Z"/></svg>`,
  corn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c2.5 0 4 3.5 4 8s-1.5 8-4 8-4-3.5-4-8 1.5-8 4-8Z"/><path d="M6 14c0 4 2.5 7 6 7s6-3 6-7"/><path d="M8.5 9h7"/><path d="M8.5 13h7"/></svg>`,
  root: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.27 21.7s9.87-3.5 12.73-6.36a4.5 4.5 0 0 0-6.36-6.37C5.77 11.84 2.27 21.7 2.27 21.7z"/><path d="M8.64 14l-2.05-2.04"/><path d="M15.34 15l-2.46-2.46"/><path d="M22 9s-1.33-2-3.5-2C16.86 7 15 9 15 9s1.33 2 3.5 2S22 9 22 9z"/><path d="M15 2s-2 1.33-2 3.5S15 9 15 9s2-1.84 2-3.5C17 3.33 15 2 15 2z"/></svg>`,
  fruit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-3.2 1.5-5 1.5S9.22 5 7 5a4.91 4.91 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z"/><path d="M10 2c1 .5 2 2 2 5"/></svg>`,
  banana: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 16c5 3 12 1 15-6l1-3"/><path d="M4 16c2 1.5 6.5 1 10-3 2.5-2.8 3.5-6 4-6"/><path d="M19 4l1 3"/></svg>`,
  citrus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.66 17.67a1.08 1.08 0 0 1-.04 1.6A12 12 0 0 1 4.73 2.38a1.1 1.1 0 0 1 1.61-.04z"/><path d="M19.65 15.66A8 8 0 0 1 8.35 4.34"/><path d="m14 10-5.5 5.5"/><path d="M14 17.85V10H6.15"/></svg>`,
  spice: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7Z"/></svg>`,
  bottle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2h4"/><path d="M10 2v3l-2.5 3.5A3 3 0 0 0 7 10.2V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.8a3 3 0 0 0-.5-1.7L14 5V2"/><path d="M7 14h10"/></svg>`,
  starch: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 22 16 8"/><path d="M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z"/></svg>`,
  cheese: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11 15 5l6 6v8H3v-8Z"/><path d="M3 11h18"/><circle cx="8.5" cy="15" r="1"/><circle cx="14.5" cy="16.5" r="1.2"/></svg>`,
  dairy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2h8"/><path d="M9 2v2.789a4 4 0 0 1-.672 2.219l-.656.984A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.789a4 4 0 0 0-.672-2.219l-.656-.984A4 4 0 0 1 15 4.788V2"/><path d="M7 15a6.472 6.472 0 0 1 5 0 6.47 6.47 0 0 0 5 0"/></svg>`,
  egg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22c6.23-.05 7.87-5.57 7.5-10-.36-4.34-3.95-9.96-7.5-10-3.55.04-7.14 5.66-7.5 10-.37 4.43 1.27 9.95 7.5 10Z"/></svg>`,
};

const CATEGORY_FALLBACK_KEY = {
  MEAT: 'meat',
  VEGETABLE: 'vegetable',
  FRUIT: 'fruit',
  SPICE: 'spice',
  STARCH: 'starch',
  OTHER: 'egg',
};

const state = {
  token: localStorage.getItem('sv_token') || '',
  user: null,
  products: [],
  cart: { items: [], total_amount: 0, total_items: 0 },
  guestCart: JSON.parse(localStorage.getItem('sv_guest_cart') || '[]'),
  filters: { q: '', type: '', common: false, sort: 'featured' },
  currentPage: 1,
  pageSize: 20,
  currentView: 'store',
  adminTab: 'overview',
  adminOrderFilter: '',
  adminOrderSearch: '',
  adminStats: null,
  adminProducts: [],
  adminOrders: [],
  adminUsers: [],
  shipperMyOrders: [],
  shipperAvailableOrders: [],
  shippingConfig: null,
  quoteDraftItems: [],
  activeAdminOrderId: null,
  pendingCheckoutAfterAuth: false,
};

const $ = (id) => document.getElementById(id);

const ROLE_LABELS = {
  SUPERADMIN: 'SuperAdmin',
  ADMIN: 'SuperAdmin',
  BRANCH_MANAGER: 'Quản lý chi nhánh',
  SHIFT_MANAGER: 'Quản lý ca',
  STAFF: 'Nhân viên quầy',
  SHIPPER: 'Shipper nội bộ',
  USER: 'Khách hàng',
  PREMIUM_USER: 'Khách hàng VIP',
};

const ASSIGNABLE_ROLES = [
  'SUPERADMIN',
  'BRANCH_MANAGER',
  'SHIFT_MANAGER',
  'STAFF',
  'SHIPPER',
  'USER',
];

function hasPerm(perm) {
  if (!state.user) return false;
  if (state.user.is_admin) return true;
  return Array.isArray(state.user.permissions) && state.user.permissions.includes(perm);
}

function canAccessWorkspace() {
  return Boolean(state.user && (state.user.can_access_admin || state.user.is_admin || (state.user.permissions || []).length > 0));
}

function getPrimaryRole() {
  if (!state.user) return 'USER';
  return state.user.primary_role || (state.user.is_admin ? 'SUPERADMIN' : 'USER');
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatVND(amount) {
  return Number(amount || 0).toLocaleString('vi-VN') + ' ₫';
}

function getProductSvgIcon(name, type) {
  const lower = (name || '').toLowerCase();
  if (/(tôm|tép)/.test(lower)) return PRODUCT_SVG_MAP.shrimp;
  if (/(cua|ghẹ)/.test(lower)) return PRODUCT_SVG_MAP.crab;
  if (/(cá|mực|hàu|ngao|sò|bạch tuộc|lươn)/.test(lower)) return PRODUCT_SVG_MAP.fish;
  if (/(gà|vịt|ngan|chim|cánh|đùi)/.test(lower)) return PRODUCT_SVG_MAP.poultry;
  if (/(trứng)/.test(lower)) return PRODUCT_SVG_MAP.egg;
  if (/(phô mai|bơ lạt|bơ thực vật)/.test(lower)) return PRODUCT_SVG_MAP.cheese;
  if (/(sữa|nước lọc|nước tinh khiết)/.test(lower)) return PRODUCT_SVG_MAP.dairy;
  if (/(dầu|nước mắm|xì dầu|nước tương|giấm|tương)/.test(lower)) return PRODUCT_SVG_MAP.bottle;
  if (/(ớt|sa tế)/.test(lower)) return PRODUCT_SVG_MAP.chili;
  if (/(hành|tỏi|hẹ)/.test(lower)) return PRODUCT_SVG_MAP.onion;
  if (/(nấm)/.test(lower)) return PRODUCT_SVG_MAP.mushroom;
  if (/(cà chua)/.test(lower)) return PRODUCT_SVG_MAP.tomato;
  if (/(ngô|bắp)/.test(lower)) return PRODUCT_SVG_MAP.corn;
  if (/(cà rốt|khoai|củ cải|su hào|gừng|nghệ|riềng|măng)/.test(lower)) return PRODUCT_SVG_MAP.root;
  if (/(chuối)/.test(lower)) return PRODUCT_SVG_MAP.banana;
  if (/(cam|chanh|bưởi|quýt|tắc)/.test(lower)) return PRODUCT_SVG_MAP.citrus;
  const key = CATEGORY_FALLBACK_KEY[type] || 'vegetable';
  return PRODUCT_SVG_MAP[key];
}

function getSafeImageUrl(url) {
  const clean = String(url || '').trim();
  if (!clean) return '';
  if (/^https?:\/\//i.test(clean) || clean.startsWith('/')) return clean;
  return '';
}

function renderMediaContent(imageUrl, name, type, variant = 'card') {
  const safeUrl = getSafeImageUrl(imageUrl);
  const svgIcon = getProductSvgIcon(name, type);
  const catLabel = CATEGORY_LABELS[type] || 'Thực phẩm sạch';
  const showCaption = variant === 'card' || variant === 'large';
  const fallbackClass =
    variant === 'compact'
      ? 'product-svg-fallback compact'
      : variant === 'large'
        ? 'product-svg-fallback large'
        : 'product-svg-fallback';
  const imgClass = variant === 'card' ? 'product-thumb-img' : '';

  const fallbackHtml = `
    <span class="${fallbackClass}">
      <span class="svg-art-ring">${svgIcon}</span>
      ${showCaption ? `<span class="product-svg-caption">${escapeHtml(catLabel)}</span>` : ''}
    </span>
  `;

  if (!safeUrl) return fallbackHtml;

  return `
    <img
      src="${escapeHtml(safeUrl)}"
      alt="${escapeHtml(name)}"
      class="${imgClass}"
      loading="lazy"
      onerror="this.style.display='none'; if (this.nextElementSibling) this.nextElementSibling.style.display='inline-flex';"
    />
    <span class="${fallbackClass}" style="display:none;">
      <span class="svg-art-ring">${svgIcon}</span>
      ${showCaption ? `<span class="product-svg-caption">${escapeHtml(catLabel)}</span>` : ''}
    </span>
  `;
}

function showToast(message, isError = false) {
  const box = $('toastContainer');
  const el = document.createElement('div');
  el.className = 'toast' + (isError ? ' error' : '');
  el.textContent = message;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

async function apiFetch(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (state.token) {
    headers['Authorization'] = `Bearer ${state.token}`;
  }
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Lỗi máy chủ (${res.status})`);
  }
  return data;
}

function getOrderStepIndex(status) {
  switch (status) {
    case 'PENDING':
    case 'PENDING_CHECK':
      return 0;
    case 'CONFIRMED':
    case 'STORE_CONFIRMED':
      return 1;
    case 'DISPATCHED_TO_CARRIER':
      return 2;
    case 'FINDING_SHIPPER':
      return 3;
    case 'SHIPPER_ASSIGNED':
    case 'SHIPPING':
      return 4;
    case 'COMPLETED':
      return 5;
    default:
      return -1;
  }
}

function renderOrderStepper(status) {
  if (status === 'CANCELLED') return '';
  const currentIdx = getOrderStepIndex(status);
  return `
    <div class="order-stepper">
      ${WORKFLOW_STEPS.map((st, idx) => {
        const cls = idx < currentIdx ? 'done' : idx === currentIdx ? 'current' : '';
        return `
          <div class="step-dot ${cls}">
            <span class="step-bar"></span>
            <span>${st.label}</span>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

// ---------- AUTH & SESSION ----------
async function initAuth() {
  // Show or hide cart icon-only button according to USER_BROWSE_ONLY mode
  $('openCartBtn').classList.toggle('hidden', USER_BROWSE_ONLY);

  if (!state.token) {
    renderHeaderAuth();
    if (!USER_BROWSE_ONLY) syncGuestCartView();
    if (window.location.pathname.startsWith('/admin')) {
      openAuthModal('login');
      showToast('Vui lòng đăng nhập tài khoản Quản trị (ADMIN) để truy cập.');
    }
    return;
  }
  try {
    const data = await apiFetch('/api/auth/me');
    state.user = data.user;
    renderHeaderAuth();
    if (!USER_BROWSE_ONLY) await loadServerCart();
    if (window.location.pathname.startsWith('/admin') && canAccessWorkspace()) {
      switchView('admin');
    }
  } catch {
    state.token = '';
    state.user = null;
    localStorage.removeItem('sv_token');
    renderHeaderAuth();
    if (!USER_BROWSE_ONLY) syncGuestCartView();
  }
}

function renderHeaderAuth() {
  const authArea = $('authArea');
  const navOrders = $('navOrdersBtn');
  const navAdmin = $('navAdminBtn');
  const cartBtn = $('openCartBtn');

  cartBtn.classList.toggle('hidden', USER_BROWSE_ONLY);

  if (!state.user) {
    navOrders.classList.add('hidden');
    navAdmin.classList.add('hidden');
    authArea.innerHTML = `
      <button class="btn btn-outline btn-sm" id="openLoginBtn">Đăng nhập</button>
      <button class="btn btn-primary btn-sm" id="openRegisterBtn">Đăng ký</button>
    `;
    $('openLoginBtn').onclick = () => openAuthModal('login');
    $('openRegisterBtn').onclick = () => openAuthModal('register');
    return;
  }

  navOrders.classList.toggle('hidden', USER_BROWSE_ONLY);
  const workspaceAllowed = canAccessWorkspace();
  navAdmin.classList.toggle('hidden', !workspaceAllowed);

  const primaryRole = getPrimaryRole();
  const roleText = ROLE_LABELS[primaryRole] || primaryRole;
  if (navAdmin) {
    navAdmin.textContent = primaryRole === 'SHIPPER' ? 'Giao hàng (Shipper)' : (state.user.is_admin ? 'Quản trị' : 'Cổng Nhân sự');
  }
  const roleBadge = workspaceAllowed
    ? `<span class="role-tag ${state.user.is_admin ? 'admin' : 'source'}">${escapeHtml(roleText)}</span>`
    : '';
  authArea.innerHTML = `
    <div class="user-chip">
      <span class="user-chip-name">${UI_ICONS.user} ${escapeHtml(state.user.full_name)}</span>
      ${roleBadge}
      <button class="btn btn-light btn-sm" id="logoutBtn">Đăng xuất</button>
    </div>
  `;
  $('logoutBtn').onclick = logout;

  if ($('adminProfileCard')) {
    const branch = state.user.branch_name ? ` • ${escapeHtml(state.user.branch_name)}` : '';
    $('adminProfileCard').innerHTML = `
      <strong>${escapeHtml(state.user.full_name)}</strong>
      <span>${escapeHtml(state.user.email)} • ${escapeHtml(roleText)}${branch}</span>
    `;
  }
}

async function handleLoginSuccess(data) {
  state.token = data.token;
  state.user = data.user;
  localStorage.setItem('sv_token', data.token);
  closeAuthModal();
  renderHeaderAuth();

  if (!USER_BROWSE_ONLY) {
    if (state.guestCart.length > 0) {
      try {
        const merged = await apiFetch('/api/cart/merge', {
          method: 'POST',
          body: JSON.stringify({ items: state.guestCart }),
        });
        state.guestCart = [];
        localStorage.removeItem('sv_guest_cart');
        state.cart = merged;
        renderCartUI();
      } catch {
        await loadServerCart();
      }
    } else {
      await loadServerCart();
    }
  }

  showToast(`Chào mừng ${state.user.full_name}!`);

  if (canAccessWorkspace()) {
    switchView('admin');
    return;
  }

  if (state.pendingCheckoutAfterAuth && !USER_BROWSE_ONLY) {
    state.pendingCheckoutAfterAuth = false;
    openCheckoutModal();
  }
}

async function logout() {
  try {
    await apiFetch('/api/auth/logout', { method: 'POST' });
  } catch {
    // ignore
  }
  state.token = '';
  state.user = null;
  state.cart = { items: [], total_amount: 0, total_items: 0 };
  localStorage.removeItem('sv_token');
  renderHeaderAuth();
  if (!USER_BROWSE_ONLY) syncGuestCartView();
  switchView('store');
  showToast('Đã đăng xuất.');
}

// ---------- VIEW NAVIGATION (STOREFRONT SHELL vs ADMIN SIDEBAR SHELL) ----------
function switchView(viewName) {
  if (viewName === 'admin') {
    if (!canAccessWorkspace()) {
      showToast('Chỉ tài khoản Nhân sự / Quản trị mới truy cập được trang này.', true);
      openAuthModal('login');
      return;
    }
    state.currentView = 'admin';
    $('storeShell').classList.add('hidden');
    $('adminShell').classList.remove('hidden');
    applyAdminRoleVisibility();
    loadAdminDashboard();
    return;
  }

  if (viewName === 'orders' && !state.user) {
    openAuthModal('login');
    return;
  }

  state.currentView = viewName;
  $('adminShell').classList.add('hidden');
  $('storeShell').classList.remove('hidden');

  $('viewStore').classList.toggle('hidden', viewName !== 'store');
  $('viewOrders').classList.toggle('hidden', viewName !== 'orders');

  document.querySelectorAll('.nav-btn[data-view]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });

  if (viewName === 'orders') loadUserOrders();
}

// ---------- STOREFRONT PRODUCTS (USER BROWSE MODE) ----------
let searchTimer = null;

function updateResetFilterButton() {
  const hasFilter = Boolean(state.filters.q || state.filters.type || state.filters.common || state.filters.sort !== 'featured');
  $('resetFiltersBtn').classList.toggle('hidden', !hasFilter);
}

function resetAllFilters() {
  state.filters = { q: '', type: '', common: false, sort: 'featured' };
  $('searchInput').value = '';
  $('commonOnlyToggle').checked = false;
  $('sortSelect').value = 'featured';
  $('categoryPills').querySelectorAll('.cat-pill').forEach((p) => {
    p.classList.toggle('active', p.dataset.type === '');
  });
  loadProducts();
}

function renderSkeletons(count = 10) {
  const grid = $('productGrid');
  grid.innerHTML = Array.from({ length: count }, () => `
    <div class="product-card-skeleton">
      <div class="sk-thumb skeleton"></div>
      <div class="sk-body">
        <div class="sk-line w-30 skeleton"></div>
        <div class="sk-line w-70 skeleton"></div>
        <div class="sk-line w-50 skeleton"></div>
        <div class="sk-line w-40 skeleton" style="margin-top:8px;"></div>
      </div>
    </div>
  `).join('');
}

async function loadProducts() {
  state.currentPage = 1;
  const params = new URLSearchParams();
  if (state.filters.q) params.set('q', state.filters.q);
  if (state.filters.type) params.set('type', state.filters.type);
  if (state.filters.common) params.set('common', '1');
  if (state.filters.sort) params.set('sort', state.filters.sort);

  updateResetFilterButton();
  renderSkeletons();
  $('resultsCountText').textContent = 'Đang tải sản phẩm...';

  try {
    const data = await apiFetch(`/api/products?${params.toString()}`);
    state.products = data.products || [];
    renderProducts();
    if (!state.filters.q && !state.filters.type && !state.filters.common) {
      $('heroProductCount').textContent = state.products.length;
    }
    if (!USER_BROWSE_ONLY && !state.user) syncGuestCartView();
  } catch (err) {
    $('productGrid').innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-state-icon">
          <svg class="icon-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
        </div>
        <h3>Không thể tải sản phẩm</h3>
        <p class="muted">${escapeHtml(err.message)} — <button class="btn-link" onclick="loadProducts()">Thử lại</button></p>
      </div>
    `;
    $('resultsCountText').textContent = '';
    showToast(err.message, true);
  }
}

function buildPageNumbers(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = [1];
  if (current > 3) pages.push('...');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i += 1) pages.push(i);
  if (current < total - 2) pages.push('...');
  pages.push(total);
  return pages;
}

function renderPagination(totalItems) {
  const pagEl = $('productPagination');
  if (!pagEl) return;
  const totalPages = Math.ceil(totalItems / state.pageSize);
  if (totalPages <= 1) {
    pagEl.innerHTML = '';
    pagEl.classList.add('hidden');
    return;
  }

  const pageNums = buildPageNumbers(state.currentPage, totalPages);

  pagEl.classList.remove('hidden');
  pagEl.innerHTML = `
    <div class="pagination-controls">
      <button type="button" class="page-btn page-nav" data-page="${state.currentPage - 1}" ${state.currentPage === 1 ? 'disabled' : ''}>
        ← Trước
      </button>
      ${pageNums
        .map((item) =>
          item === '...'
            ? `<span class="page-ellipsis">…</span>`
            : `<button type="button" class="page-btn ${item === state.currentPage ? 'active' : ''}" data-page="${item}">${item}</button>`
        )
        .join('')}
      <button type="button" class="page-btn page-nav" data-page="${state.currentPage + 1}" ${state.currentPage === totalPages ? 'disabled' : ''}>
        Sau →
      </button>
    </div>
  `;

  pagEl.querySelectorAll('[data-page]').forEach((btn) => {
    btn.onclick = () => {
      const target = Number(btn.dataset.page);
      if (!target || target === state.currentPage || target < 1 || target > totalPages) return;
      state.currentPage = target;
      renderProducts();
      $('catalogSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
  });
}

function renderProducts() {
  const grid = $('productGrid');
  const countEl = $('resultsCountText');
  const total = state.products.length;

  if (total === 0) {
    countEl.textContent = 'Hiển thị 0 sản phẩm';
    renderPagination(0);
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-state-icon">
          <svg class="icon-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7.5"/><path d="m20 20-3.5-3.5"/></svg>
        </div>
        <h3>Không tìm thấy sản phẩm phù hợp</h3>
        <p class="muted">Thử từ khóa khác hoặc nhấn "Đặt lại bộ lọc" để xem toàn bộ thực phẩm nhé.</p>
      </div>
    `;
    return;
  }

  const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
  if (state.currentPage > totalPages) state.currentPage = totalPages;
  const startIdx = (state.currentPage - 1) * state.pageSize;
  const endIdx = Math.min(startIdx + state.pageSize, total);
  const pageProducts = state.products.slice(startIdx, endIdx);

  countEl.textContent = `Hiển thị ${startIdx + 1}–${endIdx} trong ${total} sản phẩm`;

  grid.innerHTML = pageProducts
    .map((p) => {
      const hasDiscount = p.original_price && p.original_price > p.price;
      const discountPct = hasDiscount
        ? Math.round(((p.original_price - p.price) / p.original_price) * 100)
        : 0;
      const isOut = p.stock <= 0;
      const isLow = !isOut && p.stock <= 10;
      const stockOverlay = isOut
        ? `<span class="stock-overlay out" aria-label="Hết hàng">Hết hàng</span>`
        : isLow
          ? `<span class="stock-overlay low" aria-label="Còn ${p.stock}">Còn ${p.stock}</span>`
          : '';
      const mediaHtml = renderMediaContent(p.image_url, p.name, p.type, 'card');
      const desc = p.description
        ? `<div class="product-desc">${escapeHtml(p.description)}</div>`
        : '';

      const actionBtn = USER_BROWSE_ONLY
        ? `<button class="btn-card-pill" data-detail-id="${p.product_id}">Chi tiết</button>`
        : `<button class="btn-card-pill" data-add-id="${p.product_id}" ${isOut ? 'disabled' : ''}>${isOut ? 'Hết' : `${UI_ICONS.plus} Thêm`}</button>`;

      return `
        <article class="product-card">
          <div class="product-thumb type-${escapeHtml(p.type)}" data-detail-id="${p.product_id}">
            ${hasDiscount ? `<span class="badge-top-left">-${discountPct}%</span>` : ''}
            ${p.is_common ? `<span class="badge-top-right">Phổ biến</span>` : ''}
            ${mediaHtml}
            ${stockOverlay}
          </div>
          <div class="product-body">
            <div class="product-cat-row">
              <span>${escapeHtml(CATEGORY_LABELS[p.type] || p.type)}</span>
              <span class="sku-code">${escapeHtml(p.sku || `SV-${String(p.product_id).padStart(4,'0')}`)}</span>
            </div>
            <div class="product-title" data-detail-id="${p.product_id}">${escapeHtml(p.name)}</div>
            <div class="product-unit">${escapeHtml(p.unit)}</div>
            ${desc}
            <div class="product-footer-row">
              <div class="product-price-stack">
                <span class="price-now">${formatVND(p.price)}</span>
                ${hasDiscount ? `<span class="price-old">${formatVND(p.original_price)}</span>` : ''}
              </div>
              ${actionBtn}
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  renderPagination(total);

  grid.querySelectorAll('[data-add-id]').forEach((btn) => {
    btn.onclick = () => addToCart(Number(btn.dataset.addId), 1);
  });
  grid.querySelectorAll('[data-detail-id]').forEach((el) => {
    el.onclick = () => openProductDetail(Number(el.dataset.detailId));
  });
}

function openProductDetail(productId) {
  const p = state.products.find((x) => x.product_id === productId);
  if (!p) return;
  const hasDiscount = p.original_price && p.original_price > p.price;
  const discountPct = hasDiscount
    ? Math.round(((p.original_price - p.price) / p.original_price) * 100)
    : 0;
  const mediaHtml = renderMediaContent(p.image_url, p.name, p.type, 'large');
  const sku = p.sku || `SV-${String(p.product_id).padStart(4, '0')}`;
  const isOut = p.stock <= 0;
  const isLow = !isOut && p.stock <= 10;
  const stockStatusClass = isOut ? 'out' : isLow ? 'low' : 'in';
  const stockStatusLabel = isOut ? 'Hết hàng' : isLow ? 'Sắp hết' : 'Còn hàng';
  const kwList = (p.keywords || p.name)
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean)
    .slice(0, 6);

  const footerBlock = USER_BROWSE_ONLY
    ? ''
    : `
      <div class="detail-cart-row">
        <input
          type="number"
          id="detailQtyInput"
          class="detail-qty-input"
          value="1"
          min="1"
          max="${Math.max(1, p.stock)}"
        />
        <button class="btn btn-primary" id="detailAddBtn" ${isOut ? 'disabled' : ''}>
          ${isOut ? 'Tạm hết hàng' : `${UI_ICONS.plus} Thêm vào giỏ hàng`}
        </button>
      </div>
    `;

  $('productModalBody').innerHTML = `
    <div class="product-detail-layout">
      <div class="product-detail-media">
        <div class="product-detail-art type-${escapeHtml(p.type)}">
          ${hasDiscount ? `<span class="badge-top-left">-${discountPct}%</span>` : ''}
          ${p.is_common ? `<span class="badge-top-right">Phổ biến</span>` : ''}
          ${mediaHtml}
        </div>
      </div>

      <div class="product-detail-info">
        <div class="detail-meta-top">
          <span class="detail-cat-pill">${escapeHtml(CATEGORY_LABELS[p.type] || p.type)}</span>
          <span class="sku-code">${escapeHtml(sku)}</span>
        </div>

        <h2 class="detail-heading">${escapeHtml(p.name)}</h2>

        <div class="detail-price-box">
          <div class="detail-price-main">
            <span class="detail-price-now">${formatVND(p.price)}</span>
            <span class="detail-price-unit">/ ${escapeHtml(p.unit)}</span>
          </div>
          ${
            hasDiscount
              ? `<div class="detail-price-sub">
                  <span class="price-old">${formatVND(p.original_price)}</span>
                  <span class="detail-save-pill">Tiết kiệm ${formatVND(p.original_price - p.price)}</span>
                </div>`
              : ''
          }
        </div>

        <div class="detail-specs">
          <div class="detail-spec-item">
            <span class="detail-spec-label">Đơn vị</span>
            <strong class="detail-spec-value">${escapeHtml(p.unit)}</strong>
          </div>
          <div class="detail-spec-item">
            <span class="detail-spec-label">Tồn kho</span>
            <strong class="detail-spec-value">${p.stock} sản phẩm</strong>
          </div>
          <div class="detail-spec-item">
            <span class="detail-spec-label">Trạng thái</span>
            <span class="detail-stock-badge ${stockStatusClass}">${stockStatusLabel}</span>
          </div>
        </div>

        <div class="detail-desc-block">
          <div class="detail-section-label">Mô tả sản phẩm</div>
          <p>${escapeHtml(p.description || 'Nguyên liệu tươi sạch, tuyển chọn mỗi ngày, đảm bảo vệ sinh an toàn thực phẩm.')}</p>
        </div>

        ${
          kwList.length
            ? `<div class="detail-tags">${kwList.map((k) => `<span class="detail-tag">#${escapeHtml(k)}</span>`).join('')}</div>`
            : ''
        }

        ${footerBlock}
      </div>
    </div>
  `;

  if (!USER_BROWSE_ONLY && $('detailAddBtn')) {
    $('detailAddBtn').onclick = () => {
      const qty = Math.max(1, Number($('detailQtyInput').value) || 1);
      addToCart(p.product_id, qty);
      $('productModal').classList.add('hidden');
    };
  }
  $('productModal').classList.remove('hidden');
}

// ---------- CART (preserved intact for future toggle) ----------
async function loadServerCart() {
  if (!state.user) return;
  try {
    state.cart = await apiFetch('/api/cart');
    renderCartUI();
  } catch (err) {
    showToast(err.message, true);
  }
}

function syncGuestCartView() {
  if (state.user) return;
  const items = [];
  let totalAmount = 0;
  let totalItems = 0;

  for (const gc of state.guestCart) {
    const p = state.products.find((x) => x.product_id === gc.product_id);
    if (!p) continue;
    const qty = Math.min(gc.quantity, p.stock || gc.quantity);
    if (qty <= 0) continue;
    const subtotal = p.price * qty;
    totalAmount += subtotal;
    totalItems += qty;
    items.push({
      product_id: p.product_id,
      name: p.name,
      type: p.type,
      price: p.price,
      unit: p.unit,
      stock: p.stock,
      image_url: p.image_url || '',
      quantity: qty,
      subtotal,
    });
  }
  state.cart = { items, total_amount: totalAmount, total_items: totalItems };
  renderCartUI();
}

async function addToCart(productId, quantity = 1) {
  if (!state.user) {
    const p = state.products.find((x) => x.product_id === productId);
    if (!p) return;
    const existing = state.guestCart.find((i) => i.product_id === productId);
    const nextQty = (existing ? existing.quantity : 0) + quantity;
    if (nextQty > p.stock) {
      showToast(`'${p.name}' chỉ còn ${p.stock} sản phẩm trong kho.`, true);
      return;
    }
    if (existing) existing.quantity = nextQty;
    else state.guestCart.push({ product_id: productId, quantity });
    localStorage.setItem('sv_guest_cart', JSON.stringify(state.guestCart));
    syncGuestCartView();
    showToast(`Đã thêm ${p.name} vào giỏ hàng`);
    return;
  }

  try {
    state.cart = await apiFetch('/api/cart', {
      method: 'POST',
      body: JSON.stringify({ product_id: productId, quantity }),
    });
    renderCartUI();
    showToast('Đã thêm vào giỏ hàng!');
  } catch (err) {
    showToast(err.message, true);
  }
}

async function updateCartQty(productId, quantity) {
  if (!state.user) {
    const idx = state.guestCart.findIndex((i) => i.product_id === productId);
    if (idx === -1) return;
    if (quantity <= 0) {
      state.guestCart.splice(idx, 1);
    } else {
      const p = state.products.find((x) => x.product_id === productId);
      if (p && quantity > p.stock) {
        showToast(`Chỉ còn ${p.stock} sản phẩm trong kho.`, true);
        return;
      }
      state.guestCart[idx].quantity = quantity;
    }
    localStorage.setItem('sv_guest_cart', JSON.stringify(state.guestCart));
    syncGuestCartView();
    return;
  }

  try {
    state.cart = await apiFetch(`/api/cart/${productId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    });
    renderCartUI();
  } catch (err) {
    showToast(err.message, true);
  }
}

async function clearCart() {
  if (!state.user) {
    state.guestCart = [];
    localStorage.removeItem('sv_guest_cart');
    syncGuestCartView();
    return;
  }
  try {
    state.cart = await apiFetch('/api/cart', { method: 'DELETE' });
    renderCartUI();
  } catch (err) {
    showToast(err.message, true);
  }
}

function renderCartUI() {
  const totalAmount = state.cart.total_amount || 0;
  $('cartCountBadge').textContent = state.cart.total_items || 0;
  $('cartTotalPrice').textContent = formatVND(totalAmount);

  const shipHint = $('cartShipHint');
  if (shipHint) {
    if (totalAmount === 0) {
      shipHint.textContent = `Miễn phí giao hàng cho đơn từ ${formatVND(FREE_SHIP_THRESHOLD)}`;
    } else if (totalAmount >= FREE_SHIP_THRESHOLD) {
      shipHint.textContent = 'Đơn hàng đã đạt điều kiện miễn phí giao hàng';
    } else {
      shipHint.textContent = `Mua thêm ${formatVND(FREE_SHIP_THRESHOLD - totalAmount)} để được miễn phí giao hàng`;
    }
  }

  const container = $('cartItemsContainer');
  if (!state.cart.items || state.cart.items.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">${UI_ICONS.bag}</div>
        <h3>Giỏ hàng đang trống</h3>
        <p class="muted">Hãy chọn những nguyên liệu tươi ngon từ cửa hàng nhé.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = state.cart.items
    .map((item) => {
      const thumbHtml = renderMediaContent(item.image_url, item.name, item.type, 'compact');
      return `
        <div class="cart-item-card">
          <div class="cart-item-icon">${thumbHtml}</div>
          <div class="cart-item-info">
            <div class="cart-item-title">${escapeHtml(item.name)}</div>
            <div class="muted">${formatVND(item.price)} / ${escapeHtml(item.unit)}</div>
            <div style="font-weight:700; color:var(--primary); font-size:0.94rem; margin-top:2px;">
              ${formatVND(item.subtotal)}
            </div>
          </div>
          <div style="display:flex; flex-direction:column; align-items:flex-end; gap:6px;">
            <div class="qty-stepper">
              <button data-dec="${item.product_id}" data-qty="${item.quantity - 1}">-</button>
              <span>${item.quantity}</span>
              <button data-inc="${item.product_id}" data-qty="${item.quantity + 1}">+</button>
            </div>
            <button class="btn btn-danger btn-xs" data-del="${item.product_id}">Xóa</button>
          </div>
        </div>
      `;
    })
    .join('');

  container.querySelectorAll('[data-dec], [data-inc]').forEach((btn) => {
    const pid = Number(btn.dataset.dec || btn.dataset.inc);
    const qty = Number(btn.dataset.qty);
    btn.onclick = () => updateCartQty(pid, qty);
  });
  container.querySelectorAll('[data-del]').forEach((btn) => {
    btn.onclick = () => updateCartQty(Number(btn.dataset.del), 0);
  });
}

function toggleCartDrawer(open) {
  $('cartBackdrop').classList.toggle('hidden', !open);
  $('cartDrawer').classList.toggle('hidden', !open);
}

// ---------- CHECKOUT & USER ORDERS ----------
function openCheckoutModal() {
  if (!state.cart.items || state.cart.items.length === 0) {
    showToast('Giỏ hàng của bạn đang trống.', true);
    return;
  }
  if (!state.user) {
    state.pendingCheckoutAfterAuth = true;
    toggleCartDrawer(false);
    openAuthModal('login');
    showToast('Vui lòng đăng nhập hoặc đăng ký để đặt hàng.');
    return;
  }
  toggleCartDrawer(false);
  $('chkName').value = state.user.full_name || '';
  $('chkPhone').value = state.user.phone || '';
  $('chkAddress').value = state.user.address || '';
  $('chkNote').value = '';
  $('chkTotalAmount').textContent = formatVND(state.cart.total_amount);
  $('checkoutError').classList.add('hidden');
  $('checkoutModal').classList.remove('hidden');
}

async function submitCheckout(e) {
  e.preventDefault();
  const errEl = $('checkoutError');
  errEl.classList.add('hidden');

  try {
    const data = await apiFetch('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        recipient_name: $('chkName').value.trim(),
        phone: $('chkPhone').value.trim(),
        shipping_address: $('chkAddress').value.trim(),
        note: $('chkNote').value.trim(),
      }),
    });
    state.cart = data.cart;
    renderCartUI();
    $('checkoutModal').classList.add('hidden');
    showToast(`Đặt hàng #${data.order.order_id} thành công!`);
    await loadProducts();
    switchView('orders');
  } catch (err) {
    errEl.textContent = err.message;
    errEl.classList.remove('hidden');
  }
}

async function loadUserOrders() {
  const container = $('userOrdersList');
  container.innerHTML = '<div class="muted">Đang tải đơn hàng...</div>';
  try {
    const data = await apiFetch('/api/orders');
    const orders = data.orders || [];
    if (orders.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>Bạn chưa có đơn hàng nào</h3>
          <p class="muted">Các đơn đặt đi chợ hộ qua NutriChef sẽ hiển thị tiến độ tại đây.</p>
        </div>
      `;
      return;
    }
    container.innerHTML = orders.map((o) => renderOrderCard(o, false)).join('');
    container.querySelectorAll('[data-view-invoice]').forEach((btn) => {
      btn.onclick = () => openInvoiceModal(Number(btn.dataset.viewInvoice), false);
    });
  } catch (err) {
    container.innerHTML = `<div class="form-error">${escapeHtml(err.message)}</div>`;
  }
}

function renderOrderCard(o, isAdmin = false) {
  const statusLabel = ORDER_STATUS_LABELS[o.status] || o.status;
  const estSubtotal = o.estimated_subtotal ?? o.total_amount;
  const estShip = o.estimated_shipping_fee ?? 0;
  const actualShip = o.actual_shipping_fee;
  const confirmedSub = o.confirmed_subtotal ?? estSubtotal;
  const discount = o.discount_amount || 0;
  const sourceLabel = o.source ? `${o.source}${o.external_order_code ? ` • ${o.external_order_code}` : ''}` : 'TRỰC TIẾP';

  const itemsHtml = (o.items || [])
    .map((it) => {
      const sku = it.sku || `SV-${String(it.product_id).padStart(4, '0')}`;
      return `
        <div class="order-item-row">
          <span>
            <span class="sku-code">${escapeHtml(sku)}</span>
            ${escapeHtml(it.product_name)} (${escapeHtml(it.unit)}) × <strong>${it.quantity}</strong>
          </span>
          <span>${formatVND(it.unit_price * it.quantity)}</span>
        </div>
      `;
    })
    .join('');

  const shipperBanner = o.shipper
    ? `
      <div class="shipper-banner">
        <span style="display:inline-flex; align-items:center; gap:7px;">
          ${UI_ICONS.truck}
          <strong>Shipper: ${escapeHtml(o.shipper.name)}</strong> (${escapeHtml(o.shipper.phone)}) — Biển số: ${escapeHtml(o.shipper.vehicle_plate || 'Chưa cập nhật')}
        </span>
        <span>${escapeHtml(o.carrier_name || '')}${o.tracking_code ? ` • Mã vận đơn: <strong>${escapeHtml(o.tracking_code)}</strong>` : ''}</span>
      </div>
    `
    : o.carrier_name || o.tracking_code
      ? `
        <div class="shipper-banner">
          <span style="display:inline-flex; align-items:center; gap:7px;">
            ${UI_ICONS.truck}
            Đơn vị vận chuyển: <strong>${escapeHtml(o.carrier_name || o.carrier_code || 'Đối tác')}</strong>${o.tracking_code ? ` — Mã vận đơn: <strong>${escapeHtml(o.tracking_code)}</strong>` : ' — Đang điều phối tìm shipper nhận đơn...'}
          </span>
          <span>Ship thực: ${formatVND(actualShip ?? estShip)}</span>
        </div>
      `
      : '';

  let adminButtons = '';
  if (isAdmin) {
    const btns = [];
    if (o.status === 'PENDING_CHECK' || o.status === 'PENDING') {
      btns.push(`<button class="btn btn-primary btn-sm" data-open-order="${o.order_id}">Kiểm tra &amp; Xác nhận đơn</button>`);
    } else if (o.status === 'STORE_CONFIRMED' || o.status === 'CONFIRMED') {
      btns.push(`<button class="btn btn-accent btn-sm" data-open-order="${o.order_id}">Chuyển vận chuyển &amp; Tính ship</button>`);
    } else if (o.status === 'DISPATCHED_TO_CARRIER' || o.status === 'FINDING_SHIPPER') {
      btns.push(`<button class="btn btn-primary btn-sm" data-open-order="${o.order_id}">Tìm / Gán Shipper</button>`);
    } else if (o.status === 'SHIPPER_ASSIGNED') {
      btns.push(`<button class="btn btn-primary btn-sm" data-quick-status="${o.order_id}" data-next-status="SHIPPING">Bắt đầu giao hàng</button>`);
      btns.push(`<button class="btn btn-outline btn-sm" data-open-order="${o.order_id}">Chi tiết</button>`);
    } else if (o.status === 'SHIPPING') {
      btns.push(`<button class="btn btn-primary btn-sm" data-quick-status="${o.order_id}" data-next-status="COMPLETED">Hoàn thành giao</button>`);
      btns.push(`<button class="btn btn-outline btn-sm" data-open-order="${o.order_id}">Chi tiết</button>`);
    } else {
      btns.push(`<button class="btn btn-outline btn-sm" data-open-order="${o.order_id}">Xem chi tiết &amp; Lịch sử</button>`);
    }

    if (!['COMPLETED', 'CANCELLED'].includes(o.status)) {
      btns.push(`<button class="btn btn-danger btn-sm" data-quick-status="${o.order_id}" data-next-status="CANCELLED">Hủy đơn</button>`);
    }

    adminButtons = `<div class="order-actions-row">${btns.join('')}</div>`;
  }

  return `
    <div class="order-card">
      <div class="order-head">
        <div>
          <div class="order-title-line">
            <strong>Đơn hàng #${o.order_id}</strong>
            <span class="role-tag source">${escapeHtml(sourceLabel)}</span>
            <span class="muted">${escapeHtml(o.created_at)}</span>
          </div>
          ${isAdmin ? `<div class="muted" style="margin-top:3px;">Khách: ${escapeHtml(o.user_full_name)} (${escapeHtml(o.user_email)})</div>` : ''}
        </div>
        <span class="status-pill status-${escapeHtml(o.status)}">${escapeHtml(statusLabel)}</span>
      </div>

      ${renderOrderStepper(o.status)}

      <div class="order-meta-lines">
        <div class="order-meta-line">
          ${UI_ICONS.pin}
          <span>Người nhận: <strong>${escapeHtml(o.recipient_name)}</strong> (${escapeHtml(o.phone)}) — ${escapeHtml(o.shipping_address)} ${o.distance_km ? `(${o.distance_km} km)` : ''}</span>
        </div>
        ${o.note ? `<div class="order-meta-line">${UI_ICONS.note}<span>Ghi chú khách/NutriChef: ${escapeHtml(o.note)}</span></div>` : ''}
        ${o.store_note ? `<div class="order-meta-line">${UI_ICONS.check}<span>Ghi chú Siêu Thị Việt: ${escapeHtml(o.store_note)}</span></div>` : ''}
      </div>

      ${shipperBanner}

      <div class="order-pricing-grid">
        <div class="pricing-box">
          <span>Tiền hàng dự kiến / chốt</span>
          <strong>${formatVND(confirmedSub)}</strong>
        </div>
        <div class="pricing-box">
          <span>Phí ship dự kiến (NutriChef)</span>
          <strong>${formatVND(estShip)}</strong>
        </div>
        <div class="pricing-box">
          <span>Phí ship thực (Đơn vị VC)</span>
          <strong>${actualShip != null ? formatVND(actualShip) : 'Chưa chuyển VC'}</strong>
        </div>
        <div class="pricing-box">
          <span>Giảm giá ${o.promo_code ? `(${escapeHtml(o.promo_code)})` : ''}</span>
          <strong>${discount > 0 ? '-' + formatVND(discount) : '0 ₫'}</strong>
        </div>
      </div>

      <div class="order-items-mini">${itemsHtml}</div>

      <div class="order-foot">
        <div>
          Tổng thanh toán:
          <strong style="color:var(--primary-deep); font-size:1.22rem; margin-left:4px;">${formatVND(o.total_amount)}</strong>
        </div>
        ${isAdmin ? adminButtons : `<div class="order-actions-row"><button class="btn btn-outline btn-sm" data-view-invoice="${o.order_id}">Xem hóa đơn</button></div>`}
      </div>
    </div>
  `;
}

async function openInvoiceModal(orderId, isAdmin = false) {
  const bodyEl = $('invoiceModalBody');
  bodyEl.innerHTML = '<div class="muted" style="padding:20px;">Đang tải hóa đơn...</div>';
  $('invoiceModal').classList.remove('hidden');
  try {
    const endpoint = isAdmin ? `/api/admin/orders/${orderId}/invoice` : `/api/orders/${orderId}/invoice`;
    const { invoice } = await apiFetch(endpoint);
    const invStatusMap = {
      PROVISIONAL: 'Tạm tính (Chờ xác nhận)',
      FINALIZED: 'Đã chốt hóa đơn',
      CANCELLED: 'Đã hủy',
    };
    const payStatusMap = {
      UNPAID: 'Chưa thanh toán',
      PAID: 'Đã thanh toán',
      CANCELLED: 'Đã hủy',
    };
    const rowsHtml = (invoice.items || [])
      .map(
        (it, idx) => `
          <tr>
            <td>${idx + 1}</td>
            <td>
              <div><strong>${escapeHtml(it.product_name)}</strong></div>
              ${it.sku ? `<div class="muted" style="font-size:0.78rem;">${escapeHtml(it.sku)}</div>` : ''}
            </td>
            <td>${escapeHtml(it.unit)}</td>
            <td style="text-align:center;">${it.quantity}</td>
            <td style="text-align:right;">${formatVND(it.unit_price)}</td>
            <td style="text-align:right;"><strong>${formatVND(it.line_total)}</strong></td>
          </tr>
        `
      )
      .join('');

    bodyEl.innerHTML = `
      <div class="invoice-sheet">
        <div class="invoice-head">
          <div>
            <h2 style="margin:0 0 4px;">${escapeHtml(invoice.seller?.name || 'Siêu Thị Việt')}</h2>
            <div class="muted">MST: ${escapeHtml(invoice.seller?.tax_code || '')} • Hotline: ${escapeHtml(invoice.seller?.hotline || '')}</div>
            <div class="muted">${escapeHtml(invoice.seller?.address || '')}</div>
          </div>
          <div style="text-align:right;">
            <div class="invoice-code-badge">${escapeHtml(invoice.invoice_code)}</div>
            <div class="muted" style="margin-top:4px;">Đơn #${invoice.order_id} ${invoice.external_order_code ? `(${escapeHtml(invoice.external_order_code)})` : ''}</div>
            <div class="muted">Ngày lập: ${escapeHtml(invoice.created_at)}</div>
          </div>
        </div>

        <div class="invoice-status-bar">
          <span>Trạng thái HĐ: <strong>${escapeHtml(invStatusMap[invoice.invoice_status] || invoice.invoice_status)}</strong></span>
          <span>Thanh toán (${escapeHtml(invoice.payment_method || 'COD')}): <strong>${escapeHtml(payStatusMap[invoice.payment_status] || invoice.payment_status)}</strong></span>
        </div>

        <div class="invoice-buyer-box">
          <div><strong>Khách hàng / Người nhận:</strong> ${escapeHtml(invoice.buyer?.name || '')}</div>
          <div><strong>Điện thoại:</strong> ${escapeHtml(invoice.buyer?.phone || '')} ${invoice.buyer?.email ? `• ${escapeHtml(invoice.buyer.email)}` : ''}</div>
          <div><strong>Địa chỉ giao:</strong> ${escapeHtml(invoice.buyer?.address || '')}</div>
          ${invoice.note ? `<div><strong>Ghi chú:</strong> ${escapeHtml(invoice.note)}</div>` : ''}
        </div>

        <table class="invoice-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Sản phẩm</th>
              <th>ĐVT</th>
              <th style="text-align:center;">SL</th>
              <th style="text-align:right;">Đơn giá</th>
              <th style="text-align:right;">Thành tiền</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>

        <div class="invoice-summary">
          <div><span>Tạm tính tiền hàng:</span><span>${formatVND(invoice.subtotal)}</span></div>
          <div><span>Phí vận chuyển:</span><span>${formatVND(invoice.shipping_fee)}</span></div>
          ${invoice.discount_amount > 0 ? `<div><span>Giảm giá ${invoice.promo_code ? `(${escapeHtml(invoice.promo_code)})` : ''}:</span><span>-${formatVND(invoice.discount_amount)}</span></div>` : ''}
          <div class="invoice-total-row"><span>TỔNG CỘNG:</span><strong>${formatVND(invoice.total_amount)}</strong></div>
        </div>

        <div class="invoice-actions no-print">
          <span class="muted">Người lập: ${escapeHtml(invoice.issued_by || 'Hệ thống')}</span>
          <button type="button" class="btn btn-primary btn-sm" id="printInvoiceBtn">In / Lưu PDF hóa đơn</button>
        </div>
      </div>
    `;
    if ($('printInvoiceBtn')) {
      $('printInvoiceBtn').onclick = () => window.print();
    }
  } catch (err) {
    bodyEl.innerHTML = `<div class="form-error" style="padding:20px;">${escapeHtml(err.message)}</div>`;
  }
}

// ---------- AUTH MODAL ----------
function openAuthModal(tab = 'login') {
  $('authModal').classList.remove('hidden');
  switchAuthTab(tab);
}

function closeAuthModal() {
  $('authModal').classList.add('hidden');
}

function switchAuthTab(tab) {
  const isLogin = tab === 'login';
  $('tabLoginBtn').classList.toggle('active', isLogin);
  $('tabRegisterBtn').classList.toggle('active', !isLogin);
  $('loginForm').classList.toggle('hidden', !isLogin);
  $('registerForm').classList.toggle('hidden', isLogin);
  $('loginError').classList.add('hidden');
  $('registerError').classList.add('hidden');
}

async function submitLogin(e) {
  e.preventDefault();
  const errEl = $('loginError');
  errEl.classList.add('hidden');
  try {
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: $('loginEmail').value.trim(),
        password: $('loginPassword').value,
      }),
    });
    await handleLoginSuccess(data);
  } catch (err) {
    errEl.textContent = err.message;
    errEl.classList.remove('hidden');
  }
}

async function submitRegister(e) {
  e.preventDefault();
  const errEl = $('registerError');
  errEl.classList.add('hidden');
  try {
    const data = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        full_name: $('regFullName').value.trim(),
        email: $('regEmail').value.trim(),
        password: $('regPassword').value,
        phone: $('regPhone').value.trim(),
        address: $('regAddress').value.trim(),
      }),
    });
    await handleLoginSuccess(data);
  } catch (err) {
    errEl.textContent = err.message;
    errEl.classList.remove('hidden');
  }
}

// ---------- CLOUDINARY IMAGE UPLOAD ----------
function updateAdminImagePreview(url) {
  const preview = $('apImagePreview');
  const safeUrl = getSafeImageUrl(url);
  if (!safeUrl) {
    preview.innerHTML = `<span class="image-preview-placeholder">${UI_ICONS.image}<span>Chưa có ảnh</span></span>`;
    return;
  }
  preview.innerHTML = `
    <img
      src="${escapeHtml(safeUrl)}"
      alt="Xem trước ảnh sản phẩm"
      onerror="this.parentElement.innerHTML='<span class=\\'image-preview-placeholder\\'>Không tải được ảnh</span>';"
    />
  `;
}

async function uploadImageToCloudinary(file) {
  const preset = ($('apCloudPreset').value || '').trim() || CLOUDINARY_DEFAULT_PRESET;
  const statusEl = $('apUploadStatus');
  const uploadBtn = $('apUploadBtn');

  $('apCloudPreset').value = preset;
  localStorage.setItem(CLOUDINARY_PRESET_STORAGE_KEY, preset);

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', preset);

  uploadBtn.disabled = true;
  statusEl.textContent = 'Đang tải ảnh lên Cloudinary...';

  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: formData,
    });
    const data = await res.json();
    if (!res.ok || !data.secure_url) {
      throw new Error(data.error?.message || 'Tải ảnh thất bại. Kiểm tra lại tên Upload Preset (phải là Unsigned).');
    }
    $('apImageUrl').value = data.secure_url;
    updateAdminImagePreview(data.secure_url);
    statusEl.textContent = 'Đã tải ảnh lên thành công';
    showToast('Đã tải ảnh lên Cloudinary!');
  } catch (err) {
    statusEl.textContent = '';
    showToast(err.message, true);
  } finally {
    uploadBtn.disabled = false;
    $('apImageFile').value = '';
  }
}

// ---------- ADMIN DASHBOARD & WORKSPACE ----------
function getAllowedAdminTabs() {
  const tabs = [];
  if (hasPerm('stats.view')) tabs.push('overview');
  if (hasPerm('orders.view')) tabs.push('orders');
  if (hasPerm('products.view')) tabs.push('products');
  if (hasPerm('shipper.work')) tabs.push('shipper');
  if (hasPerm('shifts.view')) tabs.push('shifts');
  if (hasPerm('users.view')) tabs.push('users');
  if (hasPerm('shipping.view')) tabs.push('shipping');
  return tabs;
}

function applyAdminRoleVisibility() {
  const allowed = getAllowedAdminTabs();
  document.querySelectorAll('.admin-nav-item[data-admin-tab]').forEach((item) => {
    item.classList.toggle('hidden', !allowed.includes(item.dataset.adminTab));
  });
  if ($('adminSysNavGroup')) {
    $('adminSysNavGroup').classList.toggle('hidden', !hasPerm('users.view') && !hasPerm('shipping.view'));
  }
  if ($('simulateOrderOverviewBtn')) {
    $('simulateOrderOverviewBtn').classList.toggle('hidden', !hasPerm('orders.simulate'));
  }
  if ($('simulateOrderBtn')) {
    $('simulateOrderBtn').classList.toggle('hidden', !hasPerm('orders.simulate'));
  }
  if ($('adminAddProductBtn')) {
    $('adminAddProductBtn').classList.toggle('hidden', !hasPerm('products.manage'));
  }
  if ($('adminAddUserBtn')) {
    $('adminAddUserBtn').classList.toggle('hidden', !hasPerm('users.create'));
  }
  if ($('shiftCreateCard')) {
    $('shiftCreateCard').classList.toggle('hidden', !hasPerm('shifts.manage'));
  }
  const canManageShifts = hasPerm('shifts.manage');
  if ($('shiftsNavLabel')) {
    $('shiftsNavLabel').textContent = canManageShifts ? 'Phân ca nhân viên' : 'Lịch làm việc';
  }
  if ($('shiftsTabTitle')) {
    $('shiftsTabTitle').textContent = canManageShifts ? 'Phân ca làm việc nhân viên' : 'Lịch làm việc của tôi';
  }
  if ($('staffScheduleView')) {
    $('staffScheduleView').classList.toggle('hidden', canManageShifts);
  }
  if ($('managerShiftsView')) {
    $('managerShiftsView').classList.toggle('hidden', !canManageShifts);
  }
  if ($('overviewWorkspaceEyebrow') && state.user) {
    const rawRole = state.user.primary_role || ((state.user.roles_list && state.user.roles_list[0]) || '');
    const roleLabel = ROLE_LABELS[rawRole] || 'VẬN HÀNH SIÊU THỊ';
    $('overviewWorkspaceEyebrow').textContent = roleLabel.toUpperCase();
  }
  const shipSubmitBtn = document.querySelector('#shippingConfigForm button[type="submit"]');
  if (shipSubmitBtn) {
    shipSubmitBtn.classList.toggle('hidden', !hasPerm('shipping.manage'));
  }
  if (!allowed.includes(state.adminTab)) {
    const fallback = allowed[0] || 'overview';
    switchAdminTab(fallback);
  }
}

async function loadAdminDashboard() {
  const tasks = [];
  if (hasPerm('stats.view')) tasks.push(loadAdminStats());
  if (hasPerm('products.view')) tasks.push(loadAdminProducts());
  if (hasPerm('orders.view')) tasks.push(loadAdminOrders());
  if (hasPerm('users.view')) tasks.push(loadAdminUsers());
  if (hasPerm('shipping.view')) tasks.push(loadShippingConfig());
  if (hasPerm('shipper.work')) tasks.push(loadShipperOrders());
  if (hasPerm('shifts.view')) tasks.push(loadAdminShifts());
  await Promise.all(tasks);
  if (hasPerm('products.view') && hasPerm('shipping.view')) {
    populateQuoteProductSelect();
  }
}

async function loadAdminStats() {
  try {
    const { stats } = await apiFetch('/api/admin/stats');
    state.adminStats = stats;

    // Sidebar pending check badge
    const badge = $('sidebarPendingBadge');
    if (badge) {
      badge.textContent = stats.pending_check || 0;
      badge.classList.toggle('hidden', !stats.pending_check);
    }

    $('adminStatsGrid').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Đơn chờ siêu thị kiểm tra</div>
        <div class="kpi-value">${stats.pending_check || 0}</div>
        <div class="kpi-sub">Đơn từ NutriChef chờ check tồn &amp; giá</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Đang tìm shipper / Giao hàng</div>
        <div class="kpi-value">${(stats.finding_shipper || 0) + (stats.in_delivery || 0)}</div>
        <div class="kpi-sub">${stats.finding_shipper || 0} tìm shipper • ${stats.in_delivery || 0} đang giao</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Tổng doanh thu (đơn hợp lệ)</div>
        <div class="kpi-value">${formatVND(stats.revenue)}</div>
        <div class="kpi-sub">${stats.total_orders} tổng đơn (${stats.completed_orders || 0} hoàn thành)</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Kho hàng đang bán</div>
        <div class="kpi-value">${stats.active_products} / ${stats.total_products}</div>
        <div class="kpi-sub">${stats.low_stock} mặt hàng tồn kho ≤ 10</div>
      </div>
    `;
  } catch (err) {
    showToast(err.message, true);
  }
}

async function loadAdminProducts() {
  const data = await apiFetch('/api/admin/products');
  state.adminProducts = data.products || [];
  renderAdminProductsTable();
}

function renderAdminProductsTable() {
  const q = ($('adminProductSearch').value || '').trim().toLowerCase();
  const typeFilter = $('adminProductTypeFilter').value;

  const filtered = state.adminProducts.filter((p) => {
    if (typeFilter && p.type !== typeFilter) return false;
    const sku = (p.sku || `SV-${String(p.product_id).padStart(4, '0')}`).toLowerCase();
    if (q && !p.name.toLowerCase().includes(q) && !sku.includes(q) && !(p.keywords || '').toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  $('adminProductsTbody').innerHTML = filtered
    .map((p) => {
      const hasPhoto = Boolean(getSafeImageUrl(p.image_url));
      const sku = p.sku || `SV-${String(p.product_id).padStart(4, '0')}`;
      return `
        <tr>
          <td><span class="sku-code">${escapeHtml(sku)}</span></td>
          <td>
            <div class="admin-prod-cell">
              <div>
                <strong>${escapeHtml(p.name)}</strong>
                <div style="display:flex; gap:6px; margin-top:3px; flex-wrap:wrap;">
                  ${p.is_common ? '<span class="role-tag">Phổ biến</span>' : ''}
                  ${hasPhoto ? '<span class="role-tag photo">Có ảnh</span>' : ''}
                </div>
              </div>
            </div>
          </td>
          <td>${escapeHtml(CATEGORY_LABELS[p.type] || p.type)}</td>
          <td>${escapeHtml(p.unit)}</td>
          <td><strong>${formatVND(p.price)}</strong></td>
          <td>${p.stock}</td>
          <td><span class="status-pill status-${escapeHtml(p.status)}">${p.status}</span></td>
          <td>
            ${
              hasPerm('products.manage')
                ? `<div style="display:flex; gap:6px;">
                    <button class="btn btn-outline btn-xs" data-edit-prod="${p.product_id}">Sửa</button>
                    <button class="btn btn-danger btn-xs" data-del-prod="${p.product_id}">Ẩn/Xóa</button>
                  </div>`
                : '<span class="muted">Chỉ xem</span>'
            }
          </td>
        </tr>
      `;
    })
    .join('');

  $('adminProductsTbody').querySelectorAll('[data-edit-prod]').forEach((btn) => {
    btn.onclick = () => openAdminProductModal(Number(btn.dataset.editProd));
  });
  $('adminProductsTbody').querySelectorAll('[data-del-prod]').forEach((btn) => {
    btn.onclick = () => deleteOrHideProduct(Number(btn.dataset.delProd));
  });
}

function openAdminProductModal(productId = null) {
  $('apError').classList.add('hidden');
  $('apUploadStatus').textContent = '';
  $('apCloudPreset').value = localStorage.getItem(CLOUDINARY_PRESET_STORAGE_KEY) || CLOUDINARY_DEFAULT_PRESET;

  if (!productId) {
    $('adminProductModalTitle').textContent = 'Thêm sản phẩm mới';
    $('apId').value = '';
    $('apSku').value = '';
    $('apImageUrl').value = '';
    $('apName').value = '';
    $('apType').value = 'VEGETABLE';
    $('apPrice').value = 25000;
    $('apOrigPrice').value = '';
    $('apUnit').value = '500g';
    $('apStock').value = 50;
    $('apStatus').value = 'ACTIVE';
    $('apKeywords').value = '';
    $('apDescription').value = '';
    $('apIsCommon').checked = true;
    updateAdminImagePreview('');
  } else {
    const p = state.adminProducts.find((x) => x.product_id === productId);
    if (!p) return;
    $('adminProductModalTitle').textContent = `Cập nhật sản phẩm #${p.product_id}`;
    $('apId').value = p.product_id;
    $('apSku').value = p.sku || `SV-${String(p.product_id).padStart(4, '0')}`;
    $('apImageUrl').value = p.image_url || '';
    $('apName').value = p.name;
    $('apType').value = p.type;
    $('apPrice').value = p.price;
    $('apOrigPrice').value = p.original_price || '';
    $('apUnit').value = p.unit;
    $('apStock').value = p.stock;
    $('apStatus').value = p.status;
    $('apKeywords').value = p.keywords || '';
    $('apDescription').value = p.description || '';
    $('apIsCommon').checked = Boolean(p.is_common);
    updateAdminImagePreview(p.image_url || '');
  }
  $('adminProductModal').classList.remove('hidden');
}

async function saveAdminProduct(e) {
  e.preventDefault();
  const errEl = $('apError');
  errEl.classList.add('hidden');

  const id = $('apId').value;
  const payload = {
    sku: $('apSku').value.trim().toUpperCase(),
    name: $('apName').value.trim(),
    type: $('apType').value,
    price: Number($('apPrice').value),
    original_price: $('apOrigPrice').value ? Number($('apOrigPrice').value) : null,
    unit: $('apUnit').value.trim(),
    stock: Number($('apStock').value),
    status: $('apStatus').value,
    keywords: $('apKeywords').value.trim(),
    description: $('apDescription').value.trim(),
    image_url: $('apImageUrl').value.trim(),
    is_common: $('apIsCommon').checked,
  };

  try {
    if (id) {
      await apiFetch(`/api/admin/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      showToast('Đã cập nhật sản phẩm.');
    } else {
      await apiFetch('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      showToast('Đã thêm sản phẩm mới.');
    }
    $('adminProductModal').classList.add('hidden');
    await Promise.all([loadAdminProducts(), loadAdminStats(), loadProducts()]);
    populateQuoteProductSelect();
  } catch (err) {
    errEl.textContent = err.message;
    errEl.classList.remove('hidden');
  }
}

async function deleteOrHideProduct(productId) {
  try {
    const res = await apiFetch(`/api/admin/products/${productId}`, { method: 'DELETE' });
    showToast(res.mode === 'hidden' ? 'Sản phẩm đã có đơn hàng nên được chuyển sang HIDDEN.' : 'Đã xóa sản phẩm.');
    await Promise.all([loadAdminProducts(), loadAdminStats(), loadProducts()]);
  } catch (err) {
    showToast(err.message, true);
  }
}

// ---------- ADMIN ORDERS WORKFLOW (Compact Table) ----------
async function loadAdminOrders() {
  const data = await apiFetch('/api/admin/orders');
  state.adminOrders = data.orders || [];
  renderAdminOrdersList();
  renderOverviewPendingOrders();
}

function syncOrderFilterPills() {
  if ($('adminOrderStatusSelect')) {
    $('adminOrderStatusSelect').value = state.adminOrderFilter || '';
  }
}

function getOrderPrimaryActionHtml(o) {
  if (o.status === 'PENDING_CHECK' || o.status === 'PENDING') {
    if (hasPerm('orders.check') || hasPerm('orders.confirm')) {
      return `<button class="btn btn-primary btn-xs" data-open-order="${o.order_id}">Kiểm tra &amp; Xác nhận</button>`;
    }
    return `<button class="btn btn-outline btn-xs" data-open-order="${o.order_id}">Xem chi tiết</button>`;
  }
  if (o.status === 'STORE_CONFIRMED' || o.status === 'CONFIRMED') {
    if (hasPerm('orders.dispatch')) {
      return `<button class="btn btn-accent btn-xs" data-open-order="${o.order_id}">Chuyển vận chuyển</button>`;
    }
    return `<button class="btn btn-outline btn-xs" data-open-order="${o.order_id}">Xem chi tiết</button>`;
  }
  if (o.status === 'DISPATCHED_TO_CARRIER' || o.status === 'FINDING_SHIPPER') {
    if (hasPerm('orders.assign_shipper')) {
      return `<button class="btn btn-primary btn-xs" data-open-order="${o.order_id}">Gán shipper</button>`;
    }
    return `<button class="btn btn-outline btn-xs" data-open-order="${o.order_id}">Xem chi tiết</button>`;
  }
  if (o.status === 'SHIPPER_ASSIGNED') {
    if (hasPerm('orders.status')) {
      return `<button class="btn btn-primary btn-xs" data-quick-status="${o.order_id}" data-next-status="SHIPPING">Bắt đầu giao</button>`;
    }
    return `<button class="btn btn-outline btn-xs" data-open-order="${o.order_id}">Xem chi tiết</button>`;
  }
  if (o.status === 'SHIPPING') {
    if (hasPerm('orders.status')) {
      return `<button class="btn btn-primary btn-xs" data-quick-status="${o.order_id}" data-next-status="COMPLETED">Hoàn thành</button>`;
    }
    return `<button class="btn btn-outline btn-xs" data-open-order="${o.order_id}">Xem chi tiết</button>`;
  }
  return `<button class="btn btn-outline btn-xs" data-open-order="${o.order_id}">Xem chi tiết</button>`;
}

function bindOrderTableActions(container) {
  container.querySelectorAll('[data-open-order]').forEach((btn) => {
    btn.onclick = () => openAdminOrderModal(Number(btn.dataset.openOrder));
  });
  container.querySelectorAll('[data-admin-invoice]').forEach((btn) => {
    btn.onclick = () => openInvoiceModal(Number(btn.dataset.adminInvoice), true);
  });
  container.querySelectorAll('[data-quick-status]').forEach((btn) => {
    btn.onclick = async () => {
      const oid = Number(btn.dataset.quickStatus);
      const nextStatus = btn.dataset.nextStatus;
      try {
        await apiFetch(`/api/admin/orders/${oid}/status`, {
          method: 'PUT',
          body: JSON.stringify({ status: nextStatus }),
        });
        showToast(`Đơn #${oid} đã chuyển sang: ${ORDER_STATUS_LABELS[nextStatus] || nextStatus}.`);
        await Promise.all([loadAdminOrders(), loadAdminStats(), loadAdminProducts(), loadProducts()]);
      } catch (err) {
        showToast(err.message, true);
      }
    };
  });
}

function renderOverviewPendingOrders() {
  const tbody = $('overviewPendingOrdersTbody');
  if (!tbody) return;
  const q = ($('overviewPendingSearch')?.value || '').trim().toLowerCase();
  const activeAll = state.adminOrders.filter((o) => !['COMPLETED', 'CANCELLED'].includes(o.status));
  const active = activeAll
    .filter((o) => {
      if (!q) return true;
      const itemNames = (o.items || []).map((it) => it.product_name || '').join(' ');
      const hay = [
        `#${o.order_id}`,
        String(o.order_id || ''),
        o.external_order_code || '',
        o.source || '',
        o.recipient_name || '',
        o.phone || '',
        itemNames,
      ].join(' ').toLowerCase();
      return hay.includes(q);
    })
    .slice(0, 6);
  if (active.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="muted" style="text-align:center; padding:24px;">${q ? 'Không tìm thấy đơn hàng phù hợp.' : 'Hiện không có đơn hàng nào đang chờ xử lý.'}</td></tr>`;
    return;
  }
  tbody.innerHTML = active
    .map((o) => {
      const itemsCount = (o.items || []).length;
      const firstItem = (o.items || [])[0]?.product_name || '';
      const statusLabel = ORDER_STATUS_LABELS[o.status] || o.status;
      const primaryActionHtml = getOrderPrimaryActionHtml(o);
      const showDetailBtn = !primaryActionHtml.includes('>Xem chi tiết<');
      return `
        <tr>
          <td>
            <div class="order-cell-main">#${o.order_id}</div>
            <div class="order-cell-sub">${escapeHtml(o.external_order_code || o.source || 'TRỰC TIẾP')}</div>
          </td>
          <td>
            <div class="order-cell-main">${escapeHtml(o.recipient_name)}</div>
            <div class="order-cell-sub">${escapeHtml(o.phone)}</div>
          </td>
          <td>
            <div class="order-cell-main">${itemsCount} mặt hàng</div>
            <div class="order-cell-sub">${escapeHtml(firstItem)}${itemsCount > 1 ? ` +${itemsCount - 1} món` : ''}</div>
          </td>
          <td>
            <div class="order-cell-main">${formatVND(o.total_amount)}</div>
            <div class="order-cell-sub">Ship: ${formatVND(o.actual_shipping_fee ?? o.estimated_shipping_fee ?? 0)}</div>
          </td>
          <td><span class="status-pill status-${escapeHtml(o.status)}">${escapeHtml(statusLabel)}</span></td>
          <td>
            <div class="table-actions-cell">
              ${primaryActionHtml}
              ${showDetailBtn ? `<button class="btn btn-light btn-xs" data-open-order="${o.order_id}">Chi tiết</button>` : ''}
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
  bindOrderTableActions(tbody);
}

function renderAdminOrdersList() {
  const tbody = $('adminOrdersList');
  const f = state.adminOrderFilter;
  const q = (state.adminOrderSearch || '').trim().toLowerCase();
  const filtered = state.adminOrders.filter((o) => {
    let statusMatch = true;
    if (f === 'PENDING_CHECK') statusMatch = o.status === 'PENDING_CHECK' || o.status === 'PENDING';
    else if (f === 'STORE_CONFIRMED') statusMatch = o.status === 'STORE_CONFIRMED' || o.status === 'CONFIRMED';
    else if (f === 'DISPATCH_GROUP') statusMatch = o.status === 'DISPATCHED_TO_CARRIER' || o.status === 'FINDING_SHIPPER';
    else if (f) statusMatch = o.status === f;
    if (!statusMatch) return false;
    if (!q) return true;
    const itemNames = (o.items || []).map((it) => it.product_name || '').join(' ');
    const haystack = [
      `#${o.order_id}`,
      String(o.order_id || ''),
      o.external_order_code || o.external_order_ref || '',
      o.source || '',
      o.recipient_name || '',
      o.customer_name || '',
      o.phone || o.recipient_phone || '',
      o.tracking_code || '',
      o.carrier_name || '',
      itemNames,
    ].join(' ').toLowerCase();
    return haystack.includes(q);
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center; padding:32px;" class="muted">
          Không có đơn hàng nào ở bước này. Nhấn "Mô phỏng đơn từ NutriChef" để test luồng 7 bước.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered
    .map((o) => {
      const items = o.items || [];
      const firstNames = items.slice(0, 2).map((it) => `${it.product_name} ×${it.quantity}`).join(', ');
      const extraCount = items.length > 2 ? ` +${items.length - 2} món` : '';
      const statusLabel = ORDER_STATUS_LABELS[o.status] || o.status;
      const shipFeeText = o.actual_shipping_fee != null
        ? `Ship thực: ${formatVND(o.actual_shipping_fee)}`
        : `Ship dự kiến: ${formatVND(o.estimated_shipping_fee ?? 0)}`;
      const carrierLine = o.shipper
        ? `<div class="order-cell-main">${escapeHtml(o.shipper.name)}</div><div class="order-cell-sub">${escapeHtml(o.carrier_name || '')}${o.tracking_code ? ` • ${escapeHtml(o.tracking_code)}` : ''} • ${escapeHtml(o.shipper.phone)}</div>`
        : o.carrier_name || o.tracking_code
          ? `<div class="order-cell-main">${escapeHtml(o.carrier_name || o.carrier_code || 'Đối tác')}</div><div class="order-cell-sub">${o.tracking_code ? `Mã vận đơn: ${escapeHtml(o.tracking_code)}` : 'Đang tìm shipper...'}</div>`
          : `<span class="muted">Chưa chuyển VC</span>`;

      const canCancel = !['COMPLETED', 'CANCELLED'].includes(o.status);
      const primaryActionHtml = getOrderPrimaryActionHtml(o);
      const showExtraDetail = !primaryActionHtml.includes('>Xem chi tiết<') && !['PENDING_CHECK', 'PENDING', 'STORE_CONFIRMED', 'CONFIRMED', 'DISPATCHED_TO_CARRIER', 'FINDING_SHIPPER', 'COMPLETED', 'CANCELLED'].includes(o.status);

      return `
        <tr>
          <td>
            <div class="order-cell-main">#${o.order_id} <span class="role-tag source">${escapeHtml(o.source || 'TRỰC TIẾP')}</span></div>
            <div class="order-cell-sub">${escapeHtml(o.external_order_code || '')} • ${escapeHtml(o.created_at)}</div>
          </td>
          <td>
            <div class="order-cell-main">${escapeHtml(o.recipient_name)}</div>
            <div class="order-cell-sub">${escapeHtml(o.phone)}${o.distance_km ? ` • ${o.distance_km} km` : ''}</div>
          </td>
          <td>
            <div class="order-cell-main">${items.length} mặt hàng</div>
            <div class="order-cell-sub">${escapeHtml(firstNames + extraCount)}</div>
          </td>
          <td>
            <div class="order-cell-main">${formatVND(o.total_amount)}</div>
            <div class="order-cell-sub">${shipFeeText}${o.promo_code ? ` • ${escapeHtml(o.promo_code)}` : ''}</div>
          </td>
          <td>${carrierLine}</td>
          <td>
            <span class="status-pill status-${escapeHtml(o.status)}">${escapeHtml(statusLabel)}</span>
          </td>
          <td>
            <div class="table-actions-cell">
              ${primaryActionHtml}
              <button class="btn btn-outline btn-xs" data-admin-invoice="${o.order_id}">Hóa đơn</button>
              ${showExtraDetail ? `<button class="btn btn-light btn-xs" data-open-order="${o.order_id}">Chi tiết</button>` : ''}
              ${canCancel ? `<button class="btn btn-danger btn-xs" data-quick-status="${o.order_id}" data-next-status="CANCELLED">Hủy</button>` : ''}
            </div>
          </td>
        </tr>
      `;
    })
    .join('');

  bindOrderTableActions(tbody);
}

async function simulateNutriChefOrder() {
  try {
    const data = await apiFetch('/api/admin/orders/simulate-nutrichef', { method: 'POST', body: JSON.stringify({}) });
    showToast(`Đã nhận đơn mới #${data.order.order_id} (${data.order.external_order_code}) từ NutriChef!`);
    await Promise.all([loadAdminOrders(), loadAdminStats()]);
    state.adminOrderFilter = 'PENDING_CHECK';
    syncOrderFilterPills();
    switchAdminTab('orders');
    renderAdminOrdersList();
  } catch (err) {
    showToast(err.message, true);
  }
}

function openAdminOrderModal(orderId) {
  const order = state.adminOrders.find((o) => o.order_id === orderId);
  if (!order) return;
  state.activeAdminOrderId = orderId;

  const isPendingCheck = order.status === 'PENDING_CHECK' || order.status === 'PENDING';
  const isConfirmed = order.status === 'STORE_CONFIRMED' || order.status === 'CONFIRMED';
  const isFinding = order.status === 'DISPATCHED_TO_CARRIER' || order.status === 'FINDING_SHIPPER';
  const isAssigned = order.status === 'SHIPPER_ASSIGNED';
  const isShipping = order.status === 'SHIPPING';

  const stockByPid = new Map(state.adminProducts.map((p) => [p.product_id, p.stock]));
  const carriers = (state.shippingConfig && state.shippingConfig.carriers) || [
    { code: 'AHAMOVE', name: 'Ahamove Siêu Tốc', base_fee: 16000, per_km_fee: 4500 },
    { code: 'GRABEXPRESS', name: 'GrabExpress 2H', base_fee: 18000, per_km_fee: 5000 },
    { code: 'LALAMOVE', name: 'Lalamove Giao Lạnh', base_fee: 20000, per_km_fee: 5500 },
    { code: 'INTERNAL', name: 'Đội giao Siêu Thị Việt', base_fee: 12000, per_km_fee: 3500 },
  ];

  const itemRowsHtml = (order.items || [])
    .map((it) => {
      const sku = it.sku || `SV-${String(it.product_id).padStart(4, '0')}`;
      const liveStock = stockByPid.has(it.product_id) ? stockByPid.get(it.product_id) : '—';
      const reqQty = it.requested_qty ?? it.quantity;
      return `
        <tr data-check-pid="${it.product_id}">
          <td><span class="sku-code">${escapeHtml(sku)}</span></td>
          <td><strong>${escapeHtml(it.product_name)}</strong><div class="muted">${escapeHtml(it.unit)}</div></td>
          <td>${liveStock}</td>
          <td>${reqQty}</td>
          <td>
            ${
              isPendingCheck
                ? `<input type="number" class="chk-qty-input" value="${it.quantity}" min="0" />`
                : `<strong>${it.quantity}</strong>`
            }
          </td>
          <td>
            ${
              isPendingCheck
                ? `<input type="number" class="chk-price-input" value="${it.unit_price}" min="0" step="500" style="width:105px;" />`
                : formatVND(it.unit_price)
            }
          </td>
          <td>
            <input type="checkbox" class="chk-item-box" ${it.checked || !isPendingCheck ? 'checked' : ''} ${!isPendingCheck ? 'disabled' : ''} />
          </td>
        </tr>
      `;
    })
    .join('');

  const timelineHtml = (order.timeline || [])
    .map(
      (ev) => `
        <div class="timeline-row">
          <span class="timeline-dot"></span>
          <div>
            <strong>${escapeHtml(ev.label)}</strong>
            <div class="muted">${escapeHtml(ev.at)}${ev.note ? ` — ${escapeHtml(ev.note)}` : ''}</div>
          </div>
        </div>
      `
    )
    .join('');

  const defaultDist = order.distance_km || 3.5;
  const selectedCarrier = order.carrier_code || carriers[0].code;
  const estCarrierFee = (() => {
    const c = carriers.find((x) => x.code === selectedCarrier) || carriers[0];
    const raw = c.base_fee + Math.max(0, defaultDist - 2) * c.per_km_fee;
    return Math.round(raw / 1000) * 1000;
  })();

  $('adminOrderModalBody').innerHTML = `
    <div style="margin-bottom: 14px;">
      <div class="order-title-line">
        <h3 class="modal-title" style="margin:0;">Xử lý đơn hàng #${order.order_id}</h3>
        <span class="role-tag source">${escapeHtml(order.source || 'TRỰC TIẾP')}${order.external_order_code ? ` • ${escapeHtml(order.external_order_code)}` : ''}</span>
        <span class="status-pill status-${escapeHtml(order.status)}">${escapeHtml(ORDER_STATUS_LABELS[order.status] || order.status)}</span>
      </div>
      <div class="muted" style="margin-top:4px;">
        Người nhận: <strong>${escapeHtml(order.recipient_name)}</strong> (${escapeHtml(order.phone)}) — ${escapeHtml(order.shipping_address)}
      </div>
    </div>

    ${renderOrderStepper(order.status)}

    <!-- STEP 1 & 2: SIÊU THỊ KIỂM TRA & XÁC NHẬN ĐƠN -->
    <div class="order-modal-section">
      <h4>Siêu thị kiểm tra mã SP, số lượng, giá, mã ưu đãi &amp; Xác nhận đơn</h4>
      <div style="overflow-x:auto;">
        <table class="check-table" id="orderCheckTable">
          <thead>
            <tr>
              <th>Mã SKU</th>
              <th>Sản phẩm</th>
              <th>Tồn kho</th>
              <th>SL Đặt</th>
              <th>SL Thực tế</th>
              <th>Đơn giá (₫)</th>
              <th>Đã check</th>
            </tr>
          </thead>
          <tbody>${itemRowsHtml}</tbody>
        </table>
      </div>

      <div class="form-row" style="margin-bottom:12px;">
        <div class="form-group">
          <label for="ordPromoInput">Mã giảm giá áp dụng</label>
          <input type="text" id="ordPromoInput" value="${escapeHtml(order.promo_code || '')}" placeholder="vd: NUTRI10, FREESHIP" ${!isPendingCheck ? 'disabled' : ''} />
        </div>
        <div class="form-group">
          <label for="ordStoreNoteInput">Ghi chú kiểm kho của Siêu Thị</label>
          <input type="text" id="ordStoreNoteInput" value="${escapeHtml(order.store_note || '')}" placeholder="Đã cân đủ, đóng gói giữ lạnh..." ${!isPendingCheck ? 'disabled' : ''} />
        </div>
      </div>

      <div class="order-pricing-grid" style="margin-bottom:12px;">
        <div class="pricing-box"><span>Giá dự kiến ban đầu</span><strong>${formatVND(order.estimated_total ?? order.total_amount)}</strong></div>
        <div class="pricing-box"><span>Tiền hàng chốt</span><strong>${formatVND(order.confirmed_subtotal ?? order.total_amount)}</strong></div>
        <div class="pricing-box"><span>Phí ship hiện tại</span><strong>${formatVND(order.actual_shipping_fee ?? order.estimated_shipping_fee ?? 0)}</strong></div>
        <div class="pricing-box"><span>Tổng thanh toán</span><strong>${formatVND(order.total_amount)}</strong></div>
      </div>

      ${
        isPendingCheck
          ? `
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <button type="button" class="btn btn-outline" id="btnSaveOrderCheck">Lưu thông tin kiểm tra</button>
              <button type="button" class="btn btn-primary" id="btnConfirmOrder">Xác nhận đơn &amp; Trừ tồn kho</button>
            </div>
          `
          : `<div class="muted">Đơn đã qua bước kiểm tra &amp; xác nhận tại siêu thị.</div>`
      }
    </div>

    <!-- STEP 3: CHUYỂN QUA BÊN VẬN CHUYỂN (TÍNH PHÍ SHIP THỰC) -->
    ${
      isConfirmed
        ? hasPerm('orders.dispatch')
          ? `
          <div class="order-modal-section">
            <h4>Bước 3 — Chuyển qua bên vận chuyển &amp; Tính phí ship thực tế</h4>
            <div class="form-row" style="margin-bottom:12px;">
              <div class="form-group">
                <label for="dispCarrierSelect">Đơn vị vận chuyển</label>
                <select id="dispCarrierSelect">
                  ${carriers
                    .map(
                      (c) => `<option value="${escapeHtml(c.code)}" data-base="${c.base_fee}" data-km="${c.per_km_fee}" ${c.code === selectedCarrier ? 'selected' : ''}>${escapeHtml(c.name)} (${formatVND(c.base_fee)} + ${formatVND(c.per_km_fee)}/km)</option>`
                    )
                    .join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="dispDistanceInput">Khoảng cách giao thực tế (km)</label>
                <input type="number" id="dispDistanceInput" value="${defaultDist}" min="0.5" step="0.5" />
              </div>
            </div>
            <div class="form-row" style="margin-bottom:12px;">
              <div class="form-group">
                <label for="dispActualFeeInput">Phí ship thực tế bên vận chuyển báo (VNĐ)</label>
                <input type="number" id="dispActualFeeInput" value="${order.actual_shipping_fee ?? estCarrierFee}" min="0" step="1000" />
              </div>
              <div class="form-group" style="justify-content:flex-end;">
                <label class="checkbox-inline" style="margin-top:26px;">
                  <input type="checkbox" id="dispAutoFindChk" checked />
                  <span>Phát đơn tìm shipper ngay sau khi chuyển</span>
                </label>
              </div>
            </div>
            <button type="button" class="btn btn-accent" id="btnDispatchOrder">
              ${UI_ICONS.truck} Chuyển qua đơn vị vận chuyển &amp; Tìm shipper
            </button>
          </div>
        `
          : `
          <div class="order-modal-section">
            <h4>Chờ đối tác / Điều phối vận chuyển</h4>
            <p class="muted" style="margin:0;">Đơn đã kiểm hàng và sẵn sàng lấy hàng (<strong>STORE_CONFIRMED</strong>). Chờ đối tác (NutriChef / GHN) đồng bộ vận đơn hoặc Quản lý ca điều phối vận chuyển.</p>
          </div>
        `
        : ''
    }

    <!-- STEP 4: TÌM & GÁN SHIPPER NHẬN ĐƠN -->
    ${
      isFinding
        ? hasPerm('orders.assign_shipper')
          ? `
          <div class="order-modal-section">
            <h4>Bước 4 — Tìm shipper nhận đơn (${escapeHtml(order.carrier_name || 'Đối tác vận chuyển')})</h4>
            <p class="muted mb-12">Phí vận chuyển thực tế đã chốt: <strong>${formatVND(order.actual_shipping_fee ?? 0)}</strong>. Bạn có thể bấm mô phỏng tìm thấy tài xế hoặc nhập thông tin shipper nhận đơn.</p>
            <div style="margin-bottom:14px;">
              <button type="button" class="btn btn-primary" id="btnAutoAssignShipper">
                Mô phỏng tìm thấy Shipper nhận đơn ngay
              </button>
            </div>
            <div class="form-row" style="margin-bottom:10px;">
              <div class="form-group">
                <label for="shNameInput">Tên shipper</label>
                <input type="text" id="shNameInput" placeholder="Nguyễn Văn A" />
              </div>
              <div class="form-group">
                <label for="shPhoneInput">Số điện thoại</label>
                <input type="tel" id="shPhoneInput" placeholder="0909xxxxxx" />
              </div>
            </div>
            <div class="form-row" style="margin-bottom:12px;">
              <div class="form-group">
                <label for="shPlateInput">Biển số xe</label>
                <input type="text" id="shPlateInput" placeholder="59X2-123.45" />
              </div>
              <div class="form-group" style="justify-content:flex-end;">
                <button type="button" class="btn btn-outline" id="btnManualAssignShipper" style="margin-top:22px;">Gán shipper thủ công</button>
              </div>
            </div>
          </div>
        `
          : `
          <div class="order-modal-section">
            <h4>Đang tìm shipper (${escapeHtml(order.carrier_name || 'Đối tác vận chuyển')})</h4>
            <p class="muted" style="margin:0;">Phí vận chuyển đã chốt: <strong>${formatVND(order.actual_shipping_fee ?? 0)}</strong>. Đang chờ đối tác hoặc Quản lý ca cập nhật shipper.</p>
          </div>
        `
        : ''
    }

    <!-- STEP 5 & 6: GIAO HÀNG & HOÀN TẤT -->
    ${
      isAssigned || isShipping
        ? `
          <div class="order-modal-section">
            <h4>Bước 5 &amp; 6 — Bàn giao Shipper &amp; Hoàn tất giao hàng</h4>
            ${
              order.shipper
                ? `<p style="margin-bottom:12px;">Tài xế phụ trách: <strong>${escapeHtml(order.shipper.name)}</strong> (${escapeHtml(order.shipper.phone)}) — Biển số: ${escapeHtml(order.shipper.vehicle_plate)}</p>`
                : ''
            }
            ${
              hasPerm('orders.status')
                ? `
                  <div style="display:flex; gap:10px; flex-wrap:wrap;">
                    ${isAssigned ? `<button type="button" class="btn btn-primary" id="btnStartShipping">Shipper đã lấy hàng — Bắt đầu giao</button>` : ''}
                    ${isShipping ? `<button type="button" class="btn btn-primary" id="btnCompleteOrder">Xác nhận giao hàng hoàn tất</button>` : ''}
                  </div>
                `
                : `<p class="muted" style="margin:0;">Đang chờ đối tác vận chuyển / Quản lý ca cập nhật tiến độ giao hàng.</p>`
            }
          </div>
        `
        : ''
    }

    <!-- TIMELINE -->
    <div class="order-modal-section" style="margin-bottom:0;">
      <h4>Lịch sử tiến trình đơn hàng</h4>
      <div class="timeline-list">${timelineHtml || '<div class="muted">Chưa có lịch sử.</div>'}</div>
    </div>
  `;

  // Bind modal actions
  if (isPendingCheck) {
    const collectCheckPayload = () => {
      const rows = Array.from($('orderCheckTable').querySelectorAll('tbody tr'));
      const items = rows.map((tr) => ({
        product_id: Number(tr.dataset.checkPid),
        quantity: Number(tr.querySelector('.chk-qty-input')?.value || 0),
        unit_price: Number(tr.querySelector('.chk-price-input')?.value || 0),
        checked: Boolean(tr.querySelector('.chk-item-box')?.checked),
      }));
      return {
        items,
        promo_code: $('ordPromoInput').value.trim(),
        store_note: $('ordStoreNoteInput').value.trim(),
      };
    };

    $('btnSaveOrderCheck').onclick = async () => {
      try {
        await apiFetch(`/api/admin/orders/${orderId}/check`, {
          method: 'PUT',
          body: JSON.stringify(collectCheckPayload()),
        });
        showToast('Đã lưu thông tin kiểm tra đơn hàng.');
        await Promise.all([loadAdminOrders(), loadAdminStats()]);
        openAdminOrderModal(orderId);
      } catch (err) {
        showToast(err.message, true);
      }
    };

    $('btnConfirmOrder').onclick = async () => {
      try {
        // Lưu dữ liệu vừa check trước rồi mới xác nhận & trừ kho
        await apiFetch(`/api/admin/orders/${orderId}/check`, {
          method: 'PUT',
          body: JSON.stringify(collectCheckPayload()),
        });
        await apiFetch(`/api/admin/orders/${orderId}/confirm`, {
          method: 'POST',
          body: JSON.stringify({ store_note: $('ordStoreNoteInput').value.trim() }),
        });
        showToast(`Đã xác nhận đơn #${orderId} và trừ kho! Chuyển sang bước Vận chuyển.`);
        await Promise.all([loadAdminOrders(), loadAdminStats(), loadAdminProducts(), loadProducts()]);
        openAdminOrderModal(orderId);
      } catch (err) {
        showToast(err.message, true);
      }
    };
  }

  if (isConfirmed && hasPerm('orders.dispatch')) {
    const recalcCarrierFee = () => {
      const sel = $('dispCarrierSelect');
      const opt = sel.options[sel.selectedIndex];
      const base = Number(opt?.dataset.base || 16000);
      const perKm = Number(opt?.dataset.km || 4500);
      const dist = Math.max(0.5, Number($('dispDistanceInput').value) || 3.5);
      const fee = Math.round((base + Math.max(0, dist - 2) * perKm) / 1000) * 1000;
      $('dispActualFeeInput').value = fee;
    };
    $('dispCarrierSelect').onchange = recalcCarrierFee;
    $('dispDistanceInput').oninput = recalcCarrierFee;

    $('btnDispatchOrder').onclick = async () => {
      try {
        await apiFetch(`/api/admin/orders/${orderId}/dispatch`, {
          method: 'POST',
          body: JSON.stringify({
            carrier_code: $('dispCarrierSelect').value,
            distance_km: Number($('dispDistanceInput').value) || 3.5,
            actual_shipping_fee: Number($('dispActualFeeInput').value) || 0,
            start_finding_shipper: $('dispAutoFindChk').checked,
          }),
        });
        showToast(`Đã chuyển đơn #${orderId} sang đơn vị vận chuyển!`);
        await Promise.all([loadAdminOrders(), loadAdminStats()]);
        openAdminOrderModal(orderId);
      } catch (err) {
        showToast(err.message, true);
      }
    };
  }

  if (isFinding && hasPerm('orders.assign_shipper')) {
    $('btnAutoAssignShipper').onclick = async () => {
      try {
        const data = await apiFetch(`/api/admin/orders/${orderId}/assign-shipper`, {
          method: 'POST',
          body: JSON.stringify({ auto_assign: true }),
        });
        showToast(`Shipper ${data.order.shipper.name} đã nhận đơn #${orderId}!`);
        await Promise.all([loadAdminOrders(), loadAdminStats()]);
        openAdminOrderModal(orderId);
      } catch (err) {
        showToast(err.message, true);
      }
    };

    $('btnManualAssignShipper').onclick = async () => {
      try {
        await apiFetch(`/api/admin/orders/${orderId}/assign-shipper`, {
          method: 'POST',
          body: JSON.stringify({
            name: $('shNameInput').value.trim(),
            phone: $('shPhoneInput').value.trim(),
            vehicle_plate: $('shPlateInput').value.trim(),
          }),
        });
        showToast(`Đã gán shipper cho đơn #${orderId}!`);
        await Promise.all([loadAdminOrders(), loadAdminStats()]);
        openAdminOrderModal(orderId);
      } catch (err) {
        showToast(err.message, true);
      }
    };
  }

  if ($('btnStartShipping')) {
    $('btnStartShipping').onclick = async () => {
      try {
        await apiFetch(`/api/admin/orders/${orderId}/status`, {
          method: 'PUT',
          body: JSON.stringify({ status: 'SHIPPING' }),
        });
        showToast(`Đơn #${orderId} đang được giao đến khách.`);
        await Promise.all([loadAdminOrders(), loadAdminStats()]);
        openAdminOrderModal(orderId);
      } catch (err) {
        showToast(err.message, true);
      }
    };
  }

  if ($('btnCompleteOrder')) {
    $('btnCompleteOrder').onclick = async () => {
      try {
        await apiFetch(`/api/admin/orders/${orderId}/status`, {
          method: 'PUT',
          body: JSON.stringify({ status: 'COMPLETED' }),
        });
        showToast(`Đơn #${orderId} đã giao hoàn tất!`);
        await Promise.all([loadAdminOrders(), loadAdminStats()]);
        openAdminOrderModal(orderId);
      } catch (err) {
        showToast(err.message, true);
      }
    };
  }

  $('adminOrderModal').classList.remove('hidden');
}

// ---------- ADMIN USERS ----------
// ---------- USERS & SHIFTS MANAGEMENT ----------
function openAdminUserModal() {
  $('adminUserForm').reset();
  if ($('auBranch')) $('auBranch').value = 'Chi nhánh Quận 1';
  $('adminUserError').classList.add('hidden');
  $('adminUserModal').classList.remove('hidden');
}

async function submitAdminUser(e) {
  e.preventDefault();
  const errEl = $('adminUserError');
  errEl.classList.add('hidden');
  try {
    await apiFetch('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify({
        full_name: $('auFullName').value.trim(),
        email: $('auEmail').value.trim(),
        password: $('auPassword').value,
        role: $('auRole').value,
        branch_name: $('auBranch').value.trim(),
        phone: $('auPhone').value.trim(),
        address: $('auAddress').value.trim(),
      }),
    });
    $('adminUserModal').classList.add('hidden');
    showToast('Đã tạo tài khoản nhân sự mới!');
    await Promise.all([loadAdminUsers(), loadAdminStats(), loadAdminShifts()]);
  } catch (err) {
    errEl.textContent = err.message;
    errEl.classList.remove('hidden');
  }
}

async function loadAdminShifts() {
  const tbody = $('adminShiftsTbody');
  if (!tbody) return;
  try {
    const dateVal = $('shiftFilterDate')?.value || '';
    const qs = dateVal ? `?date=${encodeURIComponent(dateVal)}` : '';
    const { shifts, staff, can_manage } = await apiFetch(`/api/admin/shifts${qs}`);

    const staffSel = $('shiftStaffSelect');
    if (staffSel && Array.isArray(staff)) {
      staffSel.innerHTML = staff
        .map((s) => `<option value="${s.user_id}">${escapeHtml(s.full_name)} (${escapeHtml(ROLE_LABELS[s.primary_role] || s.primary_role)})</option>`)
        .join('');
    }
    if ($('shiftDateInput') && !$('shiftDateInput').value) {
      $('shiftDateInput').value = new Date().toISOString().slice(0, 10);
    }

    state.adminShifts = shifts || [];
    state.adminShiftsCanManage = !!can_manage;
    if ($('staffScheduleView')) {
      $('staffScheduleView').classList.toggle('hidden', state.adminShiftsCanManage);
    }
    if ($('managerShiftsView')) {
      $('managerShiftsView').classList.toggle('hidden', !state.adminShiftsCanManage);
    }
    if (state.adminShiftsCanManage) {
      renderAdminShiftsTable();
    } else {
      renderStaffScheduleView();
    }
  } catch (err) {
    if (tbody) tbody.innerHTML = `<tr><td colspan="8" class="form-error">${escapeHtml(err.message)}</td></tr>`;
    if ($('staffScheduleCards')) {
      $('staffScheduleCards').innerHTML = `<div class="form-error">${escapeHtml(err.message)}</div>`;
    }
  }
}

function renderStaffScheduleView() {
  const sumEl = $('staffScheduleSummary');
  const cardsEl = $('staffScheduleCards');
  if (!sumEl || !cardsEl) return;

  const shifts = state.adminShifts || [];
  const today = new Date().toISOString().slice(0, 10);
  const scheduledCount = shifts.filter((s) => s.status === 'SCHEDULED').length;
  const activeCount = shifts.filter((s) => s.status === 'CHECKED_IN').length;
  const doneCount = shifts.filter((s) => s.status === 'COMPLETED').length;
  const todayCount = shifts.filter((s) => s.work_date === today).length;

  sumEl.innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Ca hôm nay</div>
      <div class="kpi-value">${todayCount}</div>
      <div class="kpi-sub">${escapeHtml(today)}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Ca sắp tới</div>
      <div class="kpi-value">${scheduledCount}</div>
      <div class="kpi-sub">Chờ nhận ca</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Đang trực</div>
      <div class="kpi-value">${activeCount}</div>
      <div class="kpi-sub">Đã chấm công vào ca</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Đã hoàn thành</div>
      <div class="kpi-value">${doneCount}</div>
      <div class="kpi-sub">Tổng cộng ${shifts.length} ca</div>
    </div>
  `;

  const q = ($('staffScheduleSearch')?.value || '').trim().toLowerCase();
  const filtered = shifts.filter((sh) => {
    if (!q) return true;
    const hay = [
      `#${sh.shift_id}`,
      sh.work_date || '',
      sh.shift_label || '',
      sh.station || '',
      sh.note || '',
      sh.assigned_by || '',
    ].join(' ').toLowerCase();
    return hay.includes(q);
  });

  if (!filtered.length) {
    cardsEl.innerHTML = `<div class="admin-card muted" style="text-align:center; padding:24px;">${q ? 'Không tìm thấy ca làm việc phù hợp.' : 'Bạn chưa có lịch làm việc nào được phân công.'}</div>`;
    return;
  }

  const statusLabels = {
    SCHEDULED: 'Đã phân ca',
    CHECKED_IN: 'Đang trực',
    COMPLETED: 'Hoàn thành',
    ABSENT: 'Vắng mặt',
  };

  cardsEl.innerHTML = filtered
    .map((sh) => {
      const stLabel = statusLabels[sh.status] || sh.status;
      let actionHtml = '';
      if (sh.status === 'SCHEDULED') {
        actionHtml = `<button class="btn btn-primary btn-sm" data-shift-status="${sh.shift_id}" data-next="CHECKED_IN">Nhận ca</button>`;
      } else if (sh.status === 'CHECKED_IN') {
        actionHtml = `<button class="btn btn-accent btn-sm" data-shift-status="${sh.shift_id}" data-next="COMPLETED">Kết ca</button>`;
      }
      return `
        <div class="schedule-card">
          <div class="schedule-card-head">
            <div>
              <div class="schedule-card-date">${escapeHtml(sh.work_date)}</div>
              <div class="schedule-card-slot">${escapeHtml(sh.shift_label)}</div>
            </div>
            <span class="status-pill">${escapeHtml(stLabel)}</span>
          </div>
          <div class="schedule-card-meta">
            <div><strong>Vị trí:</strong> ${escapeHtml(sh.station || 'Chưa phân công')}</div>
            ${sh.note ? `<div><strong>Ghi chú:</strong> ${escapeHtml(sh.note)}</div>` : ''}
            <div><strong>Người phân:</strong> ${escapeHtml(sh.assigned_by || 'Quản lý')} • Mã #${sh.shift_id}</div>
          </div>
          ${actionHtml ? `<div class="schedule-card-actions">${actionHtml}</div>` : ''}
        </div>
      `;
    })
    .join('');

  cardsEl.querySelectorAll('[data-shift-status]').forEach((btn) => {
    btn.onclick = async () => {
      const sid = Number(btn.dataset.shiftStatus);
      const nextSt = btn.dataset.next;
      try {
        await apiFetch(`/api/admin/shifts/${sid}/status`, {
          method: 'PUT',
          body: JSON.stringify({ status: nextSt }),
        });
        showToast(`Đã cập nhật trạng thái ca #${sid}.`);
        loadAdminShifts();
      } catch (err) {
        showToast(err.message, true);
      }
    };
  });
}

function renderAdminShiftsTable() {
  const tbody = $('adminShiftsTbody');
  if (!tbody) return;
  const shifts = state.adminShifts || [];
  const can_manage = !!state.adminShiftsCanManage;
  const q = ($('adminShiftSearch')?.value || '').trim().toLowerCase();

  const filtered = shifts.filter((sh) => {
    if (!q) return true;
    const roleText = ROLE_LABELS[sh.staff_role] || sh.staff_role || '';
    const hay = [
      `#${sh.shift_id}`,
      String(sh.shift_id || ''),
      sh.work_date || '',
      sh.shift_label || '',
      sh.staff_name || '',
      roleText,
      sh.station || '',
      sh.note || '',
      sh.assigned_by || '',
    ].join(' ').toLowerCase();
    return hay.includes(q);
  });

  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="8" class="muted" style="text-align:center; padding:18px;">Chưa có lịch phân ca nào.</td></tr>';
    return;
  }

  const statusLabels = {
    SCHEDULED: 'Đã phân ca',
    CHECKED_IN: 'Đang trực',
    COMPLETED: 'Hoàn thành',
    ABSENT: 'Vắng mặt',
  };

  tbody.innerHTML = filtered
    .map((sh) => {
      const stLabel = statusLabels[sh.status] || sh.status;
      const actions = [];
      if (sh.status === 'SCHEDULED') {
        actions.push(`<button class="btn btn-primary btn-xs" data-shift-status="${sh.shift_id}" data-next="CHECKED_IN">Nhận ca</button>`);
      } else if (sh.status === 'CHECKED_IN') {
        actions.push(`<button class="btn btn-accent btn-xs" data-shift-status="${sh.shift_id}" data-next="COMPLETED">Kết ca</button>`);
      }
      if (can_manage && sh.status === 'SCHEDULED') {
        actions.push(`<button class="btn btn-light btn-xs" data-shift-status="${sh.shift_id}" data-next="ABSENT">Vắng</button>`);
      }
      if (can_manage) {
        actions.push(`<button class="btn btn-danger btn-xs" data-shift-del="${sh.shift_id}">Xóa</button>`);
      }
      return `
        <tr>
          <td><strong>#${sh.shift_id}</strong></td>
          <td>${escapeHtml(sh.work_date)}</td>
          <td>${escapeHtml(sh.shift_label)}</td>
          <td>
            <div><strong>${escapeHtml(sh.staff_name)}</strong></div>
            <div class="muted" style="font-size:0.78rem;">${escapeHtml(ROLE_LABELS[sh.staff_role] || sh.staff_role)}</div>
          </td>
          <td>
            <div>${escapeHtml(sh.station || '')}</div>
            ${sh.note ? `<div class="muted" style="font-size:0.78rem;">${escapeHtml(sh.note)}</div>` : ''}
          </td>
          <td><span class="status-pill">${escapeHtml(stLabel)}</span></td>
          <td>${escapeHtml(sh.assigned_by || '')}</td>
          <td><div class="table-actions-cell">${actions.join('')}</div></td>
        </tr>
      `;
    })
    .join('');

  tbody.querySelectorAll('[data-shift-status]').forEach((btn) => {
    btn.onclick = async () => {
      const sid = Number(btn.dataset.shiftStatus);
      const nextSt = btn.dataset.next;
      try {
        await apiFetch(`/api/admin/shifts/${sid}/status`, {
          method: 'PUT',
          body: JSON.stringify({ status: nextSt }),
        });
        showToast(`Đã cập nhật trạng thái ca #${sid}.`);
        loadAdminShifts();
      } catch (err) {
        showToast(err.message, true);
      }
    };
  });

  tbody.querySelectorAll('[data-shift-del]').forEach((btn) => {
    btn.onclick = async () => {
      const sid = Number(btn.dataset.shiftDel);
      try {
        await apiFetch(`/api/admin/shifts/${sid}`, { method: 'DELETE' });
        showToast(`Đã xóa ca #${sid}.`);
        loadAdminShifts();
      } catch (err) {
        showToast(err.message, true);
      }
    };
  });
}

async function submitShiftAssign(e) {
  e.preventDefault();
  try {
    await apiFetch('/api/admin/shifts', {
      method: 'POST',
      body: JSON.stringify({
        staff_user_id: Number($('shiftStaffSelect').value),
        work_date: $('shiftDateInput').value,
        shift_slot: $('shiftSlotSelect').value,
        station: $('shiftStationInput').value.trim(),
        note: $('shiftNoteInput').value.trim(),
      }),
    });
    showToast('Đã phân ca làm việc cho nhân viên!');
    $('shiftNoteInput').value = '';
    loadAdminShifts();
  } catch (err) {
    showToast(err.message, true);
  }
}

async function loadAdminUsers() {
  const data = await apiFetch('/api/admin/users');
  state.adminUsers = data.users || [];
  renderAdminUsersTable();
}

function renderAdminUsersTable() {
  const tbody = $('adminUsersTbody');
  if (!tbody) return;
  const canAssignRole = hasPerm('users.assign_role');
  const canToggleStatus = hasPerm('users.status');
  const q = ($('adminUserSearch')?.value || '').trim().toLowerCase();

  const filtered = (state.adminUsers || []).filter((u) => {
    if (!q) return true;
    const primaryRole = u.primary_role || ((u.roles_list && u.roles_list[0]) || 'USER');
    const normalizedPrimary = primaryRole === 'ADMIN' ? 'SUPERADMIN' : primaryRole;
    const roleLabel = ROLE_LABELS[normalizedPrimary] || u.roles || '';
    const hay = [
      `#${u.user_id}`,
      String(u.user_id || ''),
      u.full_name || '',
      u.email || '',
      u.branch_name || '',
      normalizedPrimary,
      roleLabel,
      u.status || '',
    ].join(' ').toLowerCase();
    return hay.includes(q);
  });

  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="muted" style="text-align:center; padding:18px;">Không tìm thấy tài khoản phù hợp.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered
    .map((u) => {
      const isSelf = state.user && u.user_id === state.user.user_id;
      const nextStatus = u.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
      const btnText = u.status === 'ACTIVE' ? 'Khóa' : 'Mở khóa';
      const primaryRole = u.primary_role || ((u.roles_list && u.roles_list[0]) || 'USER');
      const normalizedPrimary = primaryRole === 'ADMIN' ? 'SUPERADMIN' : primaryRole;
      const roleOptions = ASSIGNABLE_ROLES.map(
        (r) => `<option value="${r}" ${normalizedPrimary === r ? 'selected' : ''}>${escapeHtml(ROLE_LABELS[r] || r)}</option>`
      ).join('');

      const branchCell = canAssignRole && !isSelf
        ? `<input type="text" class="select-control" style="min-width:140px; padding:4px 8px;" data-branch-input="${u.user_id}" value="${escapeHtml(u.branch_name || '')}" placeholder="Chi nhánh..." />`
        : escapeHtml(u.branch_name || 'Chi nhánh Trung tâm');

      const roleCell = canAssignRole && !isSelf
        ? `<select class="select-control" style="padding:4px 8px;" data-role-select="${u.user_id}">${roleOptions}</select>`
        : `<span class="role-tag ${u.roles.includes('ADMIN') ? 'admin' : 'source'}">${escapeHtml(ROLE_LABELS[normalizedPrimary] || u.roles)}</span>`;

      const actionButtons = [];
      if (canAssignRole && !isSelf) {
        actionButtons.push(`<button class="btn btn-primary btn-xs" data-save-role="${u.user_id}">Lưu quyền</button>`);
      }
      if (canToggleStatus && u.status !== 'DELETED' && !isSelf) {
        actionButtons.push(`<button class="btn ${u.status === 'ACTIVE' ? 'btn-danger' : 'btn-outline'} btn-xs" data-toggle-user="${u.user_id}" data-next="${nextStatus}">${btnText}</button>`);
      }

      return `
        <tr>
          <td>#${u.user_id}</td>
          <td><strong>${escapeHtml(u.full_name)}</strong></td>
          <td>${escapeHtml(u.email)}</td>
          <td>${branchCell}</td>
          <td>${roleCell}</td>
          <td><span class="status-pill status-${escapeHtml(u.status)}">${escapeHtml(u.status)}</span></td>
          <td>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              ${actionButtons.length ? actionButtons.join('') : '<span class="muted">—</span>'}
            </div>
          </td>
        </tr>
      `;
    })
    .join('');

  $('adminUsersTbody').querySelectorAll('[data-save-role]').forEach((btn) => {
    btn.onclick = async () => {
      const uid = Number(btn.dataset.saveRole);
      const roleSelect = $('adminUsersTbody').querySelector(`[data-role-select="${uid}"]`);
      const branchInput = $('adminUsersTbody').querySelector(`[data-branch-input="${uid}"]`);
      const role = roleSelect ? roleSelect.value : 'USER';
      const branch_name = branchInput ? branchInput.value.trim() : '';
      try {
        await apiFetch(`/api/admin/users/${uid}/roles`, {
          method: 'PUT',
          body: JSON.stringify({ roles: [role], branch_name }),
        });
        showToast(`Đã cập nhật quyền (${ROLE_LABELS[role] || role}) cho tài khoản #${uid}.`);
        await loadAdminUsers();
      } catch (err) {
        showToast(err.message, true);
      }
    };
  });

  $('adminUsersTbody').querySelectorAll('[data-toggle-user]').forEach((btn) => {
    btn.onclick = async () => {
      const uid = Number(btn.dataset.toggleUser);
      const next = btn.dataset.next;
      try {
        await apiFetch(`/api/admin/users/${uid}/status`, {
          method: 'PUT',
          body: JSON.stringify({ status: next }),
        });
        showToast(`Đã chuyển tài khoản #${uid} sang ${next}.`);
        await loadAdminUsers();
      } catch (err) {
        showToast(err.message, true);
      }
    };
  });
}

// ---------- SHIPPER WORKSPACE ----------
async function loadShipperOrders() {
  if (!hasPerm('shipper.work')) return;
  try {
    const data = await apiFetch('/api/shipper/orders');
    state.shipperMyOrders = data.my_orders || [];
    state.shipperAvailableOrders = data.available_orders || [];
    renderShipperOrders();
  } catch (err) {
    showToast(err.message, true);
  }
}

function renderShipperOrders() {
  const myBox = $('shipperMyOrdersBox');
  const availBox = $('shipperAvailableOrdersBox');
  if (!myBox || !availBox) return;

  const q = ($('shipperOrderSearch')?.value || '').trim().toLowerCase();
  const matchOrder = (o) => {
    if (!q) return true;
    const orderCode = o.order_code || `SV-${o.order_id}`;
    const itemsText = (o.items || []).map((it) => it.product_name || '').join(' ');
    const hay = [
      `#${o.order_id}`,
      String(o.order_id || ''),
      orderCode,
      o.recipient_name || '',
      o.phone || '',
      o.shipping_address || '',
      itemsText,
    ].join(' ').toLowerCase();
    return hay.includes(q);
  };

  const myOrders = (state.shipperMyOrders || []).filter(matchOrder);
  const availOrders = (state.shipperAvailableOrders || []).filter(matchOrder);

  if (myOrders.length === 0) {
    myBox.innerHTML = `<div class="muted" style="padding:16px;">${q ? 'Không tìm thấy đơn hàng phù hợp.' : 'Bạn chưa có đơn hàng nào được phân công.'}</div>`;
  } else {
    myBox.innerHTML = myOrders
      .map((o) => {
        const orderCode = o.order_code || `SV-${o.order_id}`;
        const itemsHtml = (o.items || [])
          .map((it) => `<span>${escapeHtml(it.product_name)} ×${it.quantity}</span>`)
          .join(', ');
        const statusLabel = ORDER_STATUS_LABELS[o.status] || o.status;
        let actionsHtml = '';
        if (o.status === 'SHIPPER_ASSIGNED') {
          actionsHtml = `
            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">
              <input type="text" class="select-control" style="flex:1; min-width:140px;" data-scan-code="${o.order_id}" placeholder="Quét/nhập mã ${escapeHtml(orderCode)}" />
              <button class="btn btn-primary btn-sm" data-shipper-pickup="${o.order_id}">Đã lấy hàng (Xuất kho)</button>
            </div>
          `;
        } else if (o.status === 'SHIPPING') {
          actionsHtml = `
            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">
              <button class="btn btn-primary btn-sm" data-shipper-complete="${o.order_id}" data-cod="${o.total_amount}">Giao thành công (Thu ${formatVND(o.total_amount)})</button>
              <button class="btn btn-danger btn-sm" data-shipper-fail="${o.order_id}">Báo giao thất bại</button>
            </div>
          `;
        }
        return `
          <div class="admin-card" style="padding:16px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
              <strong>#${o.order_id} • ${escapeHtml(orderCode)}</strong>
              <span class="status-pill status-${escapeHtml(o.status)}">${escapeHtml(statusLabel)}</span>
            </div>
            <div><strong>Khách:</strong> ${escapeHtml(o.recipient_name)} — ${escapeHtml(o.phone)}</div>
            <div class="muted" style="margin:4px 0;"><strong>Địa chỉ:</strong> ${escapeHtml(o.shipping_address)}</div>
            <div class="muted" style="margin:4px 0;"><strong>Món:</strong> ${itemsHtml}</div>
            <div style="margin-top:6px;"><strong>Tổng thu (COD):</strong> ${formatVND(o.total_amount)} (Ship: ${formatVND(o.actual_shipping_fee ?? o.estimated_shipping_fee ?? 0)})</div>
            ${o.failure_reason ? `<div class="muted" style="color:#b91c1c; margin-top:4px;">Lý do thất bại: ${escapeHtml(o.failure_reason)}</div>` : ''}
            ${actionsHtml}
          </div>
        `;
      })
      .join('');
  }

  if (availOrders.length === 0) {
    availBox.innerHTML = `<div class="muted" style="padding:16px;">${q ? 'Không tìm thấy đơn hàng phù hợp.' : 'Hiện không có đơn nội bộ nào đang chờ shipper nhận.'}</div>`;
  } else {
    availBox.innerHTML = availOrders
      .map((o) => {
        const orderCode = o.order_code || `SV-${o.order_id}`;
        return `
          <div class="admin-card" style="padding:16px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
              <strong>#${o.order_id} • ${escapeHtml(orderCode)}</strong>
              <span class="status-pill status-FINDING_SHIPPER">Chờ nhận đơn</span>
            </div>
            <div><strong>Khách:</strong> ${escapeHtml(o.recipient_name)} — ${escapeHtml(o.phone)}</div>
            <div class="muted" style="margin:4px 0;"><strong>Địa chỉ:</strong> ${escapeHtml(o.shipping_address)}</div>
            <div style="margin:6px 0 10px;"><strong>Thu hộ:</strong> ${formatVND(o.total_amount)} • ${o.distance_km || 3.5} km</div>
            <button class="btn btn-primary btn-sm" data-shipper-claim="${o.order_id}">Nhận đơn giao này</button>
          </div>
        `;
      })
      .join('');
  }

  myBox.querySelectorAll('[data-shipper-pickup]').forEach((btn) => {
    btn.onclick = async () => {
      const oid = Number(btn.dataset.shipperPickup);
      const inp = myBox.querySelector(`[data-scan-code="${oid}"]`);
      const order_code = inp ? inp.value.trim() : '';
      try {
        await apiFetch(`/api/shipper/orders/${oid}/pickup`, {
          method: 'POST',
          body: JSON.stringify({ order_code }),
        });
        showToast(`Đã xác nhận lấy hàng đơn #${oid}.`);
        await loadShipperOrders();
      } catch (err) {
        showToast(err.message, true);
      }
    };
  });

  myBox.querySelectorAll('[data-shipper-complete]').forEach((btn) => {
    btn.onclick = async () => {
      const oid = Number(btn.dataset.shipperComplete);
      const cod = Number(btn.dataset.cod || 0);
      try {
        await apiFetch(`/api/shipper/orders/${oid}/complete`, {
          method: 'POST',
          body: JSON.stringify({ cod_collected: cod }),
        });
        showToast(`Đơn #${oid} đã giao thành công!`);
        await loadShipperOrders();
      } catch (err) {
        showToast(err.message, true);
      }
    };
  });

  myBox.querySelectorAll('[data-shipper-fail]').forEach((btn) => {
    btn.onclick = async () => {
      const oid = Number(btn.dataset.shipperFail);
      const reason = window.prompt('Nhập lý do giao thất bại (vd: Khách không nghe máy, từ chối nhận):');
      if (!reason || reason.trim().length < 3) return;
      const proof_image_url = window.prompt('Nhập URL ảnh minh chứng (nếu có, có thể bỏ trống):') || '';
      try {
        await apiFetch(`/api/shipper/orders/${oid}/fail`, {
          method: 'POST',
          body: JSON.stringify({ reason: reason.trim(), proof_image_url: proof_image_url.trim() }),
        });
        showToast(`Đã ghi nhận giao thất bại cho đơn #${oid}.`);
        await loadShipperOrders();
      } catch (err) {
        showToast(err.message, true);
      }
    };
  });

  availBox.querySelectorAll('[data-shipper-claim]').forEach((btn) => {
    btn.onclick = async () => {
      const oid = Number(btn.dataset.shipperClaim);
      try {
        await apiFetch(`/api/shipper/orders/${oid}/claim`, {
          method: 'POST',
          body: JSON.stringify({}),
        });
        showToast(`Bạn đã nhận đơn #${oid}. Hãy tới quầy xuất kho để lấy hàng!`);
        await loadShipperOrders();
      } catch (err) {
        showToast(err.message, true);
      }
    };
  });
}

// ---------- SHIPPING CONFIG & NUTRICHEF QUOTE TESTER ----------
async function loadShippingConfig() {
  try {
    const { config } = await apiFetch('/api/admin/shipping-config');
    state.shippingConfig = config;
    $('cfgBaseFee').value = config.base_fee;
    $('cfgPerKmFee').value = config.per_km_fee;
    $('cfgFreeThreshold').value = config.free_ship_threshold;
    $('cfgDefaultDist').value = config.default_distance_km;

    $('carriersListBox').innerHTML = (config.carriers || [])
      .map(
        (c) => `
          <div class="carrier-row">
            <strong>${escapeHtml(c.name)}</strong>
            <span class="muted">2km đầu ${formatVND(c.base_fee)} • +${formatVND(c.per_km_fee)}/km</span>
          </div>
        `
      )
      .join('');

    $('promoCodesListBox').innerHTML = Object.entries(config.promo_codes || {})
      .map(
        ([code, rule]) => `
          <div class="promo-row">
            <span class="sku-code">${escapeHtml(code)}</span>
            <span class="muted">${escapeHtml(rule.label || '')}</span>
          </div>
        `
      )
      .join('');
  } catch (err) {
    showToast(err.message, true);
  }
}

async function saveShippingConfig(e) {
  e.preventDefault();
  try {
    const { config } = await apiFetch('/api/admin/shipping-config', {
      method: 'PUT',
      body: JSON.stringify({
        base_fee: Number($('cfgBaseFee').value),
        per_km_fee: Number($('cfgPerKmFee').value),
        free_ship_threshold: Number($('cfgFreeThreshold').value),
        default_distance_km: Number($('cfgDefaultDist').value),
      }),
    });
    state.shippingConfig = config;
    showToast('Đã lưu cấu hình phí vận chuyển dự kiến!');
  } catch (err) {
    showToast(err.message, true);
  }
}

function populateQuoteProductSelect() {
  const sel = $('qtProductSelect');
  if (!sel) return;
  const active = state.adminProducts.filter((p) => p.status === 'ACTIVE');
  sel.innerHTML = active
    .map((p) => `<option value="${p.product_id}">${escapeHtml(p.sku || `SV-${p.product_id}`)} — ${escapeHtml(p.name)} (${formatVND(p.price)})</option>`)
    .join('');

  if (state.quoteDraftItems.length === 0 && active.length >= 2) {
    state.quoteDraftItems = [
      { product_id: active[0].product_id, name: active[0].name, price: active[0].price, quantity: 1 },
      { product_id: active[1].product_id, name: active[1].name, price: active[1].price, quantity: 2 },
    ];
  }
  renderQuoteDraftItems();
}

function renderQuoteDraftItems() {
  const box = $('qtItemsList');
  if (!box) return;
  if (state.quoteDraftItems.length === 0) {
    box.innerHTML = `<div class="muted">Chưa có món nào trong danh sách báo giá.</div>`;
    return;
  }
  box.innerHTML = state.quoteDraftItems
    .map(
      (it, idx) => `
        <div class="quote-item-chip">
          <span><strong>${escapeHtml(it.name)}</strong> × ${it.quantity} (${formatVND(it.price * it.quantity)})</span>
          <button type="button" class="btn btn-danger btn-xs" data-rm-qt="${idx}">Xóa</button>
        </div>
      `
    )
    .join('');

  box.querySelectorAll('[data-rm-qt]').forEach((btn) => {
    btn.onclick = () => {
      state.quoteDraftItems.splice(Number(btn.dataset.rmQt), 1);
      renderQuoteDraftItems();
    };
  });
}

async function runPartnerQuoteTest(pushAsOrder = false) {
  if (state.quoteDraftItems.length === 0) {
    showToast('Vui lòng thêm ít nhất 1 sản phẩm để tính báo giá.', true);
    return;
  }
  const payload = {
    items: state.quoteDraftItems.map((it) => ({ product_id: it.product_id, quantity: it.quantity })),
    distance_km: Number($('qtDistanceInput').value) || 3.5,
    promo_code: $('qtPromoInput').value.trim(),
  };

  try {
    if (!pushAsOrder) {
      const { quote } = await apiFetch('/api/partner/quote', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const resBox = $('qtResultBox');
      resBox.classList.remove('hidden');
      resBox.innerHTML = `
        <div class="quote-result-row"><span>Tạm tính giá sản phẩm</span><strong>${formatVND(quote.estimated_subtotal)}</strong></div>
        <div class="quote-result-row"><span>Phí vận chuyển dự kiến (${quote.distance_km} km)</span><strong>${formatVND(quote.estimated_shipping_fee)}</strong></div>
        <div class="quote-result-row"><span>Giảm giá ${quote.promo_code ? `(${escapeHtml(quote.promo_code)})` : ''}</span><strong>${quote.discount_amount ? '-' + formatVND(quote.discount_amount) : '0 ₫'}</strong></div>
        <div class="quote-result-row total"><span>Giá dự kiến trả về app NutriChef</span><strong>${formatVND(quote.estimated_total)}</strong></div>
        ${
          quote.warnings && quote.warnings.length
            ? `<div style="margin-top:8px; color:var(--warning); font-size:0.86rem;">Lưu ý: ${quote.warnings.map(escapeHtml).join(' • ')}</div>`
            : ''
        }
      `;
    } else {
      const orderPayload = {
        ...payload,
        source: 'NUTRICHEF',
        recipient_name: 'Khách NutriChef (Test API)',
        phone: '0909888777',
        shipping_address: '120 Pasteur, Quận 1, TP.HCM',
        note: 'Đơn đẩy trực tiếp từ công cụ Test API Partner NutriChef.',
      };
      const { order } = await apiFetch('/api/partner/orders', {
        method: 'POST',
        body: JSON.stringify(orderPayload),
      });
      showToast(`Đã đẩy đơn mới #${order.order_id} (${order.external_order_code}) về hàng chờ Siêu Thị!`);
      await Promise.all([loadAdminOrders(), loadAdminStats()]);
      state.adminOrderFilter = 'PENDING_CHECK';
      syncOrderFilterPills();
      switchAdminTab('orders');
      renderAdminOrdersList();
    }
  } catch (err) {
    showToast(err.message, true);
  }
}

function switchAdminTab(tabName) {
  const allowed = getAllowedAdminTabs();
  if (allowed.length && !allowed.includes(tabName)) {
    tabName = allowed[0];
  }
  state.adminTab = tabName;
  document.querySelectorAll('.admin-nav-item[data-admin-tab]').forEach((item) => {
    item.classList.toggle('active', item.dataset.adminTab === tabName);
  });
  $('adminTabOverview').classList.toggle('hidden', tabName !== 'overview');
  $('adminTabOrders').classList.toggle('hidden', tabName !== 'orders');
  $('adminTabProducts').classList.toggle('hidden', tabName !== 'products');
  if ($('adminTabShipper')) $('adminTabShipper').classList.toggle('hidden', tabName !== 'shipper');
  if ($('adminTabShifts')) $('adminTabShifts').classList.toggle('hidden', tabName !== 'shifts');
  $('adminTabUsers').classList.toggle('hidden', tabName !== 'users');
  $('adminTabShipping').classList.toggle('hidden', tabName !== 'shipping');
  if (tabName === 'shipper') loadShipperOrders();
  if (tabName === 'shifts') loadAdminShifts();
}

// ---------- EVENT BINDINGS ----------
function bindEvents() {
  $('brandHome').onclick = () => switchView('store');
  document.querySelectorAll('.nav-btn[data-view]').forEach((btn) => {
    btn.onclick = () => switchView(btn.dataset.view);
  });
  $('backToStoreFromOrders').onclick = () => switchView('store');
  $('backToStoreFromAdmin').onclick = () => switchView('store');
  $('adminLogoutBtn').onclick = logout;

  // Storefront search & filters
  $('searchInput').oninput = (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.filters.q = e.target.value.trim();
      if (state.currentView !== 'store') switchView('store');
      loadProducts();
    }, 200);
  };

  $('categoryPills').querySelectorAll('.cat-pill').forEach((pill) => {
    pill.onclick = () => {
      $('categoryPills').querySelectorAll('.cat-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      state.filters.type = pill.dataset.type;
      loadProducts();
    };
  });

  document.querySelectorAll('[data-hero-type]').forEach((card) => {
    card.onclick = () => {
      const targetType = card.dataset.heroType;
      state.filters.type = targetType;
      $('categoryPills').querySelectorAll('.cat-pill').forEach((p) => {
        p.classList.toggle('active', p.dataset.type === targetType);
      });
      loadProducts();
      $('catalogSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
  });

  $('commonOnlyToggle').onchange = (e) => {
    state.filters.common = e.target.checked;
    loadProducts();
  };

  $('sortSelect').onchange = (e) => {
    state.filters.sort = e.target.value;
    loadProducts();
  };

  $('resetFiltersBtn').onclick = resetAllFilters;

  if ($('viewAllOrdersFromOverview')) {
    $('viewAllOrdersFromOverview').onclick = () => {
      state.adminOrderFilter = '';
      syncOrderFilterPills();
      switchAdminTab('orders');
      renderAdminOrdersList();
    };
  }

  // Cart drawer
  $('openCartBtn').onclick = () => toggleCartDrawer(true);
  $('closeCartBtn').onclick = () => toggleCartDrawer(false);
  $('cartBackdrop').onclick = () => toggleCartDrawer(false);
  $('clearCartBtn').onclick = clearCart;
  $('checkoutBtn').onclick = openCheckoutModal;

  // Auth modal
  $('closeAuthModal').onclick = closeAuthModal;
  $('tabLoginBtn').onclick = () => switchAuthTab('login');
  $('tabRegisterBtn').onclick = () => switchAuthTab('register');
  $('loginForm').onsubmit = submitLogin;
  $('registerForm').onsubmit = submitRegister;

  // Users & Shifts management
  if ($('adminAddUserBtn')) $('adminAddUserBtn').onclick = openAdminUserModal;
  if ($('closeAdminUserModal')) $('closeAdminUserModal').onclick = () => $('adminUserModal').classList.add('hidden');
  if ($('adminUserForm')) $('adminUserForm').onsubmit = submitAdminUser;
  if ($('shiftAssignForm')) $('shiftAssignForm').onsubmit = submitShiftAssign;
  if ($('refreshShiftsBtn')) $('refreshShiftsBtn').onclick = loadAdminShifts;
  if ($('shiftFilterDate')) $('shiftFilterDate').onchange = loadAdminShifts;
  if ($('adminShiftSearch')) $('adminShiftSearch').oninput = renderAdminShiftsTable;
  if ($('staffScheduleSearch')) $('staffScheduleSearch').oninput = renderStaffScheduleView;
  if ($('adminUserSearch')) $('adminUserSearch').oninput = renderAdminUsersTable;
  if ($('overviewPendingSearch')) $('overviewPendingSearch').oninput = renderOverviewPendingOrders;

  // Modals close
  $('closeProductModal').onclick = () => $('productModal').classList.add('hidden');
  $('closeCheckoutModal').onclick = () => $('checkoutModal').classList.add('hidden');
  $('closeAdminOrderModal').onclick = () => $('adminOrderModal').classList.add('hidden');
  $('closeInvoiceModal').onclick = () => $('invoiceModal').classList.add('hidden');
  $('checkoutForm').onsubmit = submitCheckout;

  ['authModal', 'productModal', 'checkoutModal', 'adminProductModal', 'adminOrderModal', 'invoiceModal', 'adminUserModal'].forEach((id) => {
    $(id).addEventListener('click', (e) => {
      if (e.target === $(id)) $(id).classList.add('hidden');
    });
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && state.currentView === 'store' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      $('searchInput').focus();
    } else if (e.key === 'Escape') {
      toggleCartDrawer(false);
      ['authModal', 'productModal', 'checkoutModal', 'adminProductModal', 'adminOrderModal', 'invoiceModal', 'adminUserModal'].forEach((id) => {
        $(id).classList.add('hidden');
      });
    }
  });

  // Admin sidebar tabs
  document.querySelectorAll('.admin-nav-item[data-admin-tab]').forEach((tab) => {
    tab.onclick = () => {
      if (tab.dataset.adminTab === 'orders') {
        state.adminOrderFilter = '';
        syncOrderFilterPills();
        renderAdminOrdersList();
      }
      switchAdminTab(tab.dataset.adminTab);
    };
  });

  if ($('adminOrderSearch')) {
    $('adminOrderSearch').oninput = (e) => {
      state.adminOrderSearch = e.target.value;
      renderAdminOrdersList();
    };
  }

  if ($('adminOrderStatusSelect')) {
    $('adminOrderStatusSelect').onchange = (e) => {
      state.adminOrderFilter = e.target.value;
      syncOrderFilterPills();
      renderAdminOrdersList();
    };
  }

  $('simulateOrderBtn').onclick = simulateNutriChefOrder;
  $('simulateOrderOverviewBtn').onclick = simulateNutriChefOrder;
  if ($('refreshShipperOrdersBtn')) {
    $('refreshShipperOrdersBtn').onclick = loadShipperOrders;
  }
  if ($('shipperOrderSearch')) {
    $('shipperOrderSearch').oninput = renderShipperOrders;
  }

  $('adminAddProductBtn').onclick = () => openAdminProductModal(null);
  if ($('adminAddProductOverviewBtn')) {
    $('adminAddProductOverviewBtn').onclick = () => {
      switchAdminTab('products');
      openAdminProductModal(null);
    };
  }
  $('closeAdminProductModal').onclick = () => $('adminProductModal').classList.add('hidden');
  $('adminProductForm').onsubmit = saveAdminProduct;
  $('adminProductSearch').oninput = renderAdminProductsTable;
  $('adminProductTypeFilter').onchange = renderAdminProductsTable;

  // Shipping config & Quote Tester
  $('shippingConfigForm').onsubmit = saveShippingConfig;
  $('qtAddItemBtn').onclick = () => {
    const pid = Number($('qtProductSelect').value);
    const qty = Math.max(1, Number($('qtQtyInput').value) || 1);
    const p = state.adminProducts.find((x) => x.product_id === pid);
    if (!p) return;
    const existing = state.quoteDraftItems.find((x) => x.product_id === pid);
    if (existing) existing.quantity += qty;
    else state.quoteDraftItems.push({ product_id: p.product_id, name: p.name, price: p.price, quantity: qty });
    renderQuoteDraftItems();
  };
  $('qtCalcBtn').onclick = () => runPartnerQuoteTest(false);
  $('qtPushOrderBtn').onclick = () => runPartnerQuoteTest(true);

  // Cloudinary upload bindings
  $('apUploadBtn').onclick = () => $('apImageFile').click();
  $('apImageFile').onchange = (e) => {
    const file = e.target.files?.[0];
    if (file) uploadImageToCloudinary(file);
  };
  $('apImageUrl').oninput = (e) => updateAdminImagePreview(e.target.value);
  $('apClearImageBtn').onclick = () => {
    $('apImageUrl').value = '';
    $('apUploadStatus').textContent = '';
    updateAdminImagePreview('');
  };
  $('apCloudPreset').onchange = (e) => {
    localStorage.setItem(CLOUDINARY_PRESET_STORAGE_KEY, e.target.value.trim());
  };
}

// ---------- BOOTSTRAP ----------
document.addEventListener('DOMContentLoaded', async () => {
  bindEvents();
  await Promise.all([loadProducts(), initAuth()]);
});
