import { InferSchemaType, Schema } from "mongoose";
export const splitsSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "users",
    required: true,
  },
  amount: {
    type: Number,
    required:true
  },
});

export type splitsSchemaType = InferSchemaType<typeof splitsSchema> & {_id:Schema.Types.ObjectId}