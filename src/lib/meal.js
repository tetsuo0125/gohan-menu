// 献立アプリ共通の定数・ヘルパー

export const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export const DAY_LABELS = {
  mon: '月曜日', tue: '火曜日', wed: '水曜日',
  thu: '木曜日', fri: '金曜日', sat: '土曜日', sun: '日曜日',
};

export const DAY_SHORT = {
  mon: '月', tue: '火', wed: '水',
  thu: '木', fri: '金', sat: '土', sun: '日',
};

export const isWeekend = (day) => day === 'sat' || day === 'sun';

// 主菜カテゴリ（料理の分類）
export const CATEGORIES = {
  fish:     { emoji: '🐟', label: '魚料理',     color: '#2563eb' },
  pork:     { emoji: '🐷', label: '豚肉料理',   color: '#db2777' },
  chicken:  { emoji: '🐔', label: '鶏肉料理',   color: '#d97706' },
  beef:     { emoji: '🥩', label: '牛肉料理',   color: '#dc2626' },
  tofu_egg: { emoji: '🥚', label: '豆腐・卵料理', color: '#059669' },
};

export const catMeta = (cat) =>
  CATEGORIES[cat] || { emoji: '🍴', label: cat, color: '#64748b' };

// 食材カテゴリ（買い物リストの分類）
export const ING_CATEGORIES = {
  meat_fish: { emoji: '🥩', label: '肉・魚' },
  vegetable: { emoji: '🥦', label: '野菜' },
  seasoning: { emoji: '🧂', label: '調味料' },
  pantry:    { emoji: '🏪', label: '乾物・缶詰' },
  other:     { emoji: '📦', label: 'その他' },
};

export const ING_CAT_ORDER = ['meat_fish', 'vegetable', 'seasoning', 'pantry', 'other'];

export const ingCatMeta = (cat) =>
  ING_CATEGORIES[cat] || { emoji: '📦', label: cat || 'その他' };

export const SERVING_OPTIONS = [2, 4, 6, 8];

// レシピは2人前基準。人数に合わせて分量の数値をスケールする
export const scaleAmount = (amountStr, servings) => {
  const multiplier = servings / 2;
  if (!amountStr) return amountStr;
  if (['適量', '少々', '適宜', 'お好み'].includes(amountStr)) return amountStr;

  const fracMatch = amountStr.match(/(\d+)\/(\d+)/);
  if (fracMatch) {
    const val = (parseInt(fracMatch[1]) / parseInt(fracMatch[2])) * multiplier;
    const str = Number.isInteger(val) ? val : val.toFixed(1).replace(/\.0$/, '');
    return amountStr.replace(/(\d+)\/(\d+)/, str);
  }
  return amountStr.replace(/([\d.]+)/g, (m) => {
    const val = parseFloat(m) * multiplier;
    return Number.isInteger(val) ? val : val.toFixed(1).replace(/\.0$/, '');
  });
};

export const ingKey = (day, name) => `${day}_${name}`.replace(/\s+/g, '_');
