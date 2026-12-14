import mongoose ,  { Schema  , InferSchemaType, HydratedDocument, Types} from "mongoose";
import { URLSearchParamsIterator } from "node:url";
const userSchema = new Schema({
  name: { required: true, type: String },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email"],
  },
  image: {
    type: String,
  },
  joinedDate: { type: Date, default: Date.now },
  password: { type: String, required: true  , select:false , minlength:[8 , "password is too small"]},
});
export type leanUser = InferSchemaType<typeof userSchema> & {_id:Types.ObjectId}
export type sessionUser = Omit<leanUser, "password"> &{_id:string}
export type userDoc = HydratedDocument<leanUser>
export  const userModel =  mongoose.model("users" , userSchema)