import { useQuery } from "@tanstack/react-query";
import { api } from "../axios/ax";
import type { GroupWithMembers } from "../types/group";


export default function useGroups() {
  return useQuery({
    queryKey: ["current-user", "groups"],
    queryFn:()=>api.get<GroupWithMembers[]>("/user-groups").then((res)=>res.data),
   staleTime:0, 
   
  })
}