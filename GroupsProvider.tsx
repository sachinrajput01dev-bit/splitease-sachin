import { createContext } from "react";
import { useCallback, useMemo, useState } from "react";
import { createGroup, getUserGroups, type FrontendGroupStructure, type Groups } from "./dbforfrontend/groups";
import { getDb } from "./dbforfrontend/db";
import { readAccessToken } from "./auth-functions/tokener";
import type { Friends } from "./FriendsProvider";

export type GroupCtx = {
  groups: FrontendGroupStructure[];
  getGroup:()=>Promise<void>
  addGroup: (CreateGroupDetail:Omit<Groups ,"id" | "ownerId"> & {memberIds:string[] , members:Friends[]}) => Promise<void>;
};
export const GroupContext = createContext<GroupCtx | null> (null)
export default function GroupContextProvider<GroupCtx>({children}) {
  const [groups, setGroups] = useState<FrontendGroupStructure[]>([]);

  const addGroup = useCallback(
    async (CreateGroupDetail: Omit<Groups, "id" | "ownerId"> & {memberIds:string[] , members:Friends[]}) => {
      const group = await createGroup(CreateGroupDetail);
      
      if (group) {
        
        const optimisticMembersAdded = { group,members:CreateGroupDetail.members.map((mr)=> ({...mr , isFriend:true}))}
        setGroups((prev) => [...prev, optimisticMembersAdded]);
      }
    },
    [],
  );
  const getGroup = useCallback(async () => {
    const result =  await getUserGroups()
    if (!result) return;
    setGroups(result)
  }, []);
  const values = useMemo(() => ({ groups, addGroup  , getGroup}), [groups, addGroup , getGroup]);
  return <GroupContext.Provider value={values}>
   {children} 
  </GroupContext.Provider>
}

