import type { User } from "./user";
export type balance = {
  user: Omit<User , "image">,
  totalPaid: number,
  totalShare: number, 
  netBalance:number 
}