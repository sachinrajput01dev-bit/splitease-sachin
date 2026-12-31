export type SettlementUser = {
  _id: string,
  name: string,
  email:string
}
export type Suggestion = {
  from: SettlementUser,
  to: SettlementUser,
  amount: number,
  reported: number,
  rejected:number
}