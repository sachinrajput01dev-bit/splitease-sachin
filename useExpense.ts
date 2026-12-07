import { useContext } from "react";
import { ExpenseContext } from "./expenseProvider";
export default function useExpense() {
  const ctx = useContext(ExpenseContext) 
  if(!ctx) throw new Error("expense context")
  return ctx
}