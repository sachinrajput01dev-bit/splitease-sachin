import { readAccessToken, resolvedSession } from "../auth-functions/tokener";
import { getDb } from "./db";
import type { safeUser } from "./user";
export  async function findUser(email:string) {
  if(!email) return null
 const db =  await getDb() 
  const user = await resolvedSession()  
  if(!user) return null
 const foundUser:safeUser = await db.getFromIndex("users", "email", email)
  if(!foundUser) return null
   const friend = await db.getFromIndex("friends", "userid_friendid",[user.id,foundUser.id] )
  if (!friend) return { ...foundUser , isFriend:false }
  return {...foundUser , isFriend:true}
}
export async function helperforCreateFriend(foundUserId:string){
  try {
    const db = await getDb() 
     if(!foundUserId) throw new Error("No id provided")
       const user = await resolvedSession()  
     if (!user) throw new Error("not authenticated")
     const id = crypto.randomUUID()
     const row = { id: crypto.randomUUID(), friendId: foundUserId, userId: user.id };
        await db.add("friends" ,  row)
     
     return    row
  } catch (err ) {
    err instanceof Error ? console.log(err.message) : console.log("Something Went Wrong")
   return null
  }
  
}
export async function removeFriend() {
  
}
export async function showFriends() {
  try {
   const db = await getDb() 
   const user = await readAccessToken()
   if(!user)  throw new Error("not authenticated")
 
   const rows = await db.getAllFromIndex("friends", "userId", user.id)
      const users = await Promise.all(rows.map((r) => db.get("users", r.friendId)))
  
      return users
        .filter((u): u is NonNullable<typeof u> => !!u)
        .map((u) => ({ id: u.id, name: u.name, email: u.email, isFriend: true }))
  } catch (err) {
    console.log(err instanceof Error  ? err.message : err )
    return null 
 }
}