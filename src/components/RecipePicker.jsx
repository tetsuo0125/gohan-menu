import { useMemo, useState } from 'react';
import { X, Search, Clock, Flame } from 'lucide-react';
import { DAY_LABELS, CATEGORIES, catMeta } from '../lib/meal';

const CAT_FILTERS = [
  { key: 'all', label: 'すべて' },
  ...Object.entries(CATEGORIES).map(([key, m]) => ({ key, label: `${m.emoji} ${m.label.replace('料理', '')}` })),
];

const SORTS = [
  { key: 'name', label: '名前順' },
  { key: 'cal',  label: 'カロリー順' },
  { key: 'time', label: '時間が短い順' },
];

export default function RecipePicker({ isOpen, onClose, day, recipes, currentRecipeId, onSelect }) {
  const [query, setQuery]   = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort]     = useState('name');

  const list = useMemo(() => {
    let r = recipes;
    if (filter !== 'all') r = r.filter(x => x.category === filter);
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      r = r.filter(x => x.name.toLowerCase().includes(q) || (x.description || '').toLowerCase().includes(q));
    }
    r = [...r];
    if (sort === 'name') r.sort((a, b) => a.name.localeCompare(b.name, 'ja'));
    if (sort === 'cal')  r.sort((a, b) => a.nutrition.calories - b.nutrition.calories);
    if (sort === 'time') r.sort((a, b) => a.cookingTime - b.cookingTime);
    return r;
  }, [recipes, query, filter, sort]);

  if (!isOpen) return null;

  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet" onClick={e => e.stopPropagation()}>
        <div className="sheet-head">
          <div style={{ flex: 1 }}>
            <h2>レシピを選ぶ</h2>
            {day && <div className="sub">{DAY_LABELS[day]} の献立</div>}
          </div>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>

        {/* 検索＆フィルター */}
        <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 11 }}>
          <div className="search">
            <Search size={16} className="ico" />
            <input
              type="text"
              placeholder="料理名で検索…"
              value={query}
              onChange={e => setQuery(e.target.value)}
              autoFocus
            />
          </div>
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
            {CAT_FILTERS.map(f => (
              <button
                key={f.key}
                className={`btn btn-xs ${filter === f.key ? 'btn-primary' : 'btn-soft'}`}
                onClick={() => setFilter(f.key)}
                style={{ flexShrink: 0 }}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="muted" style={{ fontSize: 12, flex: 1 }}>{list.length}件のレシピ</span>
            <select className="input" style={{ width: 'auto', padding: '6px 10px', fontSize: 13 }} value={sort} onChange={e => setSort(e.target.value)}>
              {SORTS.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
          </div>
        </div>

        <div className="sheet-body">
          {list.length === 0 ? (
            <div className="empty-state">
              <div className="big">🔍</div>
              <div className="ttl">見つかりませんでした</div>
              <div className="desc">検索ワードやカテゴリを変えてみてください</div>
            </div>
          ) : (
            list.map(recipe => {
              const isCurrent = recipe.id === currentRecipeId;
              const cat = catMeta(recipe.category);
              return (
                <div
                  key={recipe.id}
                  className={`pick-item${isCurrent ? ' current' : ''}`}
                  onClick={() => { if (!isCurrent) onSelect(recipe.id); }}
                >
                  <span className="pick-emoji">{cat.emoji}</span>
                  <div className="pick-body">
                    <div className="pick-name">
                      {recipe.name}
                      {isCurrent && <span className="badge badge-green" style={{ marginLeft: 7, fontSize: 11 }}>選択中</span>}
                    </div>
                    <div className="pick-meta">
                      <span><Clock size={12} style={{ verticalAlign: -2 }} /> {recipe.cookingTime}分</span>
                      <span><Flame size={12} style={{ verticalAlign: -2 }} /> {recipe.nutrition.calories}kcal</span>
                      <span style={{ color: cat.color, fontWeight: 700 }}>{cat.label}</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
