

export type SplitMethod = 'equal' | 'exact' | 'percentage'

export function splitEqually(total: number, memberIds: string[]): ExpenseShares {
  const totalCents = Math.round(total * 100)
  const baseCents = Math.floor(totalCents / memberIds.length)
  const extraCents = totalCents - baseCents * memberIds.length

  return Object.fromEntries(memberIds.map((id, index) => [id, (baseCents + (index < extraCents ? 1 : 0)) / 100]))
}
export type ExpenseShares = Record<string, number>
export type SplitInputs = Record<string, string>

export const splitMethods: { id: SplitMethod; label: string }[] = [
  { id: 'equal', label: 'Equal Split' },
  { id: 'exact', label: 'Exact Split' },
  { id: 'percentage', label: 'Percentage Split' },
]

export type SplitRequest = {
  method: SplitMethod
  amount: number
  participantIds: string[]
  inputs: SplitInputs
}

export type SplitResult = { ok: true; shares: ExpenseShares } | { ok: false; error: string }

function readNumber(value: string | undefined) {
  return value === undefined || value.trim() === '' ? 0 : Number(value)
}

function toCents(value: number) {
  return Math.round(value * 100)
}

function sumOf(values: number[]) {
  return values.reduce((total, value) => total + value, 0)
}

function toShares(participantIds: string[], centsById: number[]): ExpenseShares {
  return Object.fromEntries(participantIds.map((id, index) => [id, centsById[index] / 100]))
}

export function getSplitRemainder({ method, amount, participantIds, inputs }: SplitRequest): number {
  if (method === 'equal') return 0

  const target = method === 'exact' ? amount : 100
  const entered = sumOf(participantIds.map((id) => readNumber(inputs[id])))
  return Math.round((target - entered) * 100) / 100
}

export function buildShares(request: SplitRequest): SplitResult {
  const { method, amount, participantIds, inputs } = request

  if (participantIds.length === 0) return { ok: false, error: 'Pick at least one person to split with.' }
  if (method === 'equal') return { ok: true, shares: splitEqually(amount, participantIds) }

  const values = participantIds.map((id) => readNumber(inputs[id]))
  if (values.some((value) => !Number.isFinite(value) || value < 0)) {
    return { ok: false, error: 'Each share must be a positive number.' }
  }

  const totalCents = toCents(amount)

  if (method === 'exact') {
    const enteredCents = values.map((value) => toCents(value))
    if (sumOf(enteredCents) !== totalCents) {
      return { ok: false, error: 'Exact amounts must add up to the total amount.' }
    }
    return { ok: true, shares: toShares(participantIds, enteredCents) }
  }

  if (Math.abs(sumOf(values) - 100) > 0.001) {
    return { ok: false, error: 'Percentages must add up to 100%.' }
  }

  const cents = values.map((percent) => Math.floor((totalCents * percent) / 100))
  let leftoverCents = totalCents - sumOf(cents)
  for (let index = 0; leftoverCents > 0; index++, leftoverCents--) {
    cents[index] += 1
  }

  return { ok: true, shares: toShares(participantIds, cents) }
}