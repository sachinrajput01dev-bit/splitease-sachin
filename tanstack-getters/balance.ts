import { useQuery } from "@tanstack/react-query";
import type { Expense } from "../types/expense";
import { api } from "../axios/ax";
import type { balance } from "../types/balance";
export default function useBalance(groupId?: string) {
  return useQuery({
    queryKey: ["groups", `${groupId}`, "balance"],
    queryFn: () =>
      api
        .get<balance[]>("/get-group-balance", { params: { groupId: groupId } })
        .then((res) => res.data),
    retry: false,
    staleTime: 5 * 60 * 1000,
    enabled: !!groupId,
  });
}
