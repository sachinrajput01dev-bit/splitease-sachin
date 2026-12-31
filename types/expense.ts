import type { LucideIcon } from "lucide-react"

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
export type Splits = {
  user: string, 
  amount:string
}
export type Expense = {
  _id: string;
  description: string;
  amount: number;
  date: string;
  group: string;
  paidBy: string;
  paidAt: string,
  category:ExpenseCategoryId
  createdAt: string, 
  updatedAt:string
  splits:Splits[]
};

