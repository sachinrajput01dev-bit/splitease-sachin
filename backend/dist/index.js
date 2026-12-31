"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const db_1 = require("./db");
const user_1 = require("./controller/user");
const auth_1 = __importDefault(require("./middlewares/auth"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const cors_1 = __importDefault(require("cors"));
const group_1 = __importStar(require("./controller/group"));
const expenses_1 = require("./controller/expenses");
const balance_1 = __importDefault(require("./controller/balance"));
const settleups_1 = __importStar(require("./controller/settleups"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)({
    origin: "http://localhost:5173",
    credentials: true,
}));
app.use((0, cookie_parser_1.default)());
app.use(express_1.default.json());
async function start() {
    await (0, db_1.connectDB)();
    app.listen(3000, () => console.log("running on 3000"));
}
app.get("/user", auth_1.default, (req, res) => {
    res.status(200).json({ message: "you sucessful reach /user" });
});
app.post("/user", auth_1.default, (req, res) => {
    res.status(200).json({
        user: req?.user,
    });
});
app.post("/register-user", user_1.createUser);
app.post("/logged-user", user_1.loggedUser);
app.get("/get-session", user_1.getSession);
app.use(auth_1.default);
app.post("/log-out", user_1.logout);
app.get("/find-user", user_1.findUser);
app.get("/user-groups", group_1.getGroups);
app.post("/create-expense", expenses_1.createExpense);
app.get("/get-group-expenses", expenses_1.getGroupExpenses);
app.post("/create-group", group_1.default);
app.delete("/expense/:groupId/:expenseId", expenses_1.removeGroupExpense);
app.patch("/expense/:groupId/:expenseId", expenses_1.updateExpense);
app.get("/get-group-balance", balance_1.default);
app.get("/get-group-settlement-suggestion", settleups_1.getSettleupSuggestion);
app.get("/get-group-settlement-history", settleups_1.getSettlementHistroy);
app.post("/report-settlement", settleups_1.default);
app.patch("/confirm-settlement", settleups_1.confirmSettlement);
app.patch("/reject-settlement", settleups_1.rejectSettlement);
app.post("/add-member", group_1.addMembres);
start();
//# sourceMappingURL=index.js.map