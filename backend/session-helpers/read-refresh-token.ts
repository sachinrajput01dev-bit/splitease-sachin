import { type Request, Response } from "express";
import { type JWTPayload, jwtVerify } from "jose";
import { secret } from "../utils/secret-encoder";
type ReadRefreshTokenType = {
  isValid: false
  payload:null
  
} | {
  isValid: true, 
  payload:JWTPayload
}
export default async function (req: Request):Promise<ReadRefreshTokenType> {
  let isValid = false;
  try {
    const { refresh_token } = req.cookies;
    if (!refresh_token) return { isValid, payload: null }
    const { payload } = await jwtVerify(refresh_token, secret);
    isValid = true;
     return { isValid, payload };
  } catch (err) {
    return { isValid:false, payload: null };
  }
}
