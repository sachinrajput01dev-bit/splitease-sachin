"use client";

import { useId, useState, type FormEvent } from "react";
import { UserPlus } from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "~/components/ui/field";
import { Input } from "~/components/ui/input";

import { getCategory } from "../groups/group-card";
import useGroups from "../../../tanstack-getters/group";
import useAddMember from "../../../api-functions/add-members";
import { useParams } from "react-router";
export function InviteMemberDialog() {
  const { groupId } = useParams();
  const { form, emailField, search, foundUser, isSearching, add, isAdding } =
    useAddMember(groupId as string);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [adding, setAdding] = useState(false);
  const { data: groups } = useGroups();
  const formId = useId();
  const group = groups?.find((g) => g.group._id === groupId);
  const category = getCategory(group?.group.category ?? "general");
  const CategoryIcon = category.icon;

  function resetForm() {
    setEmail("");
    setEmailError("");
    setAdding(false);
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) resetForm();
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            type="button"
            className="h-10 rounded-xl px-4"
          />
        }
      >
        <UserPlus data-icon="inline-start" />
        Invite
      </DialogTrigger>

      <DialogContent className="gap-5 rounded-2xl p-5 sm:max-w-md">
        <DialogHeader className="pr-8">
          <DialogTitle>Invite someone to this group</DialogTitle>
          <DialogDescription>
            Enter their email address and they will be added to the group right
            away.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-muted/40 p-3">
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"
          >
            <CategoryIcon className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs leading-5 text-muted-foreground">
              They will join
            </p>
            <p className="truncate text-sm font-semibold">
              {group?.group.name}
            </p>
            <p className="truncate text-xs leading-5 text-muted-foreground">
              {group?.members.length} members <span aria-hidden="true">·</span>{" "}
              {category.label}
            </p>
          </div>
        </div>

        <form id={formId} onSubmit={search}>
          <FieldGroup>
            <Field >
              <FieldLabel htmlFor="invite-email">Email address</FieldLabel>
              <Input
                id="invite-email"
                type="email"
                inputMode="email"
                {...emailField}
                placeholder="friend@example.com"
                autoComplete="off"
                aria-required="true"
                className={`w-full rounded-md border px-3 py-2 pr-10 outline-none transition-colors ${
                     isSearching ? "animate-pulse border-blue-500" : "border-gray-300"
                   }`}
              />
              {
                form.formState.errors.email && (
                  <FieldError>{form.formState.errors.email.message}</FieldError> 
                )
              }
              {foundUser && (
                <FieldDescription>
                  {foundUser.name} will join {group?.group.name} with this
                  email.
                </FieldDescription>
              )}
            </Field>
          </FieldGroup>
        </form>

        <DialogFooter>
          <DialogClose
            render={<Button variant="outline" className="h-10 rounded-xl" />}
          >
            Close
          </DialogClose>
          <Button
            type="button"
            form={formId}
            className="h-10 rounded-xl"
            disabled={isAdding}
            onClick={add}
          >
            <UserPlus data-icon="inline-start" />
            {adding ? "Adding…" : "Add to group"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
