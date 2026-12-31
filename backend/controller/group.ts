//
// schemas/group.ts
import { z } from "zod";
import { GROUP_CATEGORIES, groupModel } from "../schemas/group";
import type { Request, Response } from "express";
import { groupMemberModel } from "../schemas/group-member";
import { userModel } from "../schemas/user";
export const createGroupSchema = z.object({
  name: z.string().trim().min(1, "Give your group a name").max(80),
  description: z.string().trim().max(500).default(""),
  category: z.enum(GROUP_CATEGORIES).default("trip"),
  memberIds: z
    .array(z.string())
    .max(50)
    .default([])
    .transform((ids) => [...new Set(ids)]),
});

export type CreateGroupInput = z.infer<typeof createGroupSchema>;
export default async function createGroup(req: Request, res: Response) {
  const result = createGroupSchema.safeParse(req.body);
  if (!result.success) {
    return res
      .status(400)
      .json({ error: z.flattenError(result.error).fieldErrors });
  }

  const { memberIds, ...groupDetail } = result.data;
  const creatorId = String(req.user._id);

  const otherIds = memberIds.filter((id) => id !== creatorId);

  const count = await userModel.countDocuments({ _id: { $in: otherIds } });
  if (count !== otherIds.length) {
    return res.status(400).json({ error: "Some users do not exist" });
  }

  const group = await groupModel.create({
    ...groupDetail,
    createdBy: creatorId,
  });

  try {
    const members = await groupMemberModel.insertMany([
      { group: group._id, user: creatorId, role: "admin" },
      ...otherIds.map((id) => ({
        group: group._id,
        user: id,
        role: "member",
      })),
    ]);
    const populateMembers = await groupMemberModel.find();

    return res.status(201).json({ group, members });
  } catch (err) {
    console.log(err);
    await groupModel.deleteOne({ _id: group._id });
    res.status(500).json();
  }
}
export async function getGroups(req: Request, res: Response) {
  console.log("running me");
  const user = req.user;
  const mine = await groupMemberModel.find({ user: user._id });
  const groupIds = mine.map((m) => m.group);
  const [groups, members] = await Promise.all([
    groupModel
      .find({ _id: { $in: groupIds } })
      .sort({ createdAt: -1 })
      .lean(),
    groupMemberModel
      .find({ group: { $in: groupIds } })
      .populate("user", "name email")
      .lean(),
  ]);
  const byGroup = new Map<string, typeof members>();
  for (const m of members) {
    const key = String(m.group);
    byGroup.set(key, [...(byGroup.get(key) ?? []), m]);
  }
  return res.json(
    groups.map((g) => ({
      group: g,
      members: byGroup.get(String(g._id)) ?? [],
    })),
  );
}
export async function addMembres(req: Request, res: Response) {
  const groupId = req.query.groupId;
  const { userId } = req.body;
  const isUserExited = await userModel.findById(userId).lean();
  if (!isUserExited)
    return res.status(400).json({ message: "User not found check email" });
  try {
    const isUserAlreadyMember = await groupMemberModel.findOne({
      group: groupId as string,
      user: isUserExited._id,
    });
    if (isUserAlreadyMember)
      return res
        .status(409)
        .json({ message: `${isUserExited.name} is already part of group` });
    
    const created = await groupMemberModel.create({
       user: isUserExited._id,
       group: groupId as string,
     });
     const member = await created.populate("user", "name email");
        return res
      .status(201)
      .json({
        member: member,
        message: `${isUserExited.name} joined the group with email ${isUserExited.email} `,
      });
  } catch {
    return res.status(500).json({ message: "Internal Server Error" });
  }
}
