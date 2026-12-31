import {
  threePeople,
  alreadyEven,
  noExpenses,
  fourPeople,
  aman, 
  riya, 
  karan,
 dev
} from "./fnfortesting";
import { test, expect, describe } from "@jest/globals";
import { calculateSettlementAccounts } from "../controller/settleups";

const resultofThreePeople = [
  {
    from: karan ,
    to: aman,
    amount: 400,
    rejected:0,
    reported:0
  },
  {
    from: riya,
    to: aman,
    amount: 100,
    reported:0,
    rejected:0
  },
];
const resultofFourPeople = [
  {
    from: karan,
    to: aman,
    amount: 400,
    rejected:0,
    reported:0
  },
  {
    from: dev,
    to: aman,
    amount: 200,
    rejected: 0,
    reported:0
  },
  {
    from:dev,
    to: riya,
    amount: 200,
    rejected: 0,
    reported:0
  },
];
describe("this run all test for settleups", () => {
  test("result in three people to make everyone zero", async () => {
    const { members, expenses } = threePeople;
    const data = await calculateSettlementAccounts(members, expenses , []);
    console.log(data, "data from calculation");
    expect(data).toStrictEqual(resultofThreePeople);
  });
  test("result in case of four people to make everyone zero", async () => {
    const { members, expenses } = fourPeople;
    const data = await calculateSettlementAccounts(members, expenses , []);
    console.log(data, "data from calculation");
    expect(data).toStrictEqual(resultofFourPeople);
  });
  test("result in case of everyone paid the same amount to make everyone zero ", async () => {
    const { members, expenses } = alreadyEven;
    const data = await calculateSettlementAccounts(members, expenses , []);
    console.log(data, "data from calculation");
    expect(data).toStrictEqual([]);
  });
  test("result in case of no payment", async () => {
    const { members, expenses } = noExpenses;
    const data = await calculateSettlementAccounts(members, expenses , []);
    console.log(data, "data from calculation");
    expect(data).toStrictEqual([]);
  });
});
