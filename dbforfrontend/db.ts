
// dbforfrontend/db.ts
import { openDB, type IDBPDatabase } from "idb";

let dbPromise: Promise<IDBPDatabase> | null = null;

export function getDb() {
  dbPromise ??= openDB("mockdb", 7, {
    upgrade(db , oldversion ,newVersion ,  transaction) {
      if (oldversion < 1) {
        const users = db.createObjectStore("users" ,{keyPath:"id" })
                 users.createIndex("email" , "email" , {unique:true})
                 const sessions = db.createObjectStore("sessions", { keyPath: "id" })
                 sessions.createIndex("userId" , "userId" ) 
     }
      
      if (oldversion < 2) {
        const friends = db.createObjectStore("friends", { keyPath: "id" })
        friends.createIndex("userId", "userId")
        friends.createIndex("userid_friendid",["userId" , "friendId"] , {unique:true})
     }
      if (oldversion < 3) {
     const groups = db.createObjectStore("groups" , {keyPath:"id"})   
     groups.createIndex("ownerId" , "ownerId")
     
     }
      if (oldversion < 4) {
       const groupMembers = db.createObjectStore("groupsMembers" , {keyPath:"id"})
       groupMembers.createIndex("userId" , "userId")
     }
    if (oldversion < 5) {
      const groupMembers = transaction.objectStore("groupsMembers");
      groupMembers.createIndex("groupId", "groupId");
      groupMembers.createIndex("groupId_userId", ["groupId", "userId"], { unique: true });
    }
      if (oldversion < 6) {
      const expense = db.createObjectStore("expense" , {keyPath:"id"})
      expense.createIndex("groupId" , "groupId")
        const expenseMembers = db.createObjectStore("expenseMembers" , {keyPath:"id"})
        expenseMembers.createIndex("userId" , "userId")
    }
      if (oldversion < 7) {
      const expenseMembers = transaction.objectStore("expenseMembers");
      expenseMembers.createIndex("expenseId" , "expenseId")
    }
    },
  });
  
  return dbPromise;
}