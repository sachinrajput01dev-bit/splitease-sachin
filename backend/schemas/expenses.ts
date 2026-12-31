import { Schema, model, Types, InferSchemaType } from "mongoose";
import { splitsSchema, splitsSchemaType } from "./split";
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
      required: true,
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
    splits: {
      type: [splitsSchema],
      validate: [
        hasUniqueUserOnSplitsPerExpense,
        "A user can appear only one time",
      ],
    },
  },
  {
    timestamps: true,
  },
);

export type ExpenseFields = InferSchemaType<typeof expenseSchema>;

export type ExpenseDocument = ExpenseFields & {
  _id: Types.ObjectId;
};
function hasUniqueUserOnSplitsPerExpense(splits: splitsSchemaType[]) {
  const ids = splits.map((s) => s.user);
  const set = new Set(ids);
  return ids.length === set.size;
}
const toPaise = (n: number) => Math.round(n * 100);
const expenseModel = model("expenses", expenseSchema);
expenseSchema.pre("save",async function (next) {
  const sum = this.splits.reduce((s , x)=>s + toPaise(x as number) , 0  )
  if (sum > toPaise(this.amount)) {
    this.invalidate(
      "splits",
       `Splits (${sum / 100}) exceed amount (${this.amount})`,
    )
  }
} )
export default expenseModel;
