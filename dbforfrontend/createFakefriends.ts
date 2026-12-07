import { getDb } from "./db";
import type { safeUser } from "./user";
const fakeUsersData = [
  {
    id: "1112222221",
    name: "aman",
    email: "aman01@gmail.com",
    image: undefined,
    password: "aman0101",
  },
  {
    id: "1112222222",
    name: "aryan",
    email: "aryan021@gmail.com",
    image: undefined,
    password: "aryan0103",
  },
  {
    id: "1112222223",
    name: "riya",
    email: "riya.sharma@gmail.com",
    image: undefined,
    password: "riya0204",
  },
  {
    id: "1112222224",
    name: "karan",
    email: "karan_dev@gmail.com",
    image: undefined,
    password: "karan0305",
  },
  {
    id: "1112222225",
    name: "neha",
    email: "neha.verma@gmail.com",
    image: undefined,
    password: "neha0406",
  },
  {
    id: "1112222226",
    name: "rohit",
    email: "rohit99@gmail.com",
    image: undefined,
    password: "rohit0507",
  },
  {
    id: "1112222227",
    name: "sneha",
    email: "sneha.k@gmail.com",
    image: undefined,
    password: "sneha0608",
  },
  {
    id: "1112222228",
    name: "vikas",
    email: "vikas.singh@gmail.com",
    image: undefined,
    password: "vikas0709",
  },
];

export default async function createFakeUser() {
  try {
    
    const db = await getDb()
    await Promise.all(fakeUsersData.map((fake)=>db.add("users" ,fake )))
    return fakeUsersData.map((r) => { 
      const {password , ...rest} = r
      return r
    })  } catch (err) {
    console.log(err)
    return null
  }
  }
