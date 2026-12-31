import { Types } from "mongoose";

const id = () => new Types.ObjectId();

export const aman = { _id: id(), name: "Aman", email: "aman@test.com" };
export const riya = { _id: id(), name: "Riya", email: "riya@test.com" };
export const karan = { _id: id(), name: "Karan", email: "karan@test.com" };
export const dev = { _id: id(), name: "Dev", email: "dev@test.com" };

const expense = (
  paidBy: typeof aman,
  amount: number,
  users: (typeof aman)[],
) => ({
  _id: id(),
  paidBy: paidBy._id,
  amount,
  splits: users.map((u) => ({ user: u._id, amount: amount / users.length })),
});

const three = [aman, riya, karan];
const four = [aman, riya, karan, dev];
const toMembers = (users: (typeof aman)[]) => users.map((user) => ({ user }));

export const threePeople = {
  members: toMembers(three),
  expenses: [expense(aman, 900, three), expense(riya, 300, three)],
};

export const fourPeople = {
  members: toMembers(four),
  expenses: [expense(aman, 1000, four), expense(riya, 600, four)],
};

export const alreadyEven = {
  members: toMembers(three),
  expenses: three.map((u) => expense(u, 300, three)),
};

export const noExpenses = {
  members: toMembers(three),
  expenses: [],
};