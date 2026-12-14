import axios from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../axios/ax";
import { toast } from "~/components/ui/toast";
import { type Expense } from "~/components/group-detail/expense-tab";
import { type ExpenseCategoryId } from "~/components/expense/expense-categoary-picker";
export const updateExpenseSchema = z.object({
  description: z.string().trim().min(1, "Add a short description").max(120),
  amount: z
    .number({ error: "Enter an amount" })
    .positive("Enter an amount greater than 0"),
  paidAt: z.string().min(1, "Pick a date"), // yyyy-mm-dd
  paidBy: z.string().regex(/^[0-9a-fA-F]{24}$/, "Choose who paid"),
  category: z.custom<ExpenseCategoryId>(
    (v) => typeof v === "string" && v.length > 0,
  ),
});
export type UpdateExpenseBody = z.infer<typeof updateExpenseSchema>;

export function toEditDefaults(expense: Expense | null): UpdateExpenseBody {
  return {
    description: expense?.description ?? "",
    amount: expense?.amount ?? 0,
    paidAt: expense ? new Date(expense.paidAt).toLocaleDateString("en-CA") : "",
    paidBy: expense?.paidBy ?? "",
    category: expense?.category ?? "other",
  };
}

export default function useUpdateExpense(
  expense: Expense | null,
  onDone?: () => void,
) {
  const qc = useQueryClient();
  const { setError, ...form } = useForm<UpdateExpenseBody>({
    resolver: zodResolver(updateExpenseSchema),
    defaultValues: toEditDefaults(expense),
  });

  const mutation = useMutation({
    mutationFn: async (body: UpdateExpenseBody) => {
      if (!expense) throw new Error("No expense selected");
      console.log(body)
      const { data } = await api.patch<Expense>(
        `/expense/${expense.group}/${expense._id}`,
        body,
       
      );
      return data; // updated expense, paidBy populated
    },
    onSuccess: (updated) => {
      // key must match useExpenses: ["expenses", groupId]
      // qc.setQueryData<Expense[]>(["expenses", updated.group], (old) =>
      //   old?.map((e) => (e._id === updated._id ? updated : e)),
      // );
      qc.invalidateQueries({ queryKey: ["groups",expense?.group , "expenses"] });
      onDone?.();
    },
    onError: (err) => {
      let message = "Internal Server Error";
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        if (status === 400) message = "Validation failed, check the fields";
        else if (status === 403) message = "Only the payer or group owner can edit this";
        else if (status === 404) message = "This expense no longer exists";
      }
      setError("root", { type: "server", message });
      toast.add({ type: "warning", description: message });
    },
  });

  const onSubmit = form.handleSubmit((body) => mutation.mutate(body));
  return { onSubmit, isPending: mutation.isPending, setError, ...form };
}