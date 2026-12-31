import { useQuery } from "@tanstack/react-query";
import type { Expense } from "../types/expense";
import { api } from "../axios/ax";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
export default function useExpenses(groupId:string) {
 const query =  useQuery({
    queryKey:["groups" ,`${groupId}` , "expenses"],
    queryFn:()=>api.get<Expense[]>("/get-group-expenses",{params:{groupId:groupId}}).then((res)=>res.data),
    retry:false,
    staleTime: 5 * 60 * 1000, 
    enabled:!!groupId
    
  }) 
  useEffect(() => {
   if(query.isSuccess) return  console.log("query run and succeded")
   console.log("query run and didnt succeded")
 } ,[query.isSuccess])
  return query 
}