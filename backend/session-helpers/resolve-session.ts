import type { Request, Response } from "express";
import readAccessToken from "./read-access-token";
import RefreshAccessToken from "./refresh-access-token";
const refresh_after_seconds = 50;
export default async function resolvedSession(req: Request, res: Response) {
  let user = await readAccessToken(req, res, null);

  if (!user) {
    console.log("read access token failed")
    const { refreshed, token } = await RefreshAccessToken(req, res);
        
    if (!refreshed) return null;
    user = await readAccessToken(req, res, token);
  }
  if (!user) return null;
  return user;
}
