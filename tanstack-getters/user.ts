import { useQuery , queryOptions } from "@tanstack/react-query";
import { api } from "../axios/ax";
import type { User } from "../types/user";
// queries/user.ts
export const userQueryOptions = queryOptions({
  queryKey: ["current-user"],
  queryFn: async () => {
    try {
      return (await api.get<User>("/get-session")).data ?? null;
    } catch (e: any) {
      if (e?.response?.status === 401) return null;
      throw e;
    }
    
  },
  refetchInterval:60 * 1000 , 
  staleTime: 60 * 1000 ,
  retry: false,
});
export default function useUser() {
  return useQuery(userQueryOptions) 
 }
