import {getDb } from "./db";

export type Session = {
  id: string,
  userId: string,
  createdAt: string,
  updatedAt: string,
 
}
export async function createSession(userId: string) {
  const db = await getDb()
  if (!userId) return;
  const sessiontoBeCreated:Session = {id:crypto.randomUUID() , userId , createdAt:new Date().toISOString() , updatedAt:new Date().toISOString()}
  db.add("sessions",sessiontoBeCreated)
   return sessiontoBeCreated.id
}

