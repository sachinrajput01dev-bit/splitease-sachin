import type { Request, Response } from "express";
import { decodeJwt, jwtVerify } from "jose";
import { secret } from "../utils/secret-encoder";
import { sessionUser } from "../schemas/user";
import RefreshAccessToken from "./refresh-access-token";
type readAccessTokenResult = {
  user: sessionUser | null;
  iat: null | number;
};
const refresh_cycle_of_access_token = 5 * 60;
export default async function (
  req: Request,
  res: Response,
  tokenArg: string | null,
) {
  let token = tokenArg;
  if (!token) {
    token = req.cookies?.access_token;
    if (!token) return null;
  }
  try {
    const { payload } = await jwtVerify(token, secret);
    const { iat, exp, ...user } = payload;
    if (iat) {
      const tokenAge = Date.now() / 1000 - iat;
      if (tokenAge >= refresh_cycle_of_access_token)
        await RefreshAccessToken(req, res);
    }
    return user as sessionUser;
  } catch (err) {
    console.error("decodeJwt failed:", err);
    return null;
  }
}
