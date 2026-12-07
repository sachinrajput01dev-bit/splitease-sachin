import { createContext } from "react";
import type { safeUser } from "./dbforfrontend/user";
import { useCallback, useEffect, useMemo, useState } from "react";
import { helperforCreateFriend, showFriends } from "./dbforfrontend/friends";
export type Friends = safeUser & {isFriend:boolean}
type FriendCtx = {
  getFriendList: () => void
  removeFriend:(id:string)=>void
  addFriend:(friend:safeUser)=>void
  friends:Friends[] 
  loading:boolean
}
export const FriendsContext = createContext<FriendCtx |  null>(null)
export default function FriendContextProvider({children}){
  const [friends , setFriends] = useState<Friends[] >([])
  const [loading , setLoading] = useState(true)
  const getFriendList = useCallback(async() => {
   const fnfriends =  await showFriends() 
  setLoading(false) 
    if (fnfriends) {
      setFriends(fnfriends)
   }
 },[])
  const removeFriend = useCallback(async () => {
    
  },[])
  const addFriend = useCallback(async (foundUser:safeUser) => {
     
    setFriends((prev)=>[...prev ,{...foundUser , isFriend:true} ] ) 
  const result = await  helperforCreateFriend(foundUser.id)  
  } , [])
  const values = useMemo(()=>({getFriendList , friends , loading  , removeFriend , addFriend}), [getFriendList , friends ,loading , removeFriend , addFriend  ])
  return (
    <FriendsContext.Provider value={values}>
      {children}
    </FriendsContext.Provider>
  )
}
