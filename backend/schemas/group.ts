
import { Schema, model, InferSchemaType, Types } from "mongoose";

export const GROUP_CATEGORIES = [

  "trip" , "hostel" , "flatmates" , "party" , "college" , "general"
  
] as const; // match your groupCategories ids

const groupSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, trim: true, default: "" },
    category: { type: String, enum: GROUP_CATEGORIES, default: "trip" },
    createdBy: { type: Schema.Types.ObjectId, ref: "users", required: true },
  },
  { timestamps: true } // adds createdAt + updatedAt automatically
);

export type Group = InferSchemaType<typeof groupSchema> & {_id:Types.ObjectId};
export const groupModel = model("groups", groupSchema);