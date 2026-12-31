import type { Request, Response } from "express";
import { sessionUser, userModel } from "../schemas/user";
import * as z from "zod";
import bcrypt from "bcrypt";
import { SessionModel } from "../schemas/session";
import createRefreshToken from "../session-helpers/create-refresh-token";
import createAccessToken from "../session-helpers/create-access-token";
import { MongooseError } from "mongoose";
import { MongoServerError } from "mongodb";
import resolvedSession from "../session-helpers/resolve-session";
import readRefreshToken from "../session-helpers/read-refresh-token";
import { decodeJwt } from "jose";
import { responseEncoding } from "axios";
const createUserBodySchema = z.object({
  name: z.string(),
  email: z.email(),
  image: z.string().nullable().optional(),
  password: z.string().min(8),
});
type createUserBodyType = z.infer<typeof createUserBodySchema>;

export async function createUser(req: Request, res: Response) {
  try {
    const userBody: createUserBodyType = req.body;

    const result = createUserBodySchema.safeParse(userBody);
    if (!result.success) {
      return res.status(400).json();
    }
    const hashedPassword = await bcrypt.hash(userBody.password, 10);
    const userResult = await userModel.create({
      name: userBody.name,
      email: userBody.email,
      password: hashedPassword,
      image: userBody.image,
    });
    const session = await SessionModel.create({ userId: userResult._id });
    const { success, sessionId, userId } = await createRefreshToken(
      session.id,
      res,
    );
    if (!success) throw new Error("creating refresh token failed");
    const token = await createAccessToken({ sessionId, userId, res });
    if (!token) throw new Error("failed to create access token");
    res.status(200).json({ user: userResult });
  } catch (err) {
    if (err instanceof Error && "code" in err && err.code === 11000) {
      return res.status(409).json({ message: "email already exists" });
    }
    res.status(500).json({ message: "internal server error" });
  }
}
const loggedUserBodySchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});
type loggedUserBodyType = z.infer<typeof loggedUserBodySchema>;
export async function loggedUser(req: Request, res: Response) {
  try {
    const result = loggedUserBodySchema.safeParse(req.body);
    if (!result.success)
      return res.status(400).json({ message: "invalid email or password format" });

    const { email, password } = result.data;

    const user = await userModel
      .findOne({ email })
      .select("+password")
      .lean<sessionUser & { password: string }>();

    // same message for both cases, so nobody can tell which emails exist
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ message: "invalid email or password" });

    const session = await SessionModel.create({ userId: user._id });
    const { success, sessionId, userId } = await createRefreshToken(session.id, res);
    if (!success) throw new Error("creating refresh token failed");

    const token = await createAccessToken({ sessionId, userId, res });
    if (!token) throw new Error("failed to create access token");

    const { password: _, ...safeUser } = user;
    return res.status(200).json({ user: safeUser });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function getSession(req: Request, res: Response) {
  const user = await resolvedSession(req, res);
  if (!user) return res.status(401).json({ message: "unauthenticated" });
  return res.status(200).json({ ...user });
}
export async function logout(req: Request, res: Response) {
  try {
    const refresh_token = req.cookies.refresh_token;
    const payload = decodeJwt(refresh_token);
    await SessionModel.findByIdAndDelete(payload.sessionId);
  } catch {
    console.log("something break on logout");
  }

  // 2. clear both cookies
  res.clearCookie("access_token");
  res.clearCookie("refresh_token");

  return res.status(200).json({ message: "logged out" });
}
const findUserSchema = z.object({
  email: z.email(),
});
export async function findUser(req: Request, res: Response) {
  console.log("running finding user");
  console.log(req.query);
  const { email } = req.query;
  const result = findUserSchema.safeParse(req.query);
  console.log(result.data);
  if (!result.success)
    return res.status(409).json({ message: "Validation failed check email" });
  try {
    const user = await userModel.findOne({ email: email as string }).lean();
    if (!user)
      return res.status(404).json({ message: "No user found with this email" });
    return res.status(201).json(user);
  } catch {
    return res.status(500).json({ message: "Internal Server Error" });
  }
}
