"use client";
import { useEffect, useId } from "react";
import { Button } from "../ui/button";
import {
  Dialog, DialogClose, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle,
} from "../ui/dialog";
import {
  Field, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet,
} from "../ui/field";
import { Input } from "../ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../ui/select";
import { ExpenseCategoryPicker } from "./expense-categoary-picker";
import type { Expense } from "../group-detail/expense-tab";
import useGroups from "../../../tanstack-getters/group";
import useUser from "../../../tanstack-getters/user";
import useUpdateExpense, { toEditDefaults } from "../../../api-functions/update-expense";

const EDIT_EXPENSE_FORM_ID = "edit-expense-form";

type EditExpenseDialogProps = {
  expense: Expense | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function EditExpenseDialog({ expense, open, onOpenChange }: EditExpenseDialogProps) {
  const { data: groups = [] } = useGroups();
  const { data: user } = useUser();
 const formId = useId();
  const {
    onSubmit, register, watch, setValue, reset, isPending,
    formState: { errors, isDirty },
  } = useUpdateExpense(expense, () => onOpenChange(false));

  useEffect(() => {
    if (open) reset(toEditDefaults(expense));
  }, [open, expense?._id, reset]);

  const members = groups.find((g) => g.group._id === expense?.group)?.members ?? [];
  const payerItems = members.map((m) => ({
    value: m.user._id,
    label: m.user._id === user?._id ? `${m.user.name} (You)` : m.user.name,
  }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] gap-5 overflow-y-auto rounded-2xl p-5 sm:max-w-lg">
        <DialogHeader className="pr-8">
          <DialogTitle>Edit Expense</DialogTitle>
          <DialogDescription>
            Change the details. The group and the split stay the same.
          </DialogDescription>
        </DialogHeader>

        <form id={formId} onSubmit={onSubmit} noValidate>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={errors.description ? true : undefined}>
                <FieldLabel htmlFor="edit-expense-title">Description</FieldLabel>
                <Input
                  id="edit-expense-title"
                  {...register("description")}
                  placeholder="e.g. Dinner, Airbnb, Groceries"
                  aria-invalid={errors.description ? true : undefined}
                  autoComplete="off"
                />
                {errors.description && <FieldError>{errors.description.message}</FieldError>}
              </Field>

              <Field data-invalid={errors.amount ? true : undefined}>
                <FieldLabel htmlFor="edit-expense-amount">Amount (₹)</FieldLabel>
                <Input
                  id="edit-expense-amount"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  {...register("amount", { valueAsNumber: true })}
                  aria-invalid={errors.amount ? true : undefined}
                />
                {errors.amount && <FieldError>{errors.amount.message}</FieldError>}
              </Field>
            </div>

            <FieldSet>
              <FieldLegend variant="label">Category</FieldLegend>
              <ExpenseCategoryPicker
                value={watch("category")}
                onChange={(category) =>
                  setValue("category", category, { shouldDirty: true })
                }
              />
            </FieldSet>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={errors.paidBy ? true : undefined}>
                <FieldLabel htmlFor="edit-expense-paid-by">Paid by</FieldLabel>
                <Select
                  items={payerItems}
                  value={watch("paidBy")}
                  onValueChange={(value) => {
                    if (value) setValue("paidBy", value, { shouldDirty: true, shouldValidate: true });
                  }}
                >
                  <SelectTrigger id="edit-expense-paid-by" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {payerItems.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.paidBy && <FieldError>{errors.paidBy.message}</FieldError>}
              </Field>

              <Field data-invalid={errors.paidAt ? true : undefined}>
                <FieldLabel htmlFor="edit-expense-date">Date</FieldLabel>
                <Input id="edit-expense-date" type="date" {...register("paidAt")} />
                {errors.paidAt && <FieldError>{errors.paidAt.message}</FieldError>}
              </Field>
            </div>

            {errors.root && <FieldError>{errors.root.message}</FieldError>}
          </FieldGroup>
        </form>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" className="h-10 rounded-xl" />}>
            Cancel
          </DialogClose>
          <Button
            type="submit"
            form={formId}
            disabled={isPending || !isDirty}
            className="h-10 rounded-xl"
          >
            {isPending ? "Saving..." : "Save changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}