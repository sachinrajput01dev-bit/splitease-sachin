import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../axios/ax";
import { ssrExportNameKey } from "vite/module-runner";
import { toast } from "~/components/ui/toast";
import axios from "axios";
export default function useDeleteExpense() {
  const qc = useQueryClient()

  function showError(message: string, type: undefined | "failed" ) {
     toast.add({
       type: type ?? "sucess",
       description: message,
     });
   }

  const mutation = useMutation({
    mutationFn: async ({expenseId , groupId}:{expenseId:string, groupId:string}) => {
       await api.delete(`/expense/${groupId}/${expenseId}`)
    },

    onSuccess: (_data, variables) => {
        // Refresh expenses for this group
        qc.invalidateQueries({
          queryKey: ["groups", variables.groupId, "expenses"],
          refetchType:"active"
        });

        // Refresh user's expenses if this query exists
        qc.invalidateQueries({
          queryKey: ["current-user", "expenses"],
        });
      toast.add({
        type: "success",
       description:"successfully deleted"
    })
      },
      onError: (err) => {
           if (axios.isAxiosError(err)) {
             if (err.response?.status === 400) {
               return showError("no expense id found in param", "failed")
             }

             if (err.response?.status === 404) {
               return showError("expense not found", "failed");
             }

             if (err.response?.status === 402) {
               return showError("you have to be owner of group", "failed");
             }
           }

           showError("Internal Server Error", "failed");
         },

  })
  const onSubmit = ( {expenseId , groupId}:{expenseId:string , groupId:string}) => {
    mutation.mutate({expenseId , groupId})
  }
  return onSubmit
}
