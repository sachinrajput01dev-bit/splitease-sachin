import type { MemberUser } from "../backend/controller/balance";
import type { SettlementUser } from "./suggestion";

export type SettlementHistory = {
  _id:string
  to:SettlementUser;
  amount: number;
  from: SettlementUser;
  status: "succeeded" | "reported" | "rejected";
  reportedAt: string;
  confirmedAt: string;
};
