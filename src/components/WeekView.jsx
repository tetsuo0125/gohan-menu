import { Sparkles, Lock, Unlock, Repeat, ChevronRight, Clock, Flame } from 'lucide-react';
import { DAYS, DAY_SHORT, isWeekend, catMeta } from '../lib/meal';

export default function WeekView({
  menu, locked, setLocked,
  generateWeeklyMenu,
  onOpenDetail, onPickRecipe,
}) {
  const filledCount = DAYS.filter(d => menu[d]).length;
  const allDone = filledCount === 7;

  const toggleLock = (day, e) => {
    e.stopPropagation();
    setLocked(prev => ({ ...prev, [day]: !prev[day] }));
  };

  return (
    <div>
      {/* 自動生成カード */}
      <div className="card" style={{ padding: '16px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px', fontWeight: 700 }}>
          <span className="muted">今週の進み具合</span>
          <span style={{ color: allDone ? 'var(--green)' : 'var(--accent-dark)' }}>{filledCount} / 7 日</span>
        </div>
        <div className={`progress${allDone ? ' done' : ''}`}>
          <span style={{ width: `${(filledCount / 7) * 100}%` }} />
        </div>
        <button className="btn btn-primary btn-block" style={{ marginTop: '14px' }} onClick={generateWeeklyMenu}>
          <Sparkles size={17} /> {filledCount === 0 ? '献立を自動で決める' : '空いている日を自動で埋める'}
        </button>
        {filledCount > 0 && (
          <p className="muted center" style={{ fontSize: '11.5px', marginTop: '8px' }}>
            🔒 ロックした日はそのまま残ります
          </p>
        )}
      </div>

      {/* 曜日リスト */}
      {DAYS.map(day => {
        const recipe = menu[day];
        const isLocked = locked[day];
        const weekend = isWeekend(day);

        if (!recipe) {
          return (
            <div key={day} className="day-card empty">
              <div className={`day-badge${weekend ? ' weekend' : ''}`}>
                <span className="d">{DAY_SHORT[day]}</span>
                <span className="w">{day.toUpperCase()}</span>
              </div>
              <div className="day-body">
                <div className="day-name muted">まだ決まっていません</div>
              </div>
              <div className="day-actions" style={{ justifyContent: 'center' }}>
                <button className="btn btn-soft btn-sm" onClick={() => onPickRecipe(day)}>
                  選ぶ
                </button>
              </div>
            </div>
          );
        }

        const cat = catMeta(recipe.category);
        return (
          <div
            key={day}
            className="day-card"
            style={{ borderLeftColor: cat.color }}
            onClick={() => onOpenDetail(day)}
          >
            <div className={`day-badge${weekend ? ' weekend' : ''}`}>
              <span className="d">{DAY_SHORT[day]}</span>
              <span className="w">{day.toUpperCase()}</span>
            </div>

            <div className="day-body">
              <div className="day-name">{recipe.name}</div>
              <div className="day-meta">
                <span className="cat-chip" style={{ background: `${cat.color}1a`, color: cat.color }}>
                  {cat.emoji} {cat.label}
                </span>
                <span className="dot"><Clock size={13} /> {recipe.cookingTime}分</span>
                <span className="dot"><Flame size={13} /> {recipe.nutrition.calories}kcal</span>
              </div>
            </div>

            <div className="day-actions">
              <button
                className={`icon-btn${isLocked ? ' on' : ''}`}
                onClick={(e) => toggleLock(day, e)}
                title={isLocked ? 'ロック解除' : 'この日を固定する'}
              >
                {isLocked ? <Lock size={16} /> : <Unlock size={16} />}
              </button>
              <button
                className="icon-btn"
                onClick={(e) => { e.stopPropagation(); onPickRecipe(day); }}
                title="別のレシピに変える"
              >
                <Repeat size={16} />
              </button>
              <ChevronRight size={18} color="var(--text-dim)" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
