import axios from "axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../axios/ax";
import { toast } from "~/components/ui/toast";

export function showError(err: unknown) {
  const message = axios.isAxiosError(err)
    ? (err.response?.data?.message ?? "Unable to reach the server")
    : "Something went wrong";

  toast.add({ type: "warning", description: message });
}

export function showSuccess(message: string) {
  toast.add({ type: "success", description: message });
}

function useRefreshSettlements(groupId: string) {
  const qc = useQueryClient();

  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: ["groups", groupId, "settlement-suggestion"] }),
      qc.invalidateQueries({ queryKey: ["groups", groupId, "settlement-history"] }),
    ]);
}

export function useReportSettlement(groupId: string) {
  const refresh = useRefreshSettlements(groupId);

  return useMutation({
    mutationFn: async (body: { to: string; amount: number }) => {
      const { data } = await api.post("/report-settlement", body, {
        params: { groupId },
      });
      return data;
    },
    onSuccess: () => showSuccess("Payment reported"),
    onError: showError,
    onSettled: refresh,
  });
}

function useResolveSettlement(groupId: string, url: string) {
  const refresh = useRefreshSettlements(groupId);

  return useMutation({
    mutationFn: async (settlementId: string) => {
      const { data } = await api.patch(url, null, { params: { settlementId } });
      return data;
    },
    onSuccess: (data) => showSuccess(data.message),
    onError: showError,
    onSettled: refresh,
  });
}

export const useConfirmSettlement = (groupId: string) =>
  useResolveSettlement(groupId, "/confirm-settlement");

export const useRejectSettlement = (groupId: string) =>
  useResolveSettlement(groupId, "/reject-settlement");