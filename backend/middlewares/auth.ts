import type { Request, Response, NextFunction } from "express";
import readAccessToken from "../session-helpers/read-access-token";
import resolvedSession from "../session-helpers/resolve-session";
import RefreshAccessToken from "../session-helpers/refresh-access-token";
export default async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  let user = await readAccessToken(req, res ,  null);
  if (!user) {
    user = await resolvedSession(req, res);
  }
  if (!user) return res.status(401).json({ message: "unauthenticed" });
  req.user = user;
  next();
}
