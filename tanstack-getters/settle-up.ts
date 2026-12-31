import { useQuery } from "@tanstack/react-query";
import { api } from "../axios/ax";
import type { Suggestion } from "../types/suggestion";
import type { SettlementHistory } from "../types/settlement-history";
export default function useSettlementHistory(groupId?: string) {
  return useQuery({
    queryKey: ["groups", `${groupId}`, "settlement-history"],
    queryFn: () =>
      api
        .get<SettlementHistory[]>("/get-group-settlement-history", { params: { groupId: groupId } })
        .then((res) => res.data),
    retry: false,
    staleTime: 5 * 60 * 1000,
    enabled: !!groupId,
  });
}