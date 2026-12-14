"use client";
import { useState, type KeyboardEvent } from "react";
import axios from "axios";
import {
  CalendarDays, House, Layers, PartyPopper, Plane, Plus, Users, X,
  type LucideIcon,
} from "lucide-react";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Button } from "~/components/ui/button";
import {
  Dialog, DialogClose, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "~/components/ui/dialog";
import {
  Field, FieldDescription, FieldError, FieldGroup,
  FieldLabel, FieldLegend, FieldSet,
} from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "~/components/ui/toggle-group";
import { Separator } from "../ui/separator";
import { api } from "../../../axios/ax";
import useCreateGroup from "../../../api-functions/create-group";
import {
 type  GroupCategoryId
} from "~/routes/group";
import useUser from "../../../tanstack-getters/user";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CREATE_GROUP_FORM_ID = "create-group-form";

type FoundUser = { _id: string; name: string; email: string };

export const groupCategories: {
  id: GroupCategoryId;
  label: string;
  icon: LucideIcon;
}[] = [
  { id: "trip", label: "Trip & Travel", icon: Plane },
  { id: "hostel", label: "Hostel Room", icon: House },
  { id: "flatmates", label: "Flatmates", icon: Users },
  { id: "party", label: "Party / Event", icon: PartyPopper },
  { id: "college", label: "College Fest", icon: CalendarDays },
  { id: "general", label: "General / Other", icon: Layers },
];

export function CreateGroupDialog() {
  const [open, setOpen] = useState(false);
  const [emailDraft, setEmailDraft] = useState("");
  const [emailError, setEmailError] = useState("");
  const [userFound, setFoundUser] = useState<FoundUser | undefined>();
  const [groupMembers, setGroupMembers] = useState<FoundUser[]>([]);
 const {data:user} = useUser()
  function clearLocal() {
    setEmailDraft("");
    setEmailError("");
    setFoundUser(undefined);
    setGroupMembers([]);
  }

  const {
    register, watch, setValue, getValues, reset, clearErrors,
    onSubmit, isPending,
    formState: { errors },
  } = useCreateGroup(() => {
    setOpen(false);
    clearLocal(); // hook already resets the form on success
  });

  const category = watch("category");

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      reset();
      clearLocal();
    }
  }

  async function handleEmailKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (event.key !== "Enter") return;
    event.preventDefault();

    const query = emailDraft.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(query)) {
      return setEmailError("Enter a valid email address.");
    }
    if (query === user?.email?.toLowerCase()) {
      return setEmailError("That is your own email.");
    }

    try {
      const { data } = await api.get<FoundUser>("/find-user", {
        params: { email: query },
      });
      setFoundUser(data);
      setEmailError("");
    } catch (err) {
      setFoundUser(undefined);
      setEmailError(
        axios.isAxiosError(err) && err.response?.status === 404
          ? "No user with that email."
          : "Something went wrong, try again.",
      );
    }
  }

  function addMember(u: FoundUser) {
    if (groupMembers.some((m) => m._id === u._id)) return;
    setGroupMembers((prev) => [...prev, u]);
    setValue("memberIds", [...getValues("memberIds"), u._id], {
      shouldValidate: true,
    });
    setFoundUser(undefined);
    setEmailDraft("");
  }

  function removeMember(id: string) {
    setGroupMembers((prev) => prev.filter((m) => m._id !== id));
    setValue(
      "memberIds",
      getValues("memberIds").filter((m) => m !== id),
      { shouldValidate: true },
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={<Button className="h-10 gap-2 rounded-xl px-4 shadow-sm" />}
      >
        <Plus data-icon="inline-start" />
        Create Group
      </DialogTrigger>

      <DialogContent className="max-h-[90svh] gap-5 overflow-y-auto rounded-2xl p-5 sm:max-w-lg">
        <DialogHeader className="pr-8">
          <DialogTitle>Create New Expense Group</DialogTitle>
          <DialogDescription>
            Start tracking shared expenses with roommates or friends.
          </DialogDescription>
        </DialogHeader>

        <form id={CREATE_GROUP_FORM_ID} onSubmit={onSubmit} noValidate>
          <FieldGroup>
            <Field data-invalid={errors.name ? true : undefined}>
              <FieldLabel htmlFor="group-name">Group name</FieldLabel>
              <Input
                id="group-name"
                {...register("name", { onChange: () => clearErrors("root") })}
                placeholder="e.g. Goa Weekend Trip, Flat 402, Hackathon"
                aria-invalid={errors.name ? true : undefined}
                aria-required="true"
                autoComplete="off"
              />
              {errors.name && <FieldError>{errors.name.message}</FieldError>}
            </Field>

            <Field data-invalid={errors.description ? true : undefined}>
              <FieldLabel htmlFor="group-description">
                Description (optional)
              </FieldLabel>
              <Input
                id="group-description"
                {...register("description")}
                placeholder="What is this group for?"
                autoComplete="off"
              />
              {errors.description && (
                <FieldError>{errors.description.message}</FieldError>
              )}
            </Field>

            <FieldSet>
              <FieldLegend variant="label">Category</FieldLegend>
              <ToggleGroup
                aria-label="Group category"
                value={[category]}
                onValueChange={(values: string[]) => {
                  const next = groupCategories.find((c) => c.id === values.at(-1));
                  if (next) setValue("category", next.id, { shouldValidate: true });
                }}
                className="grid w-full grid-cols-2 gap-2 sm:grid-cols-3"
              >
                {groupCategories.map(({ id, label, icon: Icon }) => (
                  <ToggleGroupItem
                    key={id}
                    value={id}
                    variant="outline"
                    className="h-9 w-full justify-start gap-2 rounded-xl px-3 text-xs"
                  >
                    <Icon data-icon="inline-start" />
                    {label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </FieldSet>

            <Field data-invalid={emailError ? true : undefined}>
              <FieldLabel htmlFor="invite-email">
                Invite friends (emails)
              </FieldLabel>
              <Input
                id="invite-email"
                type="email"
                inputMode="email"
                value={emailDraft}
                onChange={(e) => {
                  setEmailDraft(e.target.value);
                  if (emailError) setEmailError("");
                  if (!e.target.value) setFoundUser(undefined);
                }}
                onKeyDown={handleEmailKeyDown}
                placeholder="friend@example.com (Press Enter)"
                aria-invalid={emailError ? true : undefined}
                className="min-w-0 flex-1"
              />

              <div className="flex flex-col gap-1">
                {userFound && (
                  <div>
                    <p className="mb-1 text-xs text-muted-foreground">
                      User found, click to add
                    </p>
                    <FriendRow
                      user={userFound}
                      onSelect={addMember}
                      added={groupMembers.some((m) => m._id === userFound._id)}
                    />
                  </div>
                )}
                {groupMembers.length > 0 && userFound && <Separator />}
                {groupMembers.length > 0 && (
                  <div>
                    <p className="mb-1 text-xs text-muted-foreground">
                      Group members will be
                    </p>
                    <div className="flex flex-col gap-1">
                      {groupMembers.map((gm) => (
                        <FriendRow key={gm._id} user={gm} onRemove={removeMember} />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {emailError ? (
                <FieldError>{emailError}</FieldError>
              ) : errors.memberIds ? (
                <FieldError>{errors.memberIds.message}</FieldError>
              ) : (
                <FieldDescription>
                  Friends are added to the group and can split expenses with you.
                </FieldDescription>
              )}
            </Field>

            {errors.root && <FieldError>{errors.root.message}</FieldError>}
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
            form={CREATE_GROUP_FORM_ID}
            disabled={isPending}
            className="h-10 rounded-xl"
          >
            {isPending ? "Creating..." : "Create Group"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function FriendRow({
  user,
  onSelect,
  onRemove,
  added,
}: {
  user: FoundUser;
  onSelect?: (user: FoundUser) => void;
  onRemove?: (id: string) => void;
  added?: boolean;
}) {
  return (
    <div
      onClick={() => !added && onSelect?.(user)}
      className={`flex items-center gap-3 rounded-xl border border-border/70 p-3 ${
        onSelect && !added ? "cursor-pointer bg-secondary/90 text-secondary-foreground" : ""
      }`}
    >
      <Avatar>
        <AvatarFallback>{user.name[0]?.toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{user.name}</p>
        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
      </div>
      {added && <span className="text-xs text-muted-foreground">Added</span>}
      {onRemove && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Remove ${user.name}`}
          onClick={(e) => {
            e.stopPropagation();
            onRemove(user._id);
          }}
        >
          <X />
        </Button>
      )}
    </div>
  );
}