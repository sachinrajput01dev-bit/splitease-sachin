"use client";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { useEffect, useState, type FormEvent, type KeyboardEvent } from "react";
import { Check, Plus, X } from "lucide-react";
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
  FieldLegend,
  FieldSet,
} from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "~/components/ui/toggle-group";
import {
  CalendarDays,
  House,
  Layers,
  PartyPopper,
  Plane,
  Users,
  type LucideIcon,
} from "lucide-react";
import useAuth from "../../../auth-functions/useauth";
import useFriend from "../../../usefriend";
import { Card, CardContent } from "../ui/card";
import type { safeUser } from "../../../dbforfrontend/user";
import { findUser } from "../../../dbforfrontend/friends";
import type { Friends } from "../../../FriendsProvider";
import useGroup from "../../../usegroup";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CREATE_GROUP_FORM_ID = "create-group-form";

export type GroupCategoryId =
  "trip" | "hostel" | "flatmates" | "party" | "college" | "general";

export type GroupCategory = {
  id: GroupCategoryId;
  label: string;
  icon: LucideIcon;
};
export const groupCategories: GroupCategory[] = [
  { id: "trip", label: "Trip & Travel", icon: Plane },
  { id: "hostel", label: "Hostel Room", icon: House },
  { id: "flatmates", label: "Flatmates", icon: Users },
  { id: "party", label: "Party / Event", icon: PartyPopper },
  { id: "college", label: "College Fest", icon: CalendarDays },
  { id: "general", label: "General / Other", icon: Layers },
];
export function CreateGroupDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState<GroupCategoryId>("trip");
  const [invitedIds, setInvitedIds] = useState<string[]>([]);
  const [emailDraft, setEmailDraft] = useState("");
  const [emailError, setEmailError] = useState("");
  const { user } = useAuth();
  const { friends, loading, getFriendList } = useFriend();
  const { addGroup } = useGroup();
  const [filterFriendList, setFilterFriendList] = useState<
    Friends[] | undefined
  >(undefined);

  const visiableFriends = filterFriendList ?? friends;
  function resetForm() {
    setName("");
    setNameError("");
    setDescription("");
    setCategoryId("trip");
    setInvitedIds([]);
    setEmailDraft("");
    setEmailError("");
  }
  useEffect(() => {
    getFriendList(); // fix latere on callling this function every time when you goes to  my groups
  }, []);
  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) resetForm();
  }

  function addInvitee(invitee: Friends) {
    const email = invitee.email.trim().toLowerCase();

    if (!EMAIL_PATTERN.test(email)) {
      setEmailError("Enter a valid email address.");
      return;
    }
    if (email === user?.email) {
      setEmailError("That is your own email.");
      return;
    }

    setInvitedIds((ids) => [...ids, invitee.id]);
    setEmailDraft("");
    setEmailError("");
  }

  async function handleEmailKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;

    if (event.key === "Enter") {
      event.preventDefault();
    
      const query = emailDraft.trim().toLowerCase();
    
      let result = friends.filter((f) => f.email.toLowerCase().includes(query));
    
      if (result.length === 0) {
        const user = await findUser(query);
        if (user) result = [user];
      }
    
      setFilterFriendList(result);
    }
  }
  function removeInvitee(email: string) {
    setInvitedIds((emails) => emails.filter((item) => item !== email));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();
    if (!trimmedName) {
      setNameError("Give your group a name.");
      return;
    }
    const members =(filterFriendList ?? friends ).filter((f)=>invitedIds.find((id)=>id === f.id)? true : false)
    const GroupDetail = {
      groupName: name,
      groupCategoary: categoryId,
      groupDescription: description,
      memberIds:invitedIds ,  
      members
    };
    addGroup(GroupDetail);
    handleOpenChange(false);
  }
  useEffect(() => {
    if (emailDraft.length <= 0) {
      setFilterFriendList(undefined);
    }
  }, [emailDraft]);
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

        <form id={CREATE_GROUP_FORM_ID} onSubmit={handleSubmit} noValidate>
          <FieldGroup>
            <Field data-invalid={nameError ? true : undefined}>
              <FieldLabel htmlFor="group-name">Group name</FieldLabel>
              <Input
                id="group-name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (nameError) setNameError("");
                }}
                placeholder="e.g. Goa Weekend Trip, Flat 402, Hackathon"
                aria-invalid={nameError ? true : undefined}
                aria-required="true"
                autoComplete="off"
              />
              {nameError && <FieldError>{nameError}</FieldError>}
            </Field>

            <Field>
              <FieldLabel htmlFor="group-description">
                Description (optional)
              </FieldLabel>
              <Input
                id="group-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What is this group for?"
                autoComplete="off"
              />
            </Field>

            <FieldSet>
              <FieldLegend variant="label">Category</FieldLegend>
              <ToggleGroup
                aria-label="Group category"
                value={[categoryId]}
                onValueChange={(values: string[]) => {
                  const nextCategory = groupCategories.find(
                    (category) => category.id === values.at(-1),
                  );
                  if (nextCategory) setCategoryId(nextCategory.id);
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

            <Field>
              <FieldLabel htmlFor="invite-email">
                Invite friends (emails)
              </FieldLabel>
              <div className="flex gap-2">
                <Input
                  id="invite-email"
                  type="email"
                  inputMode="email"
                  value={emailDraft}

                  onChange={(event) => {
                    setEmailDraft(event.target.value);
                    if (emailError) setEmailError("");
                  }}
                  onKeyDown={handleEmailKeyDown}
                  placeholder="friend@example.com (Press Enter)"
                  aria-invalid={emailError ? true : undefined}
                  className="min-w-0 flex-1"
                />
              </div>
              <Card>
                <CardContent>
                  <div>
                    {visiableFriends.map((friend) => (
                      <FriendRow
                        friend={friend}
                        handleClick={addInvitee}
                        inviteeId={invitedIds}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
              {emailError ? (
                <FieldError>{emailError}</FieldError>
              ) : (
                <FieldDescription>
                  Friends are added to the group and can split expenses with
                  you.
                </FieldDescription>
              )}
              {invitedIds.length > 0 && (
                <ul className="flex flex-col gap-2">
                  {invitedIds.map((email) => (
                    <li
                      key={email}
                      className="flex items-center justify-between gap-2 rounded-xl border border-border/70 py-1.5 pr-1.5 pl-3 text-sm"
                    >
                      <span className="min-w-0 truncate">{email}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Remove ${email}`}
                        onClick={() => removeInvitee(email)}
                      >
                        <X />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </Field>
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
            className="h-10 rounded-xl"
          >
            Create Group
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
function FriendRow({
  friend,
  inviteeId,
  handleClick,
}: {
  friend: Friends;
  inviteeId: string[];
  handleClick: (invitee: Friends) => void;
}) {
  return (
    <div
      onClick={() => handleClick(friend)}
      className={`flex items-center gap-3 rounded-xl border border-border/70 p-3 ${!inviteeId.find((id) => id === friend.id) && "bg-secondary/90 text-secondary-foreground"}`}
    >
      <Avatar>
        <AvatarFallback>
          {inviteeId.find((i) => i === friend.id) ? friend.name[0] : <Check />}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{friend.name}</p>
        <p className="truncate text-xs text-muted-foreground">{friend.email}</p>
      </div>
      <p className="shrink-0 text-[11px] text-muted-foreground">
        No shared groups
      </p>
    </div>
  );
}
