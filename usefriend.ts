import { useContext } from "react";
import { FriendsContext } from "./FriendsProvider";
export default function useFriend() {
 const ctx = useContext(FriendsContext) 
  if (!ctx) throw new Error("use friend must be used in Friend Provider ")
  return ctx
}