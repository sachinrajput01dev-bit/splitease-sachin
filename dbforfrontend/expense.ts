import type { ExpenseDraft } from "~/components/expense/add-new-expense-dialog";
import { type ExpenseCategoryId } from "~/components/expense/expense-categoary-picker";
import { getDb } from "./db";
import type { SplitInputs, SplitMethod } from "~/components/expense/split";
export type Expense = {
  id: string;
  paidById: string;
  groupId: string;
  amount: Number;
  splitMethod:SplitMethod 
  categoryId: ExpenseCategoryId;
 date: String;
};
export type ExpenseMember = {
  id: string;
  expenseId: string;
  userId: string;
  amount: number;
};
export type SettleUp = {
  id: string;
  from: string;
  to: string;
  amount: number;
  dateOfSettleMent: string;
};
export async function CreateExpense(data:ExpenseDraft) {
 console.log(data, "this is the draft") 
 const {  participantIds , splitInputs  , ...rest} = data
 const insertedExpenseToBe = {id:crypto.randomUUID() , ...rest  , amount:Number(rest.amount)}
  const db = await getDb() 
  await db.add("expense", insertedExpenseToBe) 
  await CreateExpenseMembers(splitInputs,insertedExpenseToBe.id) 
  return insertedExpenseToBe 
 }
export async function CreateExpenseMembers(splitInputs: SplitInputs  , expenseId:string) {
  const db = await getDb()
const k =  Object.keys(splitInputs) 
  await Promise.all(k.map((id) => db.add("expenseMembers", {
    expenseId, id: crypto.randomUUID(), userId: id, amount: Number(splitInputs
      [id])
  })))
}
export async function getExpenses(groupId:string) {
  if (!groupId) return null;
 const db =await getDb()
 const expenses = await db.getAllFromIndex("expense", "groupId" , groupId)
 console.log("all expenses in this group" , expenses)
 return expenses as Expense []
 }

 export async function getMemberBalances(groupId: string) {
   if (!groupId) return [];
   const db = await getDb();
 
   const expenses = await db.getAllFromIndex("expense", "groupId", groupId);
   console.log(expenses  , "this is the expenses")
   const memberRows = (
     await Promise.all(
       expenses.map((e) => db.getAllFromIndex("expenseMembers", "expenseId", e.id)),
     )
   ).flat();
 console.log("this is the members row " , memberRows)
   const owed = new Map<string, number>();
   for (const m of memberRows) {
     owed.set(m.userId, (owed.get(m.userId) ?? 0) + m.amount);
   }
 
   const users = await Promise.all(
     [...owed.keys()].map((id) => db.get("users", id)),
   );
  console.log(users) 
    const result =  users.flatMap((u) =>
     u ? [{ ...u, balanceAmount: owed.get(u.id) ?? 0 }] : [],
   );
    console.log("result in getMembers" , result)
    return result
 }