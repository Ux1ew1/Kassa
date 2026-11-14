import { useState } from "react";
import { OTHER_CATEGORY_ID } from "../../shared/menu-categories.js";

export default function AdminCategories({ categories, items, onSave, busy }) {
  const [editor, setEditor] = useState(null);
  const [removal, setRemoval] = useState(null);
  const [error, setError] = useState("");
  const counts = new Map();
  for (const item of items) counts.set(item.category, (counts.get(item.category) || 0) + 1);

  const save = async (changes, message) => {
    setError("");
    try {
      await onSave(changes, message);
      setEditor(null);
      setRemoval(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const saveName = (event) => {
    event.preventDefault();
    const name = editor.name.trim();
    if (!name) return;
    const id = editor.id || `category_${globalThis.crypto?.randomUUID?.() || `${Date.now()}_${Math.random().toString(36).slice(2)}`}`;
    const next = editor.id
      ? categories.map(category => category.id === id ? { id, name } : category)
      : [...categories, { id, name }];
    return save({ categories: next }, editor.id ? "Категория переименована." : "Категория создана.");
  };

  const move = (index, offset) => {
    const next = [...categories];
    const [category] = next.splice(index, 1);
    next.splice(index + offset, 0, category);
    return save({ categories: next }, "Порядок категорий сохранён.");
  };

  const remove = () => save({
    categories: categories.filter(category => category.id !== removal.id),
    categoryAssignments: items.filter(item => item.category === removal.id)
      .map(item => ({ itemId: item.id, categoryId: removal.destination })),
  }, "Категория удалена.");

  return (
    <details className="admin-menu-settings admin-categories">
      <summary>Категории</summary>
      <div className="admin-categories__content">
        <ul className="admin-categories__list">
          {categories.map(({ id, name }, index) => (
            <li key={id}>
              <div><strong>{name}</strong><small>Товаров: {counts.get(id) || 0}</small></div>
              <div className="admin-menu-switcher__actions">
                <button type="button" className="admin-action-button" aria-label={`Выше: ${name}`} disabled={index === 0 || !!editor || !!removal} onClick={() => move(index, -1)}>↑</button>
                <button type="button" className="admin-action-button" aria-label={`Ниже: ${name}`} disabled={index === categories.length - 1 || !!editor || !!removal} onClick={() => move(index, 1)}>↓</button>
                <button type="button" className="admin-action-button" aria-label={`Переименовать: ${name}`} onClick={() => { setEditor({ id, name }); setRemoval(null); setError(""); }}>Переименовать</button>
                {id !== OTHER_CATEGORY_ID && <button type="button" className="admin-action-button admin-action-button--danger" aria-label={`Удалить категорию: ${name}`} onClick={() => { setRemoval({ id, name, destination: "" }); setEditor(null); setError(""); }}>Удалить</button>}
              </div>
            </li>
          ))}
        </ul>
        {error && <p role="alert" className="management-notice">{error}</p>}
        {editor && <form className="admin-category-form" onSubmit={saveName}>
          <label className="admin-field">
            <span className="admin-field__label">Название категории</span>
            <input autoFocus className="admin-input" required maxLength={60} value={editor.name} onChange={event => setEditor({ ...editor, name: event.target.value })} />
          </label>
          <div className="admin-menu-switcher__actions">
            <button type="submit" className="admin-action-button admin-action-button--accent" disabled={busy || !editor.name.trim()}>{editor.id ? "Сохранить название" : "Создать"}</button>
            <button type="button" className="admin-action-button" onClick={() => { setEditor(null); setError(""); }}>Отмена</button>
          </div>
        </form>}
        {removal && <section className="admin-category-form" aria-label="Удаление категории">
          <p>Удалить «{removal.name}»? Товаров в категории: {counts.get(removal.id) || 0}.</p>
          {counts.get(removal.id) > 0 && <label className="admin-field">
            <span className="admin-field__label">Перенести товары в</span>
            <select className="admin-input" value={removal.destination} onChange={event => setRemoval({ ...removal, destination: event.target.value })}>
              <option value="">Выберите категорию</option>
              {categories.filter(({ id }) => id !== removal.id).map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>}
          <div className="admin-menu-switcher__actions">
            <button type="button" className="admin-action-button admin-action-button--danger" disabled={busy || (counts.has(removal.id) && !removal.destination)} onClick={remove}>Удалить категорию</button>
            <button type="button" className="admin-action-button" onClick={() => { setRemoval(null); setError(""); }}>Отмена</button>
          </div>
        </section>}
        {!editor && !removal && <button type="button" className="admin-action-button admin-action-button--accent" onClick={() => { setEditor({ id: "", name: "" }); setError(""); }}>Добавить категорию</button>}
      </div>
    </details>
  );
}
