export const DEFAULT_CATEGORIES = [
  { id: "напитки", name: "Напитки" },
  { id: "еда", name: "Еда" },
  { id: "алкоголь", name: "Алкоголь" },
  { id: "остальное", name: "Остальное" },
];

export const OTHER_CATEGORY_ID = "остальное";

const aliases = new Map([
  ["drink", "напитки"], ["drinks", "напитки"],
  ["food", "еда"],
  ["alcohol", "алкоголь"], ["alcoholic", "алкоголь"],
  ["other", OTHER_CATEGORY_ID], ["misc", OTHER_CATEGORY_ID], ["другое", OTHER_CATEGORY_ID],
]);

export function resolveCategoryId(value, categoryIds) {
  if (typeof value !== "string") return undefined;
  if (categoryIds.has(value)) return value;

  const label = value.trim().toLowerCase();
  const id = aliases.get(label) || label;
  return categoryIds.has(id) ? id : undefined;
}
