
'use client'

import { Check } from 'lucide-react'
import { getSplitRemainder, type SplitInputs, type SplitMethod } from './split'
import { Input } from '~/components/ui/input'
import { cn } from '~/lib/utils'
import { Avatar, AvatarFallback } from '~/components/ui/avatar'
import useUser from '../../../tanstack-getters/user'
 type ParticipantPickerProps = {
   members:{id:string , name:string , email:string}[]
   selectedIds: string[]
  method: SplitMethod
  amount: number
  inputs: SplitInputs
  onToggle: (memberId: string) => void
  onInputChange: (memberId: string, value: string) => void
}

function getSummary({ method, amount, selectedIds, inputs }: Omit<ParticipantPickerProps, 'members' | 'onToggle' | 'onInputChange'>) {
  if (method === 'equal') {
    if (!Number.isFinite(amount) || amount <= 0 || selectedIds.length === 0) return 'Enter an amount to see each share.'
    return `${amount / selectedIds.length} each, split equally`
  }

  const remainder = getSplitRemainder({ method, amount, participantIds: selectedIds, inputs })
  if (method === 'exact') {
    if (remainder === 0) return `Amounts add up to ${amount}`
    return remainder > 0 ? `${remainder} left to assign` : `${-remainder} over the total`
  }

  if (remainder === 0) return 'Percentages add up to 100%'
  return remainder > 0 ? `${remainder}% left to assign` : `${-remainder}% over 100%`
}

export function ParticipantPicker({
  members,
  selectedIds,
  method,
  amount,
  inputs,
  onToggle,
  onInputChange,
}: ParticipantPickerProps) {
  const {data:user} = useUser()
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {getSummary({ method, amount, selectedIds, inputs })}
      </p>

      <ul className={cn('grid grid-cols-1 gap-2', method === 'equal' && 'sm:grid-cols-2')}>
        {members.map((member) => {
          const selected = selectedIds.includes(member.id)
          const label = member.id === user?._id ? `${member.name} (You)` : member.name

          return (
            <li
              key={member.id}
              className={cn(
                'flex items-center gap-2 rounded-xl border px-3 py-2.5 transition-colors',
                selected ? 'border-primary/40 bg-primary/5' : 'border-border bg-card hover:bg-muted',
              )}
            >
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onToggle(member.id)}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-md text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <Avatar>
                  <AvatarFallback>{member.name[0] }</AvatarFallback>
                </Avatar>
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{label}</span>
                {selected && <Check aria-hidden="true" className="size-4 shrink-0 text-primary" />}
              </button>

              {selected && method !== 'equal' && (
                <div className="flex shrink-0 items-center gap-1">
                  {method === 'exact' && (
                    <span aria-hidden="true" className="text-sm text-muted-foreground">
                      ₹
                    </span>
                  )}
                  <Input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={inputs[member.id] ?? ''}
                    onChange={(event) => onInputChange(member.id, event.target.value)}
                    placeholder="0"
                    aria-label={`${member.name} ${method === 'exact' ? 'amount' : 'percentage'}`}
                    className="h-8 w-24 text-right tabular-nums"
                  />
                  {method === 'percentage' && (
                    <span aria-hidden="true" className="text-sm text-muted-foreground">
                      %
                    </span>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>
      
    </div>
  )
}