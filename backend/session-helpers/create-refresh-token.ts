import { SessionModel , SessionType  } from "../schemas/session";
import { ObjectId } from "mongodb";
import { SignJWT } from "jose";
import type { Response } from "express";
import { Types } from "mongoose";
const refreshTTL = 30 * 24 * 60 * 60 * 1000;
const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
type createRefreshTokenResult =
  | {
      sessionId: null;
      success: false;
      userId: null;
    }
  | {
      userId: string;
      sessionId:string ;

      success: true;
    };
export default async function createRefreshToken(
  sessionId:  string,
  res: Response,
): Promise<createRefreshTokenResult> {
  const sessionFindResult = await SessionModel.findById(sessionId);
  if (!sessionFindResult)
    return { sessionId: null, success: false, userId: null };

  const token = await new SignJWT({ sessionId: sessionFindResult.id })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret);
  res.cookie("refresh_token", token, {
    sameSite: true,
    httpOnly: true,
    maxAge: refreshTTL * 1000,
  });
  return {
    success: true,
    sessionId: sessionFindResult.id,
    userId: sessionFindResult.userId.toString(),
  };
}
