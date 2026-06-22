import { X, ChefHat, Repeat, Clock } from 'lucide-react';
import { DAY_LABELS, catMeta, scaleAmount } from '../lib/meal';
import { RDA_DINNER } from '../data/recipes';

const NUTRIENTS = [
  { key: 'calories', label: 'カロリー', unit: 'kcal' },
  { key: 'protein',  label: 'たんぱく質', unit: 'g' },
  { key: 'fat',      label: '脂質',     unit: 'g' },
  { key: 'carbs',    label: '炭水化物', unit: 'g' },
];

export default function RecipeDetail({ recipe, day, servings, onClose, onCook, onChange }) {
  if (!recipe) return null;
  const cat = catMeta(recipe.category);

  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet" onClick={e => e.stopPropagation()}>
        <div className="sheet-head">
          <span style={{ fontSize: 26 }}>{cat.emoji}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 style={{ lineHeight: 1.3 }}>{recipe.name}</h2>
            <div className="sub">
              {day ? `${DAY_LABELS[day]}・` : ''}{cat.label}・
              <Clock size={11} style={{ verticalAlign: '-1px' }} /> {recipe.cookingTime}分
            </div>
          </div>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="sheet-body">
          {recipe.description && (
            <p className="muted" style={{ fontSize: 14, marginBottom: 18 }}>{recipe.description}</p>
          )}

          {/* 栄養（1人分） */}
          <div className="pill-row" style={{ marginBottom: 22 }}>
            {NUTRIENTS.map(n => {
              const val = recipe.nutrition[n.key] ?? 0;
              return (
                <div className="npill" key={n.key}>
                  <span className="k">{n.label}</span>
                  <span className="v" style={{ color: cat.color }}>{val}</span>
                  <span className="u">{n.unit}</span>
                </div>
              );
            })}
          </div>
          <p className="muted center" style={{ fontSize: 11, marginTop: -14, marginBottom: 22 }}>
            ※ 主菜のみ・1人分のおおよその値（目標 {RDA_DINNER.calories}kcal）
          </p>

          {/* 材料 */}
          <h3 className="section-title" style={{ marginBottom: 8 }}>
            🛒 材料
            <span className="badge badge-accent">{servings}人前</span>
          </h3>
          <ul className="card" style={{ padding: '4px 14px', marginBottom: 22 }}>
            {recipe.ingredients.map((ing, i) => (
              <li
                key={i}
                style={{
                  display: 'flex', justifyContent: 'space-between', gap: 12,
                  padding: '10px 0',
                  borderBottom: i < recipe.ingredients.length - 1 ? '1px solid var(--border)' : 'none',
                  fontSize: 15,
                }}
              >
                <span>{ing.name}</span>
                <span style={{ fontWeight: 700, color: 'var(--text-soft)', whiteSpace: 'nowrap' }}>
                  {scaleAmount(ing.amount, servings)}
                </span>
              </li>
            ))}
          </ul>

          {/* 作り方 */}
          <h3 className="section-title" style={{ marginBottom: 8 }}>👩‍🍳 作り方</h3>
          <ol style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {recipe.steps.map((step, i) => (
              <li key={i} style={{ display: 'flex', gap: 13, padding: '11px 2px', borderBottom: i < recipe.steps.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <span className="step-num" style={{ background: 'var(--accent-soft)', color: 'var(--accent-dark)' }}>{i + 1}</span>
                <span style={{ fontSize: 15, lineHeight: 1.65, paddingTop: 3 }}>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="sheet-foot" style={{ display: 'flex', gap: 10 }}>
          {onChange && day && (
            <button className="btn btn-outline" onClick={() => onChange(day)}>
              <Repeat size={16} /> 変更
            </button>
          )}
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => onCook(recipe)}>
            <ChefHat size={18} /> 作り方ガイドを始める
          </button>
        </div>
      </div>
    </div>
  );
}
