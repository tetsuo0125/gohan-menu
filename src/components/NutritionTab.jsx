import { DAYS, catMeta } from '../lib/meal';
import { RDA_DINNER } from '../data/recipes';

// ご飯1杯分をおおよそ加算（主菜データはご飯を含まないため）
const RICE = { calories: 250, protein: 4, fat: 0.5, carbs: 55 };

const NUTRIENTS = [
  { key: 'carbs',    emoji: '🍚', label: '炭水化物', unit: 'g',    target: RDA_DINNER.carbs },
  { key: 'protein',  emoji: '🍗', label: 'たんぱく質', unit: 'g',   target: RDA_DINNER.protein },
  { key: 'fat',      emoji: '🧈', label: '脂質',     unit: 'g',    target: RDA_DINNER.fat },
  { key: 'calories', emoji: '🔥', label: 'カロリー', unit: 'kcal', target: RDA_DINNER.calories },
];

const barColor = (pct) => {
  if (pct < 70 || pct > 135) return 'var(--red)';
  if (pct < 85 || pct > 115) return 'var(--amber)';
  return 'var(--green)';
};

export default function NutritionTab({ menu }) {
  const days = DAYS.filter(d => menu[d]);

  if (days.length === 0) {
    return (
      <div className="empty-state">
        <div className="big">🥗</div>
        <div className="ttl">まだ献立がありません</div>
        <div className="desc">「今週の献立」で料理を決めると、栄養バランスを表示します</div>
      </div>
    );
  }

  // 1日あたりの平均（ご飯込み）
  const avg = {};
  ['calories', 'protein', 'fat', 'carbs'].forEach(k => {
    const sum = days.reduce((s, d) => s + (menu[d].nutrition[k] || 0) + RICE[k], 0);
    avg[k] = Math.round(sum / days.length);
  });

  // カテゴリ分布
  const catCount = {};
  days.forEach(d => {
    const c = menu[d].category;
    catCount[c] = (catCount[c] || 0) + 1;
  });

  // ひとことアドバイス
  const tips = [];
  const protPct = (avg.protein / RDA_DINNER.protein) * 100;
  const fatPct  = (avg.fat / RDA_DINNER.fat) * 100;
  const carbPct = (avg.carbs / RDA_DINNER.carbs) * 100;
  if (protPct < 80) tips.push({ t: 'warn', m: 'たんぱく質が少し不足ぎみ。肉・魚・卵の主菜を増やすと◎' });
  if (fatPct > 130) tips.push({ t: 'warn', m: '脂質が多めです。揚げ物の回数を減らすとバランスUP' });
  if (carbPct < 75) tips.push({ t: 'warn', m: 'エネルギー源の炭水化物が少なめ。ご飯をしっかり添えて' });
  if (tips.length === 0) tips.push({ t: 'ok', m: 'バランスばっちり！この調子でいきましょう 🎯' });

  return (
    <div>
      {/* 栄養バランス */}
      <div className="card" style={{ padding: 18, marginBottom: 16 }}>
        <h3 className="section-title" style={{ margin: '0 0 16px' }}>
          📊 1日あたりの平均
          <span className="badge">{days.length}日分・ご飯込み</span>
        </h3>
        {NUTRIENTS.map(n => {
          const pct = Math.round((avg[n.key] / n.target) * 100);
          const color = barColor(pct);
          return (
            <div className="nutri-row" key={n.key}>
              <div className="nutri-head">
                <span className="nutri-label">{n.emoji} {n.label}</span>
                <span className="nutri-val" style={{ color }}>
                  {avg[n.key]}<span className="unit">{n.unit}</span>
                  <span className="badge" style={{ marginLeft: 8, background: `${color}1a`, color }}>{pct}%</span>
                </span>
              </div>
              <div className="nutri-track">
                <span style={{ width: `${Math.min(pct, 100)}%`, background: color }} />
              </div>
              <div className="nutri-target">目標 {n.target}{n.unit}</div>
            </div>
          );
        })}
      </div>

      {/* カテゴリ分布 */}
      <div className="card" style={{ padding: 18, marginBottom: 16 }}>
        <h3 className="section-title" style={{ margin: '0 0 14px' }}>🍽 主菜のバランス（{days.length}日）</h3>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {Object.entries(catCount).map(([c, n]) => {
            const m = catMeta(c);
            return (
              <span key={c} className="cat-chip" style={{ background: `${m.color}1a`, color: m.color, fontSize: 13, padding: '6px 13px' }}>
                {m.emoji} {m.label} × {n}日
              </span>
            );
          })}
        </div>
      </div>

      {/* アドバイス */}
      <div className="card" style={{ padding: 18 }}>
        <h3 className="section-title" style={{ margin: '0 0 12px' }}>💡 ひとことアドバイス</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {tips.map((tip, i) => (
            <div
              key={i}
              style={{
                display: 'flex', gap: 10, alignItems: 'flex-start',
                padding: '12px 14px', borderRadius: 'var(--r-sm)',
                background: tip.t === 'ok' ? 'var(--green-soft)' : 'var(--amber-soft)',
                fontSize: 14, lineHeight: 1.6,
                color: tip.t === 'ok' ? 'var(--green)' : 'var(--amber)',
                fontWeight: 500,
              }}
            >
              <span>{tip.t === 'ok' ? '✅' : '⚠️'}</span>
              <span>{tip.m}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
