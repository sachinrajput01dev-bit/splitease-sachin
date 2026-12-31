import express from "express";
import mongoose from "mongoose";
import { main } from "./main";
import { connectDB } from "./db";
import { createUser, findUser, getSession, loggedUser, logout } from "./controller/user";
import requireAuth from "./middlewares/auth";
import resolvedSession from "./session-helpers/resolve-session";
import cookieParser from "cookie-parser";
import cors from "cors";
import createGroup, { addMembres, getGroups } from "./controller/group";
import { createExpense, getGroupExpenses, removeGroupExpense, updateExpense, updateExpenseSchema } from "./controller/expenses";
import balance from "./controller/balance";
import reportSettlement, { confirmSettlement, getSettlementHistroy, getSettleupSuggestion, rejectSettlement } from "./controller/settleups";
const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json());
async function start() {
  await connectDB();
  const port = Number(process.env.PORT) || 3000 
  app.listen(port, () => console.log(`running on ${port}`));
}
app.get("/user", requireAuth, (req, res) => {
  res.status(200).json({ message: "you sucessful reach /user" });
});
app.post("/user", requireAuth, (req, res) => {
  res.status(200).json({
    user: req?.user,
  });
});
app.post("/register-user", createUser);
app.post("/logged-user", loggedUser);

app.get("/get-session", getSession);
app.use(requireAuth)
app.post("/log-out" , logout)
app.get("/find-user" , findUser)
app.get("/user-groups" , getGroups)
app.post("/create-expense" , createExpense)
app.get("/get-group-expenses" , getGroupExpenses)
app.post("/create-group", createGroup)
app.delete("/expense/:groupId/:expenseId" , removeGroupExpense)
app.patch("/expense/:groupId/:expenseId" , updateExpense)
app.get("/get-group-balance" , balance)
app.get("/get-group-settlement-suggestion" , getSettleupSuggestion)
app.get("/get-group-settlement-history" , getSettlementHistroy)
app.post("/report-settlement" , reportSettlement)
app.patch("/confirm-settlement"  , confirmSettlement)
app.patch("/reject-settlement" , rejectSettlement)
app.post("/add-member" , addMembres)
start();
