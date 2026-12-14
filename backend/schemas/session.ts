import mongoose, { Schema, InferSchemaType, Types } from "mongoose";

const SIX_MONTHS_MS = 1000 * 60 * 60 * 24 * 30 * 6; // ~180 days

const sessionSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + SIX_MONTHS_MS),
      index: { expireAfterSeconds: 0 }, // TTL: Mongo deletes the doc once expiresAt passes
    },
  },
  { timestamps: true },
);

export type SessionType = InferSchemaType<typeof sessionSchema> & {
  _id: Types.ObjectId;
};

export const SessionModel = mongoose.model<SessionType>(
  "Session",
  sessionSchema,
);
