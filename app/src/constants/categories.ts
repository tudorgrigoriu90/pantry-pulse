import type { ProductCategory } from '@/types/models';

export interface CategoryMeta {
  key: ProductCategory;
  /** English label (v1.0). i18n comes in v1.1+ per PRD US-071. */
  label: string;
  emoji: string;
}

export const CATEGORY_META: Record<ProductCategory, CategoryMeta> = {
  dairy: { key: 'dairy', label: 'Dairy', emoji: '🥛' },
  meat: { key: 'meat', label: 'Meat', emoji: '🥩' },
  produce: { key: 'produce', label: 'Fruit & Veg', emoji: '🥦' },
  canned: { key: 'canned', label: 'Canned', emoji: '🥫' },
  spices: { key: 'spices', label: 'Spices', emoji: '🧂' },
  beverages: { key: 'beverages', label: 'Beverages', emoji: '🧃' },
  medicine: { key: 'medicine', label: 'Medicine', emoji: '💊' },
  other: { key: 'other', label: 'Other', emoji: '📦' },
};

/**
 * Maps an Open Food Facts category tag to one of our categories. OFF returns
 * tags like "en:dairies", "en:meats". Best-effort; falls back to 'other'.
 */
export function categoryFromOpenFoodFacts(tags: string[] | undefined): ProductCategory {
  if (!tags) return 'other';
  const joined = tags.join(' ').toLowerCase();
  if (/dairy|dairies|milk|cheese|yogurt|yoghurt/.test(joined)) return 'dairy';
  if (/meat|poultry|beef|pork|chicken|fish|seafood/.test(joined)) return 'meat';
  if (/fruit|vegetable|produce/.test(joined)) return 'produce';
  if (/canned|tinned|preserves/.test(joined)) return 'canned';
  if (/spice|condiment|seasoning|sauce/.test(joined)) return 'spices';
  if (/beverage|drink|water|juice|soda/.test(joined)) return 'beverages';
  return 'other';
}
