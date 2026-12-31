import mongoose, { InferSchemaType, model } from "mongoose";
import { Schema } from "mongoose";
const settleUpSchema = new Schema(
  {
    group: { type: Schema.Types.ObjectId, ref: "groups", required: true },
    from: { type: Schema.Types.ObjectId, ref: "users", required: true },
    to: { type: Schema.Types.ObjectId, ref: "users", required: true },
    amount: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isInteger,
    },
    status: {
      type: String,
      enum: ["reported", "succeeded", "rejected"],
      default: "reported",
    },
    reportedAt: Date,
    confirmedAt: Date,
  },
  { timestamps: true },
);

settleUpSchema.index({ from: 1, status: 1, group: 1 });
settleUpSchema.index({ to: 1, status: 1, group: 1 });
settleUpSchema.index({ group: 1 });
export const settleUpModel = model("settleups", settleUpSchema);
export type SettleUpFields = InferSchemaType<typeof settleUpSchema>
export type SettleUpDocument = SettleUpFields & {
  _id:mongoose.Types.ObjectId
} 