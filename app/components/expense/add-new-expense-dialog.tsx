"use client";
import { type Group, type GroupWithMembers } from "../../../types/group";
import { useEffect, useState, type FormEvent } from "react";
import { ParticipantPicker } from "./participant-picker";
import { ExpenseCategoryPicker } from "./expense-categoary-picker";
import {
  buildShares,
  splitMethods,
  type SplitInputs,
  type SplitMethod,
  type SplitResult,
} from "./split";
import type {
  ExpenseCategory,
  ExpenseCategoryId,
} from "./expense-categoary-picker";

import { Button } from "../ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "../ui/field";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Plus } from "lucide-react";
import useGroups from "../../../tanstack-getters/group";
import useUser from "../../../tanstack-getters/user";
import useCreateExpense from "../../../api-functions/create-expense";

const EXPENSE_FORM_ID = "add-expense-form";

export type ExpenseDraft = {
  groupId: string;
  description: string;
  amount: string;
  categoryId: ExpenseCategoryId;
  paidById: string;
  date: string;
  participantIds: string[];
  splitMethod: SplitMethod;
  splitInputs: SplitInputs;
};

type ExpenseErrors = Partial<
  Record<"group" | "title" | "amount" | "participants" | "split", string>
>;

type AddExpenseDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};
function createDraft(
  item: GroupWithMembers | undefined,
  userId: string | undefined,
): ExpenseDraft {
  return {
    groupId: item?.group._id ?? "",
    description: "",
    amount: "",
    categoryId: "food",
    paidById: userId ?? "",
    date: new Date().toLocaleDateString("en-CA"),
    participantIds: item?.members.map((m) => m.user._id) ?? [],
    splitMethod: "equal",
    splitInputs: {},
  };
}

function validateDraft(
  draft: ExpenseDraft,
  group: Group | undefined,
  split: SplitResult,
): ExpenseErrors {
  const errors: ExpenseErrors = {};
  const amount = Number(draft.amount);

  if (!group) errors.group = "Choose a group for this expense.";
  if (!draft.title.trim())
    errors.title = "Add a short description, like Dinner or Groceries.";
  if (!Number.isFinite(amount) || amount <= 0)
    errors.amount = "Enter an amount greater than 0.";
  if (draft.participantIds.length === 0)
    errors.participants = "Pick at least one person to split with.";
  if (!errors.amount && !errors.participants && !split.ok)
    errors.split = split.error;

  return errors;
}

export function AddExpenseDialog() {
  const { data: groups = [] } = useGroups();
  const { data: user } = useUser();
  const userId = user?._id;
  const {
    onSubmit,
    register,
    formState: { errors, isSubmitting },
    setValue,
    getValues,
    setError,
  } = useCreateExpense(() => setOpen(false));
  const [draft, setDraft] = useState<ExpenseDraft>(() =>
    createDraft(undefined, userId),
  );
  const [open, setOpen] = useState(false);

  const selectedGroup = groups.find((item) => item.group._id === draft.groupId);
  const members = selectedGroup?.members ?? [];
  const amount = Number(draft.amount);
  const split = buildShares({
    method: draft.splitMethod,
    amount,
    participantIds: draft.participantIds,
    inputs: draft.splitInputs,
  });

  const groupItems = groups.map(({ group }) => ({
    value: group._id,
    label: group.name,
  }));
  const payerItems = members.map((m) => ({
    value: m.user._id,
    label: m.user._id === userId ? `${m.user.name} (You)` : m.user.name,
  }));
  const pickerMembers = members.map((m) => ({
    id: m.user._id,
    name: m.user.name,
    email: m.user.email,
  }));
  function updateDraft(changes: Partial<ExpenseDraft>) {
    setDraft((current) => ({ ...current, ...changes }));
  }

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setDraft(createDraft(groups?.[0], user?._id));
    }
    setOpen(nextOpen);
  }

  function selectGroup(groupId: string) {
    const group = groups?.find(({ group }) => group._id === groupId);
    updateDraft({
      groupId,
      paidById: user?.id,
      participantIds: group?.members.map((m) => m.user._id) ?? [],
      splitInputs: {},
    });
  }

  function toggleParticipant(memberId: string) {
    setDraft((current) => ({
      ...current,
      participantIds: current.participantIds.includes(memberId)
        ? current.participantIds.filter((id) => id !== memberId)
        : [...current.participantIds, memberId],
    }));
  }

  function selectSplitMethod(splitMethod: SplitMethod) {
    updateDraft({ splitMethod, splitInputs: {} });
  }

  function updateSplitInput(memberId: string, value: string) {
    setDraft((current) => ({
      ...current,
      splitInputs: { ...current.splitInputs, [memberId]: value },
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Keep domain-specific split validation.
    event.preventDefault();
    if (!selectedGroup) {
      setError("root", {
        type: "manual",
        message: "Please select a group.",
      });
      return;
    }
    if (draft.participantIds.length <= 0) {
      setError("root", {
        type: "participants",
        message: "Please choose one or more to split",
      });
      return;
    }
    // if (!split.ok) {
    //   setError("split", {
    //     type: "split",
    //     message: "Please check your participants and split amounts.",
    //   });
    //   return;
    // }

    // Map your draft's property names to the API schema.
    setValue("description", draft.description);
    setValue("group", draft.groupId);
    setValue("amount", amount);
    setValue("category", draft.categoryId);
    setValue("paidAt", draft.date);
    setValue("participants", draft.participantIds);
    setValue("paidBy" , draft.paidById)
    // React Hook Form handles Zod validation and mutation.
    void onSubmit(event);
  }

  console.log(members, "this is the members list");
  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger>
        <div className=" flex justify-start px-3 mt-4 ">
          <Button className="w-full" size={"lg"} onClick={() => setOpen(true)}>
            <Plus />
            Add Expense
          </Button>
        </div>
      </DialogTrigger>
      <DialogContent className="max-h-[90svh] gap-5 overflow-y-auto rounded-2xl p-5 sm:max-w-lg">
        <DialogHeader className="pr-8">
          <DialogTitle>Add New Expense</DialogTitle>
          <DialogDescription>
            Record a shared expense and split it among friends.
          </DialogDescription>
        </DialogHeader>

        <form id={EXPENSE_FORM_ID} onSubmit={handleSubmit} noValidate>
          <FieldGroup>
            <Field data-invalid={errors.group ? true : undefined}>
              <FieldLabel htmlFor="expense-group">Select group</FieldLabel>
              <Select
                items={groupItems}
                value={draft.groupId ?? ""}
                onValueChange={(value) => {
                  if (value) selectGroup(value);
                }}
              >
                <SelectTrigger
                  id="expense-group"
                  aria-invalid={errors.group ? true : undefined}
                  className="w-full"
                >
                  <SelectValue placeholder="Choose a group" />
                </SelectTrigger>
                <SelectContent>
                  {groupItems.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.group && <FieldError>{errors.group.message}</FieldError>}
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={errors.description ? true : undefined}>
                <FieldLabel htmlFor="expense-title">Description</FieldLabel>
                <Input
                  id="expense-title"
                  value={draft.description}
                  onChange={(event) =>
                    updateDraft({ description: event.target.value })
                  }
                  placeholder="e.g. Dinner, Airbnb, Groceries"
                  aria-invalid={errors.description ? true : undefined}
                  autoComplete="off"
                />
                {errors.description && (
                  <FieldError>{errors.description.message}</FieldError>
                )}
              </Field>

              <Field data-invalid={errors.amount ? true : undefined}>
                <FieldLabel htmlFor="expense-amount">Amount (₹)</FieldLabel>
                <Input
                  id="expense-amount"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={draft.amount}
                  onChange={(event) =>
                    updateDraft({ amount: event.target.value })
                  }
                  placeholder="0.00"
                  aria-invalid={errors.amount ? true : undefined}
                />
                {errors.amount && (
                  <FieldError>{errors.amount.message}</FieldError>
                )}
              </Field>
            </div>

            <FieldSet>
              <FieldLegend variant="label">Category</FieldLegend>
              <ExpenseCategoryPicker
                value={draft.categoryId}
                onChange={(categoryId) => updateDraft({ categoryId })}
              />
            </FieldSet>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="expense-paid-by">Paid by</FieldLabel>
                <Select
                  items={payerItems}
                  value={draft.paidById}
                  onValueChange={(value) => {
                    if (value) updateDraft({ paidById: value });
                  }}
                  disabled={!selectedGroup}
                >
                  <SelectTrigger id="expense-paid-by" className="w-full">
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
              </Field>

              <Field>
                <FieldLabel htmlFor="expense-date">Date</FieldLabel>
                <Input
                  id="expense-date"
                  type="date"
                  value={draft.date}
                  onChange={(event) =>
                    updateDraft({ date: event.target.value })
                  }
                />
              </Field>
            </div>

            <FieldSet>
              <FieldLegend variant="label">Split between</FieldLegend>
              <div
                role="group"
                aria-label="Split method"
                className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1"
              >
                {splitMethods.map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={draft.splitMethod === id}
                    onClick={() => selectSplitMethod(id)}
                    className="h-8 rounded-lg text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <ParticipantPicker
                members={pickerMembers}
                selectedIds={draft.participantIds}
                method={draft.splitMethod}
                amount={amount}
                inputs={draft.splitInputs}
                onToggle={toggleParticipant}
                onInputChange={updateSplitInput}
              />
              {errors.root && (
                <FieldError>
                  {errors.root.type === "participants"
                    ? errors.root.message
                    : ""}
                </FieldError>
              )}
              {errors.root && (
                <FieldError>
                  {errors.root.type === "split" && errors.root.message}
                </FieldError>
              )}
            </FieldSet>
          </FieldGroup>
        </form>

        <DialogFooter>
          <DialogClose
            render={<Button variant="outline" className="h-10 rounded-xl" />}
          >
            Cancel
          </DialogClose>
          <Button
            type="submit"
            form={EXPENSE_FORM_ID}
            className="h-10 rounded-xl"
          >
            Save expense
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
