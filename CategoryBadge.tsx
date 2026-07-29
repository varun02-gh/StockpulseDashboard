import type { Category } from "../types/categories";
import { CATEGORY_META, ALL_CATEGORIES } from "../types/categories";

interface BadgeProps {
  category: Category;
  compact?: boolean;
}

// export function CategoryBadge({ category, compact }: BadgeProps) {
//   const meta = CATEGORY_META[category];
//   if (compact) {
//     return (
//       <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-xs font-medium ${meta.color} ${meta.text} ${meta.border}`}>
//         <span>{meta.emoji}</span>
//         <span className="hidden xl:inline">{category}</span>
//       </span>
//     );
//   }
//   return (
//     <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-xs font-medium ${meta.color} ${meta.text} ${meta.border}`}>
//       {meta.emoji} {category}
//     </span>
//   );

// }
export function CategoryBadge({ category, compact }: BadgeProps) {
  const meta = CATEGORY_META[category];
  const classes = `inline-flex items-center ${compact ? "gap-1 px-1.5" : "gap-1.5 px-2"} py-0.5 rounded border text-xs font-medium ${meta.color} ${meta.text} ${meta.border}`;
  return (
    <span className={classes}>
      <span>{meta.emoji}</span>
      {compact ? <span className="hidden xl:inline">{category}</span> : category}
    </span>
  );
}

// Dropdown to manually reassign a category
interface PickerProps {
  current: Category;
  onChange: (c: Category) => void;
}

// export const COmpactCategoryPicker = ({ current, onChange }: PickerProps) => (

export function CategoryPicker({ current, onChange }: PickerProps) {
  return (
    <select
      value={current}
      onChange={(e) => onChange(e.target.value as Category)}
      onClick={(e) => e.stopPropagation()}
      className="text-xs bg-slate-800 border border-slate-600 rounded px-1 py-0.5 text-slate-300 focus:outline-none focus:border-violet-500"
    >
      {ALL_CATEGORIES.map((c) => (
        <option key={c} value={c}>{CATEGORY_META[c].emoji} {c}</option>
      ))}
    </select>
  );
}
