// app/context/auth.ts
import { createContext, useContext } from "react";
import type { User } from "../../types/user";
export const AuthContext = createContext<User | null>(null);

export function useAuthUser(): User {
  const user = useContext(AuthContext);
  if (!user) throw new Error("useAuthUser must be used inside ProtectedRoute");
  return user;
}