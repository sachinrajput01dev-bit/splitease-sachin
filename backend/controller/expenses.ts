import { refine, z } from "zod";
import expenseModel, { expenseCategories } from "../schemas/expenses";
import { type Request, Response } from "express";
import { groupModel } from "../schemas/group";
import { groupMemberModel } from "../schemas/group-member";
import { ObjectId } from "mongodb";
export const createExpneseSplit = z.object({
  user: z.string(),
  amount: z.number(),
});
export const createExpenseSchema = z
  .object({
    description: z.string(),
    amount: z.number().positive("Amount must be greater than zero"),
    paidBy: z.string(),
    group: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid group ID"),

    category: z.enum(expenseCategories),

    paidAt: z.coerce.date({
      error: "Invalid payment date",
    }),
    splits: z
      .array(createExpneseSplit)
      .min(1, "At least one split is required"),
  })
  .superRefine((data, ctx) => {
    const ids = data.splits.map((s) => s.user);
    const set = new Set(ids);
    if (ids.length !== set.size) {
      ctx.addIssue({
        code: "custom",
        path: ["splits"],
        message: "A user can appear only once",
      });
    }
    const sum = data.splits.reduce((s, x) => s + x.amount, 0);
    if (sum > data.amount) {
      ctx.addIssue({
        code: "custom",
        path: ["splits"],
        message: "splits exeed the total amount",
      });
    }
    if (sum < data.amount) {
      ctx.addIssue({
        code: "custom",
        path: ["splits"],
        message:"splits should add upto total amount"
      })
    }
  });
export type createExpenseSplitType = z.infer<typeof createExpneseSplit>;
export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export async function createExpense(req: Request, res: Response) {
  const user = req.user;
  const data: CreateExpenseInput = req.body;
  console.log(data);

  const result = await createExpenseSchema.safeParseAsync(data);
  console.log(result.error)
  if (!result.success) return res.status(400).json();
  try {
    const expense = await expenseModel.create(data);
    console.log(expense)
    if (!expense) return res.status(500).json();
    return res.status(200).json();
  } catch (err) {
    console.log(err);
  }
}
export async function getGroupExpenses(req: Request, res: Response) {
  try {
    console.log("running expenses");
    const user = req.user;
    const groupId = req.query.groupId;
    console.log(groupId);
    const group = await groupMemberModel.findOne({
      group: groupId as string,
      user: user._id,
    });
    console.log(group);
    if (!group) return res.status(404);
    const expenses = await expenseModel
      .find({ group: group.group })
      .sort({ createdAt: -1 });
    res.status(200).json(expenses);
    console.log(expenses);
  } catch (err) {
    console.log("error", err);
    return res.status(500).json();
  }
}

export async function removeGroupExpense(req: Request, res: Response) {
  const user = req.user;

  const { groupId, expenseId } = req.params;
  const isOwnerOfGroup = await groupModel.findById(groupId as string);
  if (String(isOwnerOfGroup?.createdBy) !== user._id)
    return res.status(403).json({ message: "unAuthorized" });
  const result = await expenseModel.deleteOne({
    group: groupId,
    _id: expenseId,
  });
  if (!result.acknowledged) return res.status(500).json();
  res.status(200).json();
}

export const updateExpenseSchema = z.object({
  description: z.string(),
  amount: z.number().positive("Amount must be greater than zero"),
  category: z.enum(expenseCategories),
  paidAt: z.coerce.date({
    error: "Invalid payment date",
  }),
  paidBy: z.string(),
});
type updateExpenseBody = z.infer<typeof updateExpenseSchema>;
export async function updateExpense(req: Request, res: Response) {
  try {
    const { expenseId, groupId } = req.params;
    const data = req.body;
    const userId = req.user._id;
    const result = updateExpenseSchema.safeParse(data);
    if (!result.success) return res.status(409).json();
    const expense = await expenseModel.findOne({
      _id: expenseId,
      group: groupId,
    });
    if (!expense) return res.status(404);
    const group = await groupModel.findById(groupId).select("createdBy").lean();

    const allowed =
      String(expense.paidBy) === userId || String(group?.createdBy) === userId;
    if (!allowed)
      return res
        .status(403)
        .json({ error: "Not allowed to edit this expense" });
    if (result.data.paidBy) {
      const inGroup = await groupMemberModel.exists({
        group: groupId,
        user: result.data.paidBy,
      });
      if (!inGroup)
        return res.status(400).json({ error: "Payer is not in this group" });
    }
    const updated = await expenseModel
      .findOneAndUpdate(
        { _id: expenseId, group: groupId },
        { $set: data },
        { returnDocument: "after", runValidators: true },
      )
      .populate("paidBy", "name email")
      .lean();
    return res.status(200).json();
  } catch (err) {
    console.log(err);
    return res.status(500).json();
  }
}
