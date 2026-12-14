

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Avatar, AvatarFallback } from "~/components/ui/avatar";
import {type GroupMember } from "../../../types/group";


interface MembersTabProps {
  members:GroupMember[];
}

export default function MembersTab({ members }: MembersTabProps) {
  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle>Group members</CardTitle>
        <CardDescription>
          People participating in this group.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <ul className="space-y-4">
          {members.map((member) => (
            <li key={member.user._id} className="flex items-center gap-3">
              <Avatar>
                <AvatarFallback>
                  {member.user.name[0]?.toUpperCase() ?? "?"}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{member.user.name}</p>
                <p className="text-xs text-muted-foreground">
                  {member.user.email}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}