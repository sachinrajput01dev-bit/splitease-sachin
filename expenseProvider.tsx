import { createContext, useCallback, useContext, useState } from "react";
import { CreateExpense, getExpenses, getMemberBalances, type Expense } from "./dbforfrontend/expense";
import type { ExpenseDraft } from "~/components/expense/add-new-expense-dialog";
import { type safeUser } from "./dbforfrontend/user";
export type expenseCtx =  {
  expense: Expense[]
  addExpense: (data: ExpenseDraft) => void;
  getExpense:(groupId:string)=>void
  balance :balanceUser[]
  getBalancedUsers:(groupId:string)=> void
}
 type balanceUser = safeUser & {balanceAmount:Number}
export const ExpenseContext = createContext<expenseCtx | null>(null)
export default function ExpenseProvider({children}) {
  const [expense  , setExpense]  = useState<Expense[]>([])
  const [balance, setBalance] = useState <balanceUser[]> ([])
  const addExpense = useCallback(async(data:ExpenseDraft) => {
   const result = await CreateExpense(data) 
    if (result) {
     setExpense((prev)=>[...prev ,result ])
   }
   await getBalancedUsers(result.groupId)
  } ,  [])
  const getExpense = useCallback(async (groupId: string) => {
    const localExpense = await getExpenses(groupId);
    if (localExpense) {
      setExpense(localExpense)
    }
  },[])
  const getBalancedUsers = useCallback(async (groupId: string) => {
    const localbalanceUser = await getMemberBalances(groupId) 
    if (localbalanceUser) {
     setBalance(localbalanceUser) 
    } 
  },[])
  return <ExpenseContext.Provider value={{ expense, addExpense, getExpense  , getBalancedUsers , balance}} > 
   {children}
 </ExpenseContext.Provider>
}