import { SignJWT } from "jose";
import bcrypt from "bcryptjs";
import {
  createAccessToken,
  createRefreshToken,
  setCookie,
} from "../auth-functions/tokener";
import { createSession } from "./session";
import type { stripTypeScriptTypes } from "node:module";
import { getDb } from "./db";
export type User = {
  id: string;
  name: string;
  email: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
  password: string;
};
export type safeUser = Omit<User, "password">;
export type userFormData = {
  name: string;
  email: string;
  image?: string;
  password: string;
};
export const userData: User[] = [];
async function hashedPassword(password: string) {
  return bcrypt.hash(password, 10);
}
export async function helperforCreateUser(user: userFormData) {
  try {
    const db = await getDb();
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    const updatedAt = new Date().toISOString();
    console.log(user.password);
    const hashPassword = await bcrypt.hash(user.password, 10);
    const existing = await db.getFromIndex("users", "email", user.email);
    if (existing) throw new Error("user already exists");
    const userToBeStore: User = {
      id,
      createdAt,
      updatedAt,
      ...user,
      password: hashPassword,
    };
    await db.add("users", userToBeStore);
    const { password, ...safeUser } = userToBeStore;

    const sessionId = await createSession(safeUser.id);
    if (!sessionId) throw new Error("create_session_err");
    console.log(sessionId, "this is the session id ");
    const refreshToken = await createRefreshToken(sessionId);

    await createAccessToken(refreshToken);
  } catch (err) {
    console.log(err);
    throw new Error("failed to create user");
  }
}
export async function helperForLoggedUser({
  email,
  password,
}: {
  email: string;
  password: string;
}) {
  const db = await getDb();
  if (!email || !password) throw new Error("please fill the all details");
  console.log(email)
  const user = await db.getFromIndex("users", "email", email);
  console.log(user)
  const isPasswordCorrect = await bcrypt.compare(password, user.password);
  if (!isPasswordCorrect) throw new Error("password is not correct try again");
  const sessionId = await createSession(user.id);
  if (!sessionId) throw new Error("failed to create session try again");
  const token = await createRefreshToken(sessionId);

  await createAccessToken(token);
}
