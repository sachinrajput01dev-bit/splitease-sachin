import { JWTPayload } from "jose";
import { sessionUser } from "./schemas/user";
declare global {
  namespace Express {
    interface Request {
      user:sessionUser 
       
    }
  }
}
export {}