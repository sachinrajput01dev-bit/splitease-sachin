import { model } from "mongoose";
import { Schema } from "mongoose";
const groupMemberSchema = new Schema(
  {
    group: { type: Schema.Types.ObjectId, ref: "groups", required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: "users", required: true, index: true },
  },
  { timestamps: true }
);

groupMemberSchema.index({ group: 1, user: 1 }, { unique: true });

export const groupMemberModel = model("GroupMember", groupMemberSchema);