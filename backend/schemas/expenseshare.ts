import mongoose, { Schema, model, Types } from "mongoose";



const expenseShareSchema = new Schema<IExpenseShare>(
  {
    expense: {
      type: Schema.Types.ObjectId,
      ref: "Expense",
      required: true,
    },

    group: {
      type: Schema.Types.ObjectId,
      ref: "Group",
      required: true,
    },

    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { timestamps: true }
);


expenseShareSchema.index(
  { expense: 1, user: 1 },
  { unique: true }
);

export const expenseShareModel = model(
  "ExpenseShare",
  expenseShareSchema
);