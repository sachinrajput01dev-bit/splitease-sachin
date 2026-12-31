import type { Request, Response } from "express";
import mongoose, { Mongoose } from "mongoose";
import { Aggregate } from "mongoose";
import expenseModel, { ExpenseDocument } from "../schemas/expenses";
import { groupMemberModel } from "../schemas/group-member";
export  type MemberUser = {
   _id: mongoose.Types.ObjectId; // populate includes _id unless you exclude it
   name: string;
   email: string;
 };
 
 export type GroupMember = {
   user: MemberUser;
 };
export default async function balance(req: Request, res: Response) {
  const user = req.user;
  const userId = user._id;
  const groupId = req.query.groupId
  //
  // first aggregate with groupId
  // then pick all groupmemebers with groupmembers collection which hold
  // user group and their own id
  // then pick all the expenses for that groupId
  if(!groupId) return res.status(400).json("bad request")
 try {
   
   const [members, expenses] = await Promise.all([
       groupMemberModel
         .find({ group: groupId  as string}, { user: 1, _id: 0 })
         .populate<{ user: MemberUser }>("user", "name email")
         
         .lean(),
       expenseModel.find({ group: groupId as string }).lean(),
     ]);
  
   const balance = await getbalance(members , expenses)
   res.status(200).json(balance);
  } catch (err) {
    console.log(err);
    res.status(500).json({message:"Internal Server Error"});
  }
}
export async function getbalance(members:GroupMember[] , expenses:ExpenseDocument[]) {
   const balance = members.map((m) => {
      let totalPaid = 0;
      let totalShare = 0;
      expenses.forEach((e) => {
        if (e.paidBy.equals(m.user._id)) {
          totalPaid = totalPaid + e.amount;
        }
        const currentExpenseShare = e.splits.find((s) =>
          s.user.equals(m.user._id),
        );
        if (currentExpenseShare) {
          totalShare = totalShare + currentExpenseShare.amount;
        }
      });
      let netBalance = totalPaid - totalShare;
      return { user: m.user, totalPaid, totalShare, netBalance };
    });
  return balance 
}