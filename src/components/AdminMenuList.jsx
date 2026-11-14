/**
 * Admin menu list component.
 */
import { DEFAULT_CATEGORIES } from "../../shared/menu-categories.js";
import "./AdminMenuList.css";

/**
 * Renders the admin menu items list.
 * @param {Object} props - Component props.
 * @param {Array} props.items - Menu items.
 * @param {Function} props.onToggle - Toggle visibility handler.
 * @param {Function} props.onEdit - Edit handler.
 * @param {Function} props.onDelete - Delete handler.
 * @returns {JSX.Element} Admin menu list.
 */
function AdminMenuList({ items, categories = DEFAULT_CATEGORIES, selectedItems, onSelect, onToggle, onEdit, onDelete, emptyMessage }) {
  if (items.length === 0) {
    return (
      <div className="admin-menu">
        <div className="admin-placeholder">
          {emptyMessage || 'Меню пока пустое. Добавьте первую позицию.'}
        </div>
      </div>
    );
  }

  const categoryNames = new Map(categories.map(({ id, name }) => [id, name]));

  return (
    <div className="admin-menu">
      {items.map((item) => (
        <div
          key={item.id}
          className={`admin-item${item.show ? "" : " admin-item--inactive"}`}
        >
          <div className="admin-item__info">
            <label className="admin-item__name admin-item__select">
              <input type="checkbox" checked={selectedItems.has(item.id)} onChange={() => onSelect(item.id)} aria-label={`Выбрать: ${item.name}`} />
              {item.name}
            </label>
            <span className="admin-item__price">{item.price} руб.</span>
            <span className="admin-item__category">
              Категория: {categoryNames.get(item.category)}
            </span>
            <span className="admin-item__status">
              {item.show ? "Активно" : "Скрыто"}
            </span>
          </div>
          <div className="admin-item__actions">
            <button
              className="admin-item__button"
              onClick={() => onToggle(item.id)}
              aria-label={`${item.show ? 'Скрыть' : 'Показать'}: ${item.name}`}
              type="button"
            >
              {item.show ? "Скрыть" : "Показать"}
            </button>
            <button
              className="admin-item__button"
              onClick={() => onEdit(item)}
              aria-label={`Изменить: ${item.name}`}
              type="button"
            >
              Изменить
            </button>
            <button
              className="admin-item__button admin-item__button--danger"
              onClick={() => onDelete(item.id)}
              aria-label={`Удалить: ${item.name}`}
              type="button"
            >
              Удалить
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default AdminMenuList;
