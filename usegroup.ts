import { useContext } from "react";
import { GroupContext } from "./GroupsProvider";
export default function useGroup() {
  const ctx = useContext(GroupContext)
  if(!ctx) throw new Error("")
 return ctx 
}