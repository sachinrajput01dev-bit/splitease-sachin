

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";

import { Button } from "~/components/ui/button";
import {  QuestionMark } from "lucide-react";
import useExpenses from "../../../tanstack-getters/expense";
import { expenseCategories, type ExpenseCategoryId } from "../expense/expense-categoary-picker";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { CircleHelp, Pencil, Trash2 } from "lucide-react";
import useDeleteExpense from "../../../api-functions/delete-expense";
import { useState } from "react";
import { EditExpenseDialog } from "../expense/update-expense-dialog";
import type { Expense } from "../../../types/expense";
import { ConvertorInWhole } from "../../../backend/utils/converInWhole";
// outside the component, built once
const categoryById = Object.fromEntries(expenseCategories.map((c) => [c.id, c]));
const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
interface ExpensesTabProps {
  memberNameById:Map<string,string>
  groupId: string
  onEdit: (expense: Expense) => void;
  onDelete: (expenseId: string) => void;
}

export default function ExpensesTab({
  memberNameById,
  groupId , 
  onEdit,
  onDelete,
}: ExpensesTabProps) {
  const {data:expenses , isError , isPending} = useExpenses(groupId)
  const onSubmit = useDeleteExpense(  )
  const [edit , setEdit] = useState<boolean>(false)
  const [currentEditingExpense  , setCurrentEditingExpense] = useState<Expense | null>(null)
  if(isPending || isError) return <div>Loading....</div>
  console.log(currentEditingExpense)
  return (
    <Card className="flex flex-col min-h-0 h-full overflow-y-auto">
      <CardHeader className="md:shrink-0 overflow-y-auto">
        <CardTitle>All expenses</CardTitle>
        <CardDescription>
          Every expense recorded in this group.
        </CardDescription>
      </CardHeader>

      <CardContent className="md:overflow-y-auto flex-1 min-h-0">
        {expenses.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No expenses yet.
          </p>
        ) : (
          <ul className="divide-y">
            {expenses.map((expense) => {
              const Icon = categoryById[expense.category]?.icon ?? CircleHelp;
            
              return (
                <li
                  key={expense._id}
                  className="flex items-center justify-between gap-3 py-4"
                >
                  <Avatar>
                    <AvatarFallback>
                      <Icon className="size-4" />
                    </AvatarFallback>
                  </Avatar>
            
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{expense.description}</p>
            
                    <p className="text-xs text-muted-foreground">
                      {new Date(expense.paidAt).toLocaleDateString()} · Paid by{" "}
                      {memberNameById.get(expense.paidBy) ?? "Unknown"}
                     {" "} · Split Between {expense.splits.length} 
                    </p>
            
                    <p className="mt-1 text-sm font-semibold">{ConvertorInWhole(expense.amount)}</p>
                  </div>
            
                  <div className="flex shrink-0 items-center gap-2">
                    {
                      currentEditingExpense && 
                      <EditExpenseDialog expense={currentEditingExpense} open={edit} onOpenChange={setEdit} />
                    }
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => { setCurrentEditingExpense(expense);  setEdit(true)}}
                      aria-label="Edit expense"
                    >
                      <Pencil className="size-4" />
                    </Button>
            
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={() => onSubmit({expenseId:expense._id ,groupId:expense.group})}
                      aria-label="Delete expense"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}