import { useState } from 'react';
import { useMenu } from './hooks/useMenu';
import { DAYS, SERVING_OPTIONS } from './lib/meal';

import WeekView from './components/WeekView';
import NutritionTab from './components/NutritionTab';
import ShoppingListTab from './components/ShoppingListTab';
import RecipeDetail from './components/RecipeDetail';
import CookingMode from './components/CookingMode';
import RecipePicker from './components/RecipePicker';
import AddRecipeModal from './components/AddRecipeModal';

import { Plus } from 'lucide-react';

const TABS = [
  { key: 'week',      icon: '📅', label: '今週' },
  { key: 'nutrition', icon: '🥗', label: '栄養' },
  { key: 'shopping',  icon: '🛒', label: '買い物' },
];

export default function App() {
  const menuState = useMenu();
  const { menu, servings, setServings } = menuState;

  const [tab, setTab] = useState('week');

  // モーダル状態
  const [detailDay, setDetailDay]   = useState(null);   // レシピ詳細を表示する曜日
  const [cookingRecipe, setCooking] = useState(null);   // 作り方モードのレシピ
  const [pickerDay, setPickerDay]   = useState(null);   // レシピ選択中の曜日
  const [addOpen, setAddOpen]       = useState(false);

  const filledCount = DAYS.filter(d => menu[d]).length;

  return (
    <div className="app">
      {/* ヘッダー */}
      <header className="app-header">
        <div className="app-title">
          <span className="logo">🍳</span>
          <div>
            <div>外園家の献立</div>
            <div className="sub">今週 {filledCount}/7 日 決まっています</div>
          </div>
        </div>
        <label className="serving-select" title="何人前で作るか">
          👥
          <select value={servings} onChange={e => setServings(Number(e.target.value))}>
            {SERVING_OPTIONS.map(n => <option key={n} value={n}>{n}人前</option>)}
          </select>
        </label>
      </header>

      {/* コンテンツ */}
      <main className="main">
        {tab === 'week' && (
          <WeekView
            {...menuState}
            onOpenDetail={(day) => setDetailDay(day)}
            onPickRecipe={(day) => setPickerDay(day)}
          />
        )}
        {tab === 'nutrition' && <NutritionTab menu={menu} />}
        {tab === 'shopping' && (
          <ShoppingListTab
            menu={menu}
            servings={servings}
            checkedIngredients={menuState.checkedIngredients}
            setCheckedIngredients={menuState.setCheckedIngredients}
          />
        )}
      </main>

      {/* 追加ボタン（買い物タブ以外で表示） */}
      {tab !== 'shopping' && (
        <button className="fab" onClick={() => setAddOpen(true)} title="レシピを追加" aria-label="レシピを追加">
          <Plus size={26} />
        </button>
      )}

      {/* 下部タブナビ */}
      <nav className="bottom-nav">
        {TABS.map(t => (
          <button
            key={t.key}
            className={`nav-tab${tab === t.key ? ' active' : ''}`}
            onClick={() => setTab(t.key)}
            aria-label={t.label}
          >
            <span className="ico">{t.icon}</span>
            {t.label}
            {t.key === 'week' && filledCount < 7 && <span className="count">{filledCount}/7</span>}
          </button>
        ))}
      </nav>

      {/* ── モーダル ── */}
      <RecipeDetail
        recipe={detailDay ? menu[detailDay] : null}
        day={detailDay}
        servings={servings}
        onClose={() => setDetailDay(null)}
        onCook={(r) => { setDetailDay(null); setCooking(r); }}
        onChange={(day) => { setDetailDay(null); setPickerDay(day); }}
      />

      <CookingMode
        recipe={cookingRecipe}
        onClose={() => setCooking(null)}
      />

      <RecipePicker
        isOpen={!!pickerDay}
        day={pickerDay}
        recipes={menuState.recipes}
        currentRecipeId={pickerDay ? menu[pickerDay]?.id : null}
        onSelect={(id) => { menuState.mergeRecipeToDay(pickerDay, id); setPickerDay(null); }}
        onClose={() => setPickerDay(null)}
      />

      <AddRecipeModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={menuState.addCustomRecipe}
      />
    </div>
  );
}
