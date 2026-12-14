import { jwtVerify, SignJWT } from "jose";
import { SessionModel , type SessionType } from "../schemas/session";
import { sessionUser, userModel  } from "../schemas/user";
import { type Response } from "express";
import { Types } from "mongoose";
import { ObjectId } from "mongodb";
const secret = new TextEncoder().encode(process.env.JWT_SECRET!);

const accessTTL = 10 * 60 * 1000;
export default async function createAccessToken({
  sessionId,
  userId,
  res,
}: {
  sessionId: Types.ObjectId | string;
  userId: string | null;
  res: Response;
}) {
  try {
    let user_Id = userId;
    if (!user_Id) {
      const sessionFindResult = await SessionModel.findById(sessionId);
      user_Id = sessionFindResult?.userId.toString() ?? null;
    }
    if (!user_Id) throw new Error("no user id is provided by refresh token ");
    const user = await userModel.findById(user_Id).lean<sessionUser>();
    if (!user) throw new Error("user not found");
   
    const token = await new SignJWT({...user , _id:user._id.toString()})
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("10m")
      .sign(secret);
    res.cookie("access_token", token, { httpOnly: true, sameSite: true , maxAge:accessTTL * 1000 });
    return token
  } catch (err) {
    console.log(err);
    return null 
      }
}
