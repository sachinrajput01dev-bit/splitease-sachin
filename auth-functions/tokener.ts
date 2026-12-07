import { decodeJwt, jwtDecrypt, jwtVerify, SignJWT } from "jose";
import { type safeUser, type User } from "../dbforfrontend/user";
import { getDb } from "../dbforfrontend/db";

const secret = new TextEncoder().encode(import.meta.env.VITE_JWT_SECRET!);
function getCookies(name: string) {
  return document.cookie
    .split("; ")
    .find((row) => row.startsWith(name + "="))
    ?.split("=")[1];
}
export type AccessToken = {
  id: string;
  name: string;
  email: string;
  iat: string;
  exp: string;
  image: string;
};
export async function createAccessToken(refreshToken: string) {
  const db = await getDb();
  try {
    const { payload } = await jwtVerify(refreshToken, secret, {
      algorithms: ["HS256"],
    });

    //this function runs on every access token refresh 
    // adn refresh refreshtoken if more than 24 hour pass since issue 
    const tokenAge =  Math.floor(Date.now() / 1000) - payload.iat!;
    if (tokenAge >= 24 *  60* 60) {
     await createRefreshToken(payload.sessionId as string)
    }
    console.log("refresh token expires in", tokenAge, "seconds");
    const session = await db.get("sessions", payload.sessionId as string);
    console.log("session found", session);
    if (!session) throw new Error("session not found");
    const user: User = await db.get("users", session.userId);

    if (!user) throw new Error("user not found");
    const { password, ...safeUser } = user;
    const token = await new SignJWT(safeUser)
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("1m")
      .setIssuedAt()
      .sign(secret);
    if (!token) throw new Error("sign jwt error");
    setCookie("access_token", token, 60);
  } catch (err) {
    console.log(err);
    return null;
  }
}
export async function readAccessToken() {
  try {
    const accessToken = getCookies("access_token");
    if (!accessToken) return null;
    const { payload } = await jwtVerify(accessToken, secret);
    const { iat, exp, ...rest } = payload;
    const user: safeUser = rest as safeUser;
    return user;
  } catch (err) {
    return null;
  }
}
type RefreshTokentype = {
  sessionId: string;
  iat: string;
  exp: string;
};
export async function createRefreshToken(sessionId: string) {
  try {
    const token = await new SignJWT({ sessionId })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("7d")
      .setIssuedAt()
      .sign(secret);
    setCookie("refresh_token", token, 7 *  24 *  60 * 60);
    return token;
  } catch (err) {
    throw new Error("failed to create refresh token");
  }
}
export function setCookie(name: string, value: string, maxAgeSec: number) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSec}; SameSite=Lax`;
}
export async function refreshAccessToken() {
  let refreshed = false;
  const refreshToken = getCookies("refresh_token");
  if (!refreshToken) return refreshed;
  try {
    await createAccessToken(refreshToken);
    refreshed = true;
    return refreshed;
  } catch (err) {
    return refreshed;
  }
}

export async function resolvedSession() {
  const claims = await readAccessToken();
  if (claims) return claims;
  if (!(await refreshAccessToken())) return null;
  return readAccessToken();
}
