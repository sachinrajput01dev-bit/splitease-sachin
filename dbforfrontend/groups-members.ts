import { readAccessToken } from "../auth-functions/tokener";
import { getDb } from "./db";

export type GroupMembers = {
  id: string;
  groupId: string;
  userId: string;
};

export async function createGroupMembers(groupId: string, userId: string) {
  try {
    const db = await getDb();
    const user = await readAccessToken();
    if (!user) throw new Error("not authenticated");
    const id = crypto.randomUUID()
    const groupMemberToBeCreated = {id,groupId,userId} 
    const result = await db.add("groupsMembers", groupMemberToBeCreated)
  } catch (err) {
    console.log(err)
    return null
  }
}
