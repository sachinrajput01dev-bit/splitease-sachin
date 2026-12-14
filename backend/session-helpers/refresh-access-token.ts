import mongoose from "mongoose";
import createAccessToken from "./create-access-token";
import createRefreshToken from "./create-refresh-token";
import readRefreshToken from "./read-refresh-token";
import type { Response, Request } from "express";
export default async function RefreshAccessToken(req: Request, res: Response) {
  // in this we refresh access token but also f user logged in daily
  // we refresh their refresh token once a day

  let refreshed = false;
  try {
    const { isValid, payload } = await readRefreshToken(req);
    if (!isValid) return {refreshed ,token:null} 
    const iat = payload?.iat;
    const sessionId = payload.sessionId as string;
    if (!iat) throw new Error("token missing issued Date");
    const tokenAge = Math.floor(Date.now() / 1000 - iat);
    let user_Id: string | null = null;
    if (tokenAge >= 24 * 60 * 60) {
      const result = await createRefreshToken( sessionId , res);
      if (!result.success) throw new Error("creation of refresh token failed");
      
      user_Id = result.userId;
    }

    const token = await createAccessToken({ sessionId, userId: user_Id, res });
    refreshed = true;
    return { refreshed, token };
  } catch (err) {
    console.log(err , "refresh_token_err");
    return { refreshed, token: null };
  }
}
