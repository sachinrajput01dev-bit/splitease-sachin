import { type GroupCategoryId } from "~/components/groups/group-create";
import { getDb } from "./db";
import { readAccessToken } from "../auth-functions/tokener";
import { createGroupMembers } from "./groups-members";
import type { safeUser } from "./user";
export type Groups = {
  ownerId: string;
  id: string;
  groupName: string;
  groupCategoary: GroupCategoryId;
  groupDescription?: string;
};
export type FrontendGroupStructure = {
  group: Groups;
  members: safeUser[];
};
export async function createGroup(
  CreateGroupDetail: Omit<Groups, "ownerId" | "id"> & { memberIds: string[] },
) {
  try {
    const { groupName, groupCategoary, memberIds, groupDescription } =
      CreateGroupDetail;
    if (!groupName || !groupCategoary) throw new Error("less details");
    const db = await getDb();
    const user = await readAccessToken();

    if (!user) throw new Error("not authenticated");

    const id = crypto.randomUUID();
    const ownerId = user.id;
    const groupTobeAdd = { groupName, groupCategoary, id, ownerId  ,   groupDescription};
    const result = await db.add("groups", groupTobeAdd);
    const Ids = [...memberIds, user.id];
    await Promise.all(Ids.map((m) => createGroupMembers(id, m)));
    return groupTobeAdd;
  } catch (err) {
    console.log(err);
    return null;
  }
}
export async function getUserGroups(): Promise<
  FrontendGroupStructure[] | null
> {
  try {
    const db = await getDb();
    const user = await readAccessToken();
    if (!user) throw new Error("not authenticated");
    const myMemberShip = await db.getAllFromIndex(
      "groupsMembers",
      "userId",
      user.id,
    );
    const results = await Promise.all(
      myMemberShip.map(async (m) => {
        const [group, membersRow] = await Promise.all([
          db.get("groups", m.groupId),
          db.getAllFromIndex("groupsMembers", "groupId", m.groupId),
        ]);
        if (!group) throw new Error("error");
        const members = (
          await Promise.all(
            membersRow.map((mr) => db.getAll("users", mr.userId)),
          )
        ).flat();
        return { group, members };
      }),
    );
    console.log(results , "this is the group user is joined")
    return results;
  } catch (err) {
    console.log(err)
    return null;
  }
}
