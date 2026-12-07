"use client";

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
import type {
  FrontendGroupStructure,
  Groups,
} from "../../../dbforfrontend/groups";
import useGroup from "../../../usegroup";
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
import useAuth from "../../../auth-functions/useauth";
import type { Friends } from "../../../FriendsProvider";
import { CreateExpense } from "../../../dbforfrontend/expense";
import useExpense from "../../../useExpense";

const EXPENSE_FORM_ID = "add-expense-form";

export type ExpenseDraft = {
  groupId: string;
  title: string;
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

function createDraft(group: FrontendGroupStructure | undefined , id:string|undefined): ExpenseDraft {
  
  return {
    groupId: group?.group.id ?? "",
    title: "",
    amount: "",
    categoryId: "food",
    paidById:id ?? "",
    date: new Date().toLocaleDateString("en-CA"),
    participantIds: group?.members.map(({ id }) => id) ?? [],
    splitMethod: "equal",
    splitInputs: {},
  };
}

function validateDraft(
  draft: ExpenseDraft,
  group: Groups | undefined,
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
  const { groups, getGroup } = useGroup();
  const { user } = useAuth();
  useEffect(() => {
    getGroup();
  }, []);
  useEffect(() => {
    createDraft(groups[0] , user?.id);
    if (!draft.groupId && groups.length > 0) {
      setDraft(createDraft(groups[0], user?.id));
    }
  }, [groups , user?.id]);
  const [draft, setDraft] = useState<ExpenseDraft>(() =>
    createDraft(groups[0] , user?.id),
    
  );
  const [errors, setErrors] = useState<ExpenseErrors>({});
  const [open, setOpen] = useState<boolean>(false);
  const selectedGroup = groups.find(({ group }) => group.id === draft.groupId)
  const {addExpense} = useExpense()
  const members = selectedGroup?.members ?? [];
  const amount = Number(draft.amount);
  const split = buildShares({
    method: draft.splitMethod,
    amount,
    participantIds: draft.participantIds,
    inputs: draft.splitInputs,
  });
  const groupItems = groups.map(({ group }) => ({
    value: group.id,
    label: group.groupName,
  }));
  const payerItems = members.map((member) => ({
    value: member.id,
    label: member.id === user?.id ? `${member.name} (You)` : member.name,
  }));

  function updateDraft(changes: Partial<ExpenseDraft>) {
    setDraft((current) => ({ ...current, ...changes }));
    setErrors({});
  }

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setDraft(createDraft(groups[0] , user?.id));
      setErrors({});
    }
    setOpen(nextOpen);
  }

  function selectGroup(groupId: string) {
    const group = groups.find(({ group }) => group.id === groupId);
    updateDraft({
      groupId,
      paidById: user?.id,
      participantIds: group?.members.map(({ id }) => id) ?? [],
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
    setErrors({});
  }

  function selectSplitMethod(splitMethod: SplitMethod) {
    updateDraft({ splitMethod, splitInputs: {} });
  }

  function updateSplitInput(memberId: string, value: string) {
    setDraft((current) => ({
      ...current,
      splitInputs: { ...current.splitInputs, [memberId]: value },
    }));
    setErrors({});
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateDraft(draft, selectedGroup?.group, split);
    setErrors(nextErrors);
    console.log(errors , split.ok  , "draft")
    if (!selectedGroup || !split.ok || Object.keys(nextErrors).length > 0)
      return;
    addExpense(draft)
   handleOpenChange(false);
  }
  console.log(members, "this is the members list");
  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger>
        <Button onClick={() => setOpen(true)}>
          <Plus />
          Add Expense
        </Button>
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
                value={draft.groupId}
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
              {errors.group && <FieldError>{errors.group}</FieldError>}
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={errors.title ? true : undefined}>
                <FieldLabel htmlFor="expense-title">Description</FieldLabel>
                <Input
                  id="expense-title"
                  value={draft.title}
                  onChange={(event) =>
                    updateDraft({ title: event.target.value })
                  }
                  placeholder="e.g. Dinner, Airbnb, Groceries"
                  aria-invalid={errors.title ? true : undefined}
                  autoComplete="off"
                />
                {errors.title && <FieldError>{errors.title}</FieldError>}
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
                {errors.amount && <FieldError>{errors.amount}</FieldError>}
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
                members={members as Friends[]}
                selectedIds={draft.participantIds}
                method={draft.splitMethod}
                amount={amount}
                inputs={draft.splitInputs}
                onToggle={toggleParticipant}
                onInputChange={updateSplitInput}
              />
              {errors.participants && (
                <FieldError>{errors.participants}</FieldError>
              )}
              {errors.split && <FieldError>{errors.split}</FieldError>}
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
