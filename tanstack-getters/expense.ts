import { useQuery } from "@tanstack/react-query";
import { type Expense } from "~/components/group-detail/expense-tab";
import { api } from "../axios/ax";
export default function useExpenses(groupId:string) {
  return useQuery({
    queryKey:["groups" ,`${groupId}` , "expenses"],
    queryFn:()=>api.get<Expense[]>("/get-group-expenses",{params:{groupId:groupId}}).then((res)=>res.data),
    retry:false,
    staleTime: 5 * 60 * 1000, 
    enabled:!!groupId
  }) 
}