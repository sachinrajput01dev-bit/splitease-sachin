import mongoose from "mongoose"

export async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI as string)
    console.log("mongo connected")
  } catch (err) {
    console.error("mongo connection failed", err)
    process.exit(1)
  }
}