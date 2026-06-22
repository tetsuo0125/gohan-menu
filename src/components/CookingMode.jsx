import { useState, useEffect } from 'react';
import { X, Play, Pause, RotateCcw, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { catMeta } from '../lib/meal';

export default function CookingMode({ recipe, onClose }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [seconds, setSeconds]     = useState(0);
  const [running, setRunning]     = useState(false);
  const [finished, setFinished]   = useState(false);

  // レシピが変わったら初期化
  const [prevId, setPrevId] = useState(null);
  if (recipe && recipe.id !== prevId) {
    setPrevId(recipe.id);
    setStepIndex(0);
    setSeconds(0);
    setRunning(false);
    setFinished(false);
  }

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  if (!recipe) return null;

  const cat = catMeta(recipe.category);
  const total = recipe.steps.length;
  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const progress = ((finished ? total : stepIndex) / total) * 100;

  const next = () => {
    setRunning(false);
    setSeconds(0);
    if (stepIndex < total - 1) {
      setStepIndex(stepIndex + 1);
    } else {
      setFinished(true);
    }
  };
  const prev = () => {
    if (stepIndex === 0) return;
    setRunning(false);
    setSeconds(0);
    setFinished(false);
    setStepIndex(stepIndex - 1);
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet" style={{ maxWidth: 560 }} onClick={e => e.stopPropagation()}>
        <div className="sheet-head">
          <span style={{ fontSize: 24 }}>{cat.emoji}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 style={{ fontSize: 16 }}>{recipe.name}</h2>
            <div className="sub">作り方ガイド・{finished ? '完成！' : `${stepIndex + 1} / ${total} ステップ`}</div>
          </div>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>

        {/* 全体進捗 */}
        <div style={{ padding: '12px 18px 0' }}>
          <div className={`progress${finished ? ' done' : ''}`}>
            <span style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="sheet-body">
          {finished ? (
            <div className="empty-state">
              <div className="big">🎉</div>
              <div className="ttl">できあがり！</div>
              <div className="desc">お疲れさまでした。いただきます 🙏</div>
            </div>
          ) : (
            <>
              {/* 現在のステップ */}
              <div className="step active" style={{ marginBottom: 18 }}>
                <span className="step-num">{stepIndex + 1}</span>
                <span className="step-text">{recipe.steps[stepIndex]}</span>
              </div>

              {/* タイマー */}
              <div className={`timer${running ? ' running' : ''}`}>
                <div className="time">{fmt(seconds)}</div>
                <div className="lbl">このステップのタイマー</div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                  <button
                    className={`btn ${running ? 'btn-soft' : 'btn-primary'}`}
                    style={{ minWidth: 120 }}
                    onClick={() => setRunning(r => !r)}
                  >
                    {running ? <><Pause size={16} /> 一時停止</> : <><Play size={16} /> スタート</>}
                  </button>
                  <button className="btn btn-ghost" onClick={() => { setSeconds(0); setRunning(false); }} title="リセット">
                    <RotateCcw size={17} />
                  </button>
                </div>
              </div>

              {/* 全ステップ一覧 */}
              <div className="divider" />
              <div style={{ opacity: 0.95 }}>
                {recipe.steps.map((s, i) => (
                  <div key={i} className={`step${i === stepIndex ? ' active' : ''}${i < stepIndex ? ' done' : ''}`}>
                    <span className="step-num">{i < stepIndex ? <Check size={15} /> : i + 1}</span>
                    <span className="step-text" style={{ fontSize: 14 }}>{s}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="sheet-foot" style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-outline" onClick={prev} disabled={stepIndex === 0 && !finished} style={{ opacity: stepIndex === 0 && !finished ? 0.4 : 1 }}>
            <ChevronLeft size={17} /> 前へ
          </button>
          {finished ? (
            <button className="btn btn-green" style={{ flex: 1 }} onClick={onClose}>
              <Check size={18} /> 閉じる
            </button>
          ) : (
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={next}>
              {stepIndex === total - 1 ? '完成にする' : '次のステップへ'}
              <ChevronRight size={17} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
