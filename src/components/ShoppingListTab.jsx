import { useMemo, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import {
  DAYS, DAY_LABELS, DAY_SHORT,
  ING_CAT_ORDER, ingCatMeta,
  catMeta, scaleAmount, ingKey,
} from '../lib/meal';

export default function ShoppingListTab({ menu, servings, checkedIngredients, setCheckedIngredients }) {
  const [mode, setMode] = useState('day'); // 'day' | 'category'

  // 曜日ごとの材料（人数でスケール）
  const byDay = useMemo(() => {
    const result = {};
    DAYS.forEach(day => {
      const r = menu[day];
      if (!r) return;
      result[day] = r.ingredients.map(ing => ({
        name: ing.name,
        amount: scaleAmount(ing.amount, servings),
        category: ing.category || 'other',
        day,
      }));
    });
    return result;
  }, [menu, servings]);

  const byCategory = useMemo(() => {
    const map = {};
    DAYS.forEach(day => {
      (byDay[day] || []).forEach(ing => {
        const c = ing.category || 'other';
        (map[c] ||= []).push(ing);
      });
    });
    return map;
  }, [byDay]);

  const activeDays = DAYS.filter(d => menu[d]);
  const totalItems = activeDays.reduce((s, d) => s + (byDay[d]?.length || 0), 0);
  const checkedCount = Object.values(checkedIngredients).filter(Boolean).length;

  const toggle = (key) =>
    setCheckedIngredients(prev => ({ ...prev, [key]: !prev[key] }));

  const handleCopy = () => {
    let text = `🛒 外園家 買い物リスト（${servings}人前）\n\n`;
    activeDays.forEach(day => {
      text += `■ ${DAY_LABELS[day]}：${menu[day].name}\n`;
      (byDay[day] || []).forEach(ing => {
        const done = checkedIngredients[ingKey(day, ing.name)];
        text += `  ${done ? '☑' : '☐'} ${ing.name}  ${ing.amount}\n`;
      });
      text += '\n';
    });
    navigator.clipboard.writeText(text).then(() => alert('買い物リストをコピーしました！'));
  };

  if (activeDays.length === 0) {
    return (
      <div className="empty-state">
        <div className="big">🛒</div>
        <div className="ttl">買うものがありません</div>
        <div className="desc">「今週の献立」で料理を決めると、材料を自動でまとめます</div>
      </div>
    );
  }

  return (
    <div>
      {/* 操作バー */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
        <div className="segment">
          <button className={mode === 'day' ? 'on' : ''} onClick={() => setMode('day')}>曜日ごと</button>
          <button className={mode === 'category' ? 'on' : ''} onClick={() => setMode('category')}>種類ごと</button>
        </div>
        <span className="badge badge-green" style={{ marginLeft: 'auto' }}>
          {checkedCount} / {totalItems} 完了
        </span>
        <button className="btn btn-soft btn-sm" onClick={handleCopy}>
          <Copy size={15} /> コピー
        </button>
      </div>

      {/* 進捗 */}
      <div className={`progress${checkedCount === totalItems ? ' done' : ''}`} style={{ marginBottom: 18 }}>
        <span style={{ width: `${totalItems ? (checkedCount / totalItems) * 100 : 0}%` }} />
      </div>

      {mode === 'day'
        ? activeDays.map(day => {
            const items = byDay[day] || [];
            const done = items.filter(ing => checkedIngredients[ingKey(day, ing.name)]).length;
            const cat = catMeta(menu[day].category);
            return (
              <div key={day} className="card" style={{ marginBottom: 14, overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '12px 14px', background: 'var(--surface-2)' }}>
                  <span className="badge" style={{ background: `${cat.color}1a`, color: cat.color }}>{DAY_SHORT[day]}</span>
                  <span style={{ fontWeight: 700, fontSize: 14, flex: 1, minWidth: 0 }}>{menu[day].name}</span>
                  <span className="muted" style={{ fontSize: 12 }}>{done}/{items.length}</span>
                </div>
                <div style={{ padding: '2px 14px' }}>
                  {items.map((ing, i) => (
                    <CheckRow key={i} ing={ing} checked={!!checkedIngredients[ingKey(day, ing.name)]} onToggle={() => toggle(ingKey(day, ing.name))} />
                  ))}
                </div>
              </div>
            );
          })
        : [
            ...ING_CAT_ORDER.filter(c => byCategory[c]),
            ...Object.keys(byCategory).filter(c => !ING_CAT_ORDER.includes(c)),
          ].map(c => {
            const items = byCategory[c] || [];
            const m = ingCatMeta(c);
            return (
              <div key={c} className="card" style={{ marginBottom: 14, overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '12px 14px', background: 'var(--surface-2)' }}>
                  <span style={{ fontWeight: 700, fontSize: 14, flex: 1 }}>{m.emoji} {m.label}</span>
                  <span className="muted" style={{ fontSize: 12 }}>{items.length}品</span>
                </div>
                <div style={{ padding: '2px 14px' }}>
                  {items.map((ing, i) => (
                    <CheckRow
                      key={i}
                      ing={ing}
                      showDay
                      checked={!!checkedIngredients[ingKey(ing.day, ing.name)]}
                      onToggle={() => toggle(ingKey(ing.day, ing.name))}
                    />
                  ))}
                </div>
              </div>
            );
          })}
    </div>
  );
}

function CheckRow({ ing, checked, onToggle, showDay }) {
  return (
    <div className={`check-item${checked ? ' on' : ''}`} onClick={onToggle}>
      <span className="check-box">{checked && <Check size={16} />}</span>
      <span className="check-name">{ing.name}</span>
      {showDay && <span className="badge" style={{ fontSize: 11, padding: '2px 8px' }}>{DAY_SHORT[ing.day]}</span>}
      <span className="check-amount">{ing.amount}</span>
    </div>
  );
}
