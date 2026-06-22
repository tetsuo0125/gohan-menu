import { useState } from 'react';
import { X, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { CATEGORIES, ING_CATEGORIES } from '../lib/meal';

const emptyIng = () => ({ name: '', amount: '', category: 'vegetable' });

export default function AddRecipeModal({ isOpen, onClose, onAdd }) {
  const [name, setName]               = useState('');
  const [category, setCategory]       = useState('pork');
  const [cookingTime, setCookingTime] = useState(20);
  const [desc, setDesc]               = useState('');
  const [ingredients, setIngredients] = useState([emptyIng()]);
  const [steps, setSteps]             = useState(['']);
  const [nut, setNut]                 = useState({ calories: 600, protein: 25, fat: 20, carbs: 40 });
  const [showNut, setShowNut]         = useState(false);

  if (!isOpen) return null;

  const reset = () => {
    setName(''); setCategory('pork'); setCookingTime(20); setDesc('');
    setIngredients([emptyIng()]); setSteps(['']);
    setNut({ calories: 600, protein: 25, fat: 20, carbs: 40 });
    setShowNut(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({
      name: name.trim(),
      category,
      cookingTime: Number(cookingTime),
      description: desc.trim(),
      nutrition: { ...nut, salt: 2.0 },
      ingredients: ingredients.filter(i => i.name.trim()),
      steps: steps.filter(s => s.trim()),
    });
    reset();
    onClose();
  };

  const updateIng = (idx, field, val) =>
    setIngredients(prev => prev.map((ing, i) => i === idx ? { ...ing, [field]: val } : ing));

  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet" onClick={e => e.stopPropagation()}>
        <div className="sheet-head">
          <span style={{ fontSize: 24 }}>📝</span>
          <div style={{ flex: 1 }}>
            <h2>レシピを追加</h2>
            <div className="sub">わが家のレパートリーを登録</div>
          </div>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'contents' }}>
          <div className="sheet-body">
            <div className="field">
              <label className="field-label">料理名 *</label>
              <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="例：肉じゃが" required />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 130px', gap: 12 }}>
              <div className="field">
                <label className="field-label">カテゴリ</label>
                <select className="input" value={category} onChange={e => setCategory(e.target.value)}>
                  {Object.entries(CATEGORIES).map(([k, m]) => (
                    <option key={k} value={k}>{m.emoji} {m.label}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="field-label">調理時間(分)</label>
                <input className="input" type="number" min="5" max="180" value={cookingTime} onChange={e => setCookingTime(e.target.value)} />
              </div>
            </div>

            <div className="field">
              <label className="field-label">説明（省略可）</label>
              <textarea className="input" value={desc} onChange={e => setDesc(e.target.value)} placeholder="どんな料理か簡単に" style={{ height: 64 }} />
            </div>

            {/* 材料 */}
            <div className="field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <label className="field-label" style={{ margin: 0 }}>材料</label>
                <button type="button" className="btn btn-xs btn-soft" onClick={() => setIngredients(p => [...p, emptyIng()])}>
                  <Plus size={13} /> 追加
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {ingredients.map((ing, idx) => (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 10, background: 'var(--surface-2)', borderRadius: 'var(--r-sm)' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <input className="input" style={{ flex: 1, padding: '9px 11px' }} placeholder="材料名（例：にんじん）" value={ing.name} onChange={e => updateIng(idx, 'name', e.target.value)} />
                      <button type="button" className="icon-btn" onClick={() => setIngredients(p => p.filter((_, i) => i !== idx))} disabled={ingredients.length === 1} style={{ color: 'var(--red)', flexShrink: 0 }}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <input className="input" style={{ width: 110, padding: '9px 11px' }} placeholder="量" value={ing.amount} onChange={e => updateIng(idx, 'amount', e.target.value)} />
                      <select className="input" style={{ flex: 1, padding: '9px 8px' }} value={ing.category} onChange={e => updateIng(idx, 'category', e.target.value)}>
                        {Object.entries(ING_CATEGORIES).map(([k, m]) => <option key={k} value={k}>{m.emoji} {m.label}</option>)}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 手順 */}
            <div className="field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <label className="field-label" style={{ margin: 0 }}>作り方</label>
                <button type="button" className="btn btn-xs btn-soft" onClick={() => setSteps(p => [...p, ''])}>
                  <Plus size={13} /> 追加
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {steps.map((step, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span className="step-num" style={{ width: 28, height: 28, fontSize: 13 }}>{idx + 1}</span>
                    <input className="input" style={{ flex: 1, padding: '9px 11px' }} placeholder={`手順 ${idx + 1}`} value={step} onChange={e => setSteps(p => p.map((s, i) => i === idx ? e.target.value : s))} />
                    <button type="button" className="icon-btn" onClick={() => setSteps(p => p.filter((_, i) => i !== idx))} disabled={steps.length === 1} style={{ color: 'var(--red)' }}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 栄養（折りたたみ） */}
            <button type="button" className="btn btn-outline btn-block" onClick={() => setShowNut(v => !v)} style={{ justifyContent: 'space-between' }}>
              <span>栄養情報（省略可・1人分）</span>
              {showNut ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {showNut && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12 }}>
                {[
                  { k: 'calories', l: 'カロリー(kcal)' },
                  { k: 'protein',  l: 'たんぱく質(g)' },
                  { k: 'fat',      l: '脂質(g)' },
                  { k: 'carbs',    l: '炭水化物(g)' },
                ].map(f => (
                  <div className="field" key={f.k} style={{ margin: 0 }}>
                    <label className="field-label">{f.l}</label>
                    <input className="input" type="number" min="0" value={nut[f.k]} onChange={e => setNut(p => ({ ...p, [f.k]: Number(e.target.value) }))} style={{ padding: '8px 10px' }} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="sheet-foot">
            <button type="submit" className="btn btn-green btn-block">
              <Plus size={18} /> このレシピを登録する
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
