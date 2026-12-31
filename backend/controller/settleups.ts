import { ExpenseDocument } from "../schemas/expenses";
import mongoose from "mongoose";
import { type MemberUser, type GroupMember, getbalance } from "./balance";
import type { Request, Response } from "express";
import { groupMemberModel } from "../schemas/group-member";
import expenseModel from "../schemas/expenses";
import { SettleUpDocument, settleUpModel } from "../schemas/settleup";
import z from "zod";
export type Balance = {
  user: MemberUser;
  totalPaid: number;
  totalShare: number;
  netBalance: number;
};
export type SettleupSuggestion = {
  from: MemberUser;
  to: MemberUser;
  amount: number;
  rejected: number;
  reported: number;
};
export function applySettlement(
  balance: Balance[],
  settlements: SettleUpDocument[],
) {
  const net = new Map(
    balance.map((b) => [
      String(b.user._id),
      { user: b.user, netBalance: b.netBalance, reported: 0, rejected: 0 },
    ]),
  );
  const pairs = new Map<string, { reported: number; rejected: number }>();
  for (let s of settlements) {
    let from = net.get(String(s.from));
    let to = net.get(String(s.to));

    if (!from || !to) continue;
    if (s.status === "succeeded") {
      from.netBalance += s.amount;
      to.netBalance -= s.amount;
    } else {
      const key = `${s.from}:${s.to}`;
      const total = pairs.get(key) ?? { rejected: 0, reported: 0 };
      total[s.status] += s.amount;
      pairs.set(key, total);
    }
  }
  console.log([...net.values()], "this is the adjusted amount") 
  return { adjusted: [...net.values()], pairs };
}
export async function calculateSettlementAccounts(
  members: GroupMember[],
  expenses: ExpenseDocument[],
  settlements: SettleUpDocument[],
) {
  const balance = await getbalance(members, expenses);

  const creditors: { amount: number; user: MemberUser }[] = [];
  const debtors: { amount: number; user: MemberUser }[] = [];
  const { adjusted, pairs } = applySettlement(balance, settlements);

  adjusted.forEach(({ user, netBalance }) => {
    if (netBalance > 0) creditors.push({ user, amount: netBalance });
    else if (netBalance < 0) debtors.push({ user, amount: -netBalance });
  });

  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const settlement: SettleupSuggestion[] = [];

  let i = 0; // debtor
  let j = 0; // creditor

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const paid = Math.min(debtor.amount, creditor.amount);
    const totals = pairs.get(`${debtor.user._id}:${creditor.user._id}`);
    settlement.push({
      from: debtor.user,
      to: creditor.user,
      amount: paid,
      reported: totals?.reported ?? 0,
      rejected: totals?.rejected ?? 0,
    });

    debtor.amount -= paid;
    creditor.amount -= paid;

    if (debtor.amount === 0) i++;
    if (creditor.amount === 0) j++;
  }
  console.log("component for settleups", balance, members, expenses);
  return settlement;
}
export async function getSettleupSuggestion(req: Request, res: Response) {
  const groupId = req.query.groupId;

  if (!groupId) return res.status(400).json("bad request");

  try {
    const [members, expenses, settlements] = await Promise.all([
      groupMemberModel
        .find({ group: groupId as string }, { user: 1, _id: 0 })
        .populate<{ user: MemberUser }>("user", "name email")

        .lean(),
      expenseModel.find({ group: groupId as string }).lean(),
      settleUpModel.find({ group: groupId as string }).lean(),
    ]);

    console.log(settlements, "settlements in database");
    const settlementSuggestion = await calculateSettlementAccounts(
      members,
      expenses,
      settlements,
    );
    console.log(settlementSuggestion , "this is the settlemenSuggestion");
    return res.status(200).json(settlementSuggestion);
  } catch (err) {
    return res.status(500).json("Internal Server Error");
  }
}
export async function getSettlementHistroy(req:Request , res:Response) {
  const groupId = req.query.groupId;
   
  if (!groupId) return res.status(400).json("bad request no group id found");
  const settlementHistroy = await settleUpModel.find({ group: groupId as string }).populate<MemberUser[]>([
    { path: "to", select:"name  email"},
    {path:"to" , select:"name  email"}
    
  ])
  return res.status(200).json(settlementHistroy)
}
const reportSettlementSchema = z.object({
  to: z.string().trim().min(1),
  amount: z.number().positive(),
});

export default async function reportSettlement(req: Request, res: Response) {
  const groupId = req.query.groupId;
  if (!groupId) return res.status(400).json("bad request no group id found");
  const body = req.body;
  const from = req.user._id;
  const result = reportSettlementSchema.safeParse(body);
  if (!result.success) return res.status(409).json("validation failed");
  try {
    const [members, expenses, settlements] = await Promise.all([
      groupMemberModel
        .find({ group: groupId as string }, { user: 1, _id: 0 })
        .populate<{ user: MemberUser }>("user", "name email")

        .lean(),
      expenseModel.find({ group: groupId as string }).lean(),
      settleUpModel.find({ group: groupId as string }).lean(),
    ]);

    const settlementSuggestion = await calculateSettlementAccounts(
      members,
      expenses,
      settlements,
    );
    const founded = settlementSuggestion.find(
      (s) =>
        s.from._id.toString() === from &&
        s.to._id.toString() === result.data.to,
    );
    if (!founded)
      return res
        .status(400)
        .json({ message: "You don't owe this user anything" });
    const paying = result.data.amount;
    const payable = founded.amount - founded.reported; // left to report
    
    if (payable <= 0) {
      return res
        .status(409)
        .json({ message: "Your payment is already awaiting confirmation" });
    }
    
    if (paying > payable) {
      return res
        .status(400)
        .json({ message: `You can pay at most ₹${(payable / 100).toFixed(2)}` });
    }
    
    await settleUpModel.create({
      group: groupId as string,
      to: result.data.to,
      from,
      amount: paying,
      reportedAt: new Date(),
      status: "reported",
    });
    
    const left = payable - paying;
    return res.status(201).json({
      message: `Payment reported. ₹${(left / 100).toFixed(2)} left to report`,
    });
  
  } catch {
    res.status(500).json({message:"Internal Server Error"});
  }
}
export async function confirmSettlement(req: Request, res: Response) {
  const { settlementId } = req.query;
  if (typeof settlementId !== "string") {
    return res.status(400).json({ message: "No settlement id provided" });
  }

  try {
    const updated = await settleUpModel.findOneAndUpdate(
      { _id: settlementId, to: req.user._id, status: "reported" },
      { $set: { status: "succeeded"  , confirmedAt:new Date()} },
      { new: true },
    );

    if (!updated) {
      return res.status(404).json({ message: "No payment waiting for your confirmation" });
    }

    return res.status(200).json({ message: "Payment confirmed", settlement: updated });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}
export async function rejectSettlement(req: Request, res: Response) {
  const { settlementId } = req.query;
  if (typeof settlementId !== "string") {
    return res.status(400).json({ message: "No settlement id provided" });
  }

  try {
    const updated = await settleUpModel.findOneAndUpdate(
      { _id: settlementId, to: req.user._id, status: "reported" },
      { $set: { status: "rejected" } },
      { new: true },
    );

    if (!updated) {
      return res.status(404).json({ message: "No payment waiting for your confirmation" });
    }

    return res.status(200).json({ message: "Payment rejected", settlement: updated });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}