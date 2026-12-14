import { Schema, model, Types, InferSchemaType } from "mongoose";

export type ExpenseCategoryId =
  | "food"
  | "accommodation"
  | "transport"
  | "groceries"
  | "activities"
  | "shopping"
  | "bills"
  | "education"
  | "other";

export const expenseCategories = [
  "food",
  "accommodation",
  "transport",
  "groceries",
  "activities",
  "shopping",
  "bills",
  "education",
  "other",
] as const satisfies readonly ExpenseCategoryId[];

const expenseSchema = new Schema(
  {
    description: {
      type: String,
      required:true
    },
    paidBy: {
      type: Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },

    group: {
      type: Schema.Types.ObjectId,
      ref: "groups",
      required: true,
    },

    category: {
      type: String,
      enum: expenseCategories,
      required: true,
    },

    paidAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true 
         ,
  }
);

export type ExpenseFields = InferSchemaType<typeof expenseSchema>;

export type ExpenseDocument = ExpenseFields & {
  _id: Types.ObjectId;
};

const expenseModel = model("expenses", expenseSchema);

export default expenseModel;
