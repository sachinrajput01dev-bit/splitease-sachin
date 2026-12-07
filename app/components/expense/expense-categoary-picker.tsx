"use client";

import { ToggleGroup, ToggleGroupItem } from "~/components/ui/toggle-group";
import {
  BedDouble,
  CalendarDays,
  Car,
  GraduationCap,
  House,
  Layers,
  PartyPopper,
  Plane,
  ShoppingBag,
  ShoppingBasket,
  Ticket,
  UtensilsCrossed,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react'
type ExpenseCategoryPickerProps = {
  value: ExpenseCategoryId;
  onChange: (categoryId: ExpenseCategoryId) => void;
};
export type ExpenseCategoryId =
  | 'food'
  | 'accommodation'
  | 'transport'
  | 'groceries'
  | 'activities'
  | 'shopping'
  | 'bills'
  | 'education'
  | 'other'

export type ExpenseCategory = {
  id: ExpenseCategoryId
  label: string
  icon: LucideIcon
}

export const expenseCategories: ExpenseCategory[] = [
  { id: 'food', label: 'Food & Dining', icon: UtensilsCrossed },
  { id: 'accommodation', label: 'Accommodation', icon: BedDouble },
  { id: 'transport', label: 'Transport', icon: Car },
  { id: 'groceries', label: 'Groceries', icon: ShoppingBasket },
  { id: 'activities', label: 'Activities & Fun', icon: Ticket },
  { id: 'shopping', label: 'Shopping', icon: ShoppingBag },
  { id: 'bills', label: 'Bills & Utilities', icon: Zap },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'other', label: 'General / Other', icon: Layers },
]
export function ExpenseCategoryPicker({
  value,
  onChange,
}: ExpenseCategoryPickerProps) {
  return (
    <ToggleGroup
      aria-label="Expense category"
      value={[value]}
      onValueChange={(values: string[]) => {
        const nextCategory = expenseCategories.find(
          (category) => category.id === values.at(-1),
        );
        if (nextCategory) onChange(nextCategory.id);
      }}
      className="grid w-full grid-cols-2 gap-2 sm:grid-cols-3"
    >
      {expenseCategories.map(({ id, label, icon: Icon }) => (
        <ToggleGroupItem
          key={id}
          value={id}
          variant="outline"
          className="h-9 w-full min-w-0 justify-start gap-2 rounded-xl px-3 text-xs"
        >
          <Icon data-icon="inline-start" />
          <span className="truncate">{label}</span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
