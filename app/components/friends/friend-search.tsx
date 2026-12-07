import { Check, Search, UserPlus } from "lucide-react";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { type safeUser } from "../../../dbforfrontend/user";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { useState } from "react";
import {
  findUser,
  helperforCreateFriend,
} from "../../../dbforfrontend/friends";
import useFriend from "../../../usefriend";
export type PersonResult = safeUser & { isFriend: boolean };

export function FriendSearch() {
  const {getFriendList , friends } = useFriend()
  const [search, setSearch] = useState("");
  const [founduser, setFoundUser] = useState<PersonResult | null | undefined>(
    undefined,
  );
  const [lastFailedQuery, setLastFailedQuery] = useState<string | null>(null);
  async function onClick() {
    const user = await findUser(search);
    if (!user) {
      setFoundUser(null);
      setLastFailedQuery(search);
      return;
    }
    setFoundUser(user);
    setLastFailedQuery(null);
  }
  async function addFriend(id: string) {
    if (!id) return;
   
      
        await helperforCreateFriend(id);
   getFriendList()
    
  }
  return (
    <Card className="rounded-2xl border-border/80 shadow-sm">
      <CardHeader className="p-4 pb-3 sm:p-5 sm:pb-4">
        <CardTitle className="text-base">Find people</CardTitle>
        <CardDescription className="mt-1 text-xs">
          Search by name or email, then add them as a friend.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 px-4 pb-4 pt-0 sm:px-5 sm:pb-5">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="friend-search">Name or email</FieldLabel>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="friend-search"
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value.trim());
                }}
                placeholder="Try sachinrajput01dev@gmail.com"
                autoComplete="off"
                className="h-10 rounded-xl pl-9 text-sm"
              />
            </div>
          </Field>
          <Button onClick={onClick}>Search</Button>
        </FieldGroup>

        <div className="flex flex-col gap-2.5">
          {!search && (
            <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs leading-5 text-muted-foreground sm:text-sm">
              Start typing a email to find people on SplitEasy.
            </p>
          )}

          {lastFailedQuery && (
            <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs leading-5 text-muted-foreground sm:text-sm">
              {`No one matches "${lastFailedQuery}". Check the spelling or ask for their SplitEasy email.`}
            </p>
          )}

          {founduser && (
            <div
              key={founduser.id}
              className="flex items-center gap-3 rounded-xl border border-border/70 p-3"
            >
              <Avatar>
                <AvatarFallback>{founduser.name[0]}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{founduser.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {founduser.email}
                </p>
              </div>
              {founduser.isFriend ||friends.find((f)=>f.id === founduser.id) ? (
                <Badge variant="secondary" className="shrink-0 gap-1">
                  <Check aria-hidden="true" className="size-3" />
                  Friends
                </Badge>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  aria-label={`Add ${founduser.name} as friend`}
                  onClick={() => addFriend(founduser.id)}
                  className="shrink-0 gap-1.5 rounded-xl"
                >
                  <UserPlus data-icon="inline-start" />
                  Add
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
