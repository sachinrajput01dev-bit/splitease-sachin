import { useQuery } from "@tanstack/react-query";
import { api } from "../axios/ax";
import type { Suggestion } from "../types/suggestion";
export default function useSuggestion(groupId?: string) {
  return useQuery({
    queryKey: ["groups", `${groupId}`, "settlement-suggestion"],
    queryFn: () =>
      api
        .get<Suggestion[]>("/get-group-settlement-suggestion", { params: { groupId: groupId } })
        .then((res) => res.data),
    retry: false,
    staleTime: 5 * 60 * 1000,
    enabled: !!groupId,
  });
}