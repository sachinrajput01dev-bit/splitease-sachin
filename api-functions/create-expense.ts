import axios from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../axios/ax";
import { toast } from "~/components/ui/toast";
import useUser from "../tanstack-getters/user";

// Expense categories
export const EXPENSE_CATEGORIES = [
  "food",
  "accommodation",
  "transport",
  "groceries",
  "activities",
  "shopping",
  "bills",
  "education",
  "other",
] as const;

export const createExpneseSplit = z.object({
  user: z.string(),
  amount: z.number(),
});
export const createExpenseSchema = z
  .object({
    description: z.string().min(2, "Please provide a description to expense"),
    amount: z.number().positive("Amount must be greater than zero"),
    paidBy: z.string(),
    group: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid group ID"),
    category: z.enum(EXPENSE_CATEGORIES),
    paidAt: z.string(),
    splits: z.array(createExpneseSplit).min(1, "Enter at least one share"),
  })
  .superRefine((data, ctx) => {
    const ids = data.splits.map((s) => s.user);
    const set = new Set(ids);
    if (ids.length !== set.size) {
      ctx.addIssue({
        code: "custom",
        path: ["splits"],
        message: "A user can appear only once",
      });
    }
  });
// Zod schema

export type CreateExpenseBody = z.infer<typeof createExpenseSchema>;

export default function useCreateExpense(onDone?: () => void) {
  const qc = useQueryClient();
  const { data: user } = useUser();
  const { setError, ...form } = useForm<CreateExpenseBody>({
    resolver: zodResolver(createExpenseSchema),

    defaultValues: {
      amount: 0,
      group: "",
      category: "food",
      paidBy: user?._id,
      paidAt: new Date().toISOString().slice(0, 10),
      splits: [],
    },
  });

  function showError(message: string, type: string) {
    setError("root", { type, message });
    toast.add({
      type: "warning",
      description: message,
    });
  }

  const mutation = useMutation({
    mutationFn: async (body: CreateExpenseBody) => {
      const { data } = await api.post("/create-expense", body);
      return data;
    },

    onSuccess: (_data, variables) => {
      // Refresh expenses for this group
       Promise.all([

        qc.invalidateQueries({
           queryKey: ["groups", variables.group, "expenses"],
           refetchType: "active",
         }),
         qc.invalidateQueries({
        queryKey:["groups" , variables.group , "balance"], refetchType:"active"
        }), 
       qc.invalidateQueries({
         queryKey:["groups" , variables.group , "settlement-suggestion"]
       })  
      ])    
      // Refresh user's expenses if this query exists
      qc.invalidateQueries({
        queryKey: ["current-user", "expenses"],
      });

      onDone?.();
    },

    onError: (err) => {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 400) {
          return setError("root", {
            type: "validation_failed",
            message: "Validation failed, check the fields and retry",
          });
        }

        if (err.response?.status === 404) {
          return showError("User or group not found", "resource_not_found");
        }

        if (err.response?.status === 409) {
          return showError("Unable to create this expense", "expense_conflict");
        }
      }

      showError("Internal Server Error", "internal_error");
    },
  });

  const onSubmit = form.handleSubmit((body) => {
    mutation.mutate(body);
  });

  return {
    onSubmit,
    isPending: mutation.isPending,
    setError,
    ...form,
  };
}
