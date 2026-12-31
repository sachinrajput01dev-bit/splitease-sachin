
import { Link } from 'react-router'
import { ArrowRight, Plus } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Card, CardContent, CardFooter } from '~/components/ui/card'
import { cn } from '~/lib/utils'
import { type GroupCategoryId } from '~/routes/group'
import { Plane , House , Users , PartyPopper , CalendarDays , Layers , type LucideIcon } from 'lucide-react'
import { Avatar, AvatarFallback } from '../ui/avatar'
import { Button } from '../ui/button'
import type { GroupWithMembers } from '../../../types/group'
export const balanceToneClass = {
  owe: 'text-destructive',
  owed: 'text-primary',
  settled: 'text-muted-foreground',
} as const
const VISIBLE_AVATAR_LIMIT = 4

export type GroupCategory = {
  id: GroupCategoryId
  label: string
  icon: LucideIcon
}
export const groupCategories: GroupCategory[] = [
  { id: 'trip', label: 'Trip & Travel', icon: Plane },
  { id: 'hostel', label: 'Hostel Room', icon: House },
  { id: 'flatmates', label: 'Flatmates', icon: Users },
  { id: 'party', label: 'Party / Event', icon: PartyPopper },
  { id: 'college', label: 'College Fest', icon: CalendarDays },
  { id: 'general', label: 'General / Other', icon: Layers },
]
export function getCategory(id: GroupCategoryId) {
  return groupCategories.find((category) => category.id === id) ?? groupCategories[0]
}
export function GroupCard({ group ,  yourNet }: { group:GroupWithMembers,  yourNet: number }) {
  const groupDetail = group.group
  const categoryDetail = getCategory(groupDetail.category as GroupCategoryId)
  const CategoryIcon = categoryDetail.icon
  const CategoryBadge = categoryDetail.label
  console.log(CategoryIcon)
  
  const visibleMembers = group.members.slice(0, 2) 
  const hiddenMemberCount = group.members.length - visibleMembers.length
 const balance = 0 
  return (
    <Link
      to={`/groups/${groupDetail._id}`}
      className="group block h-full rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Card className="h-full rounded-2xl border-border/80 shadow-sm transition-colors group-hover:border-primary/30 group-hover:bg-muted/30">
        <CardContent className="flex h-full flex-col gap-2 ">
          <div className="flex items-start justify-between gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
              <CategoryIcon className="size-5" />
            </span>
            <Badge variant="secondary">{CategoryBadge}</Badge>
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-xl text-primary  font-semibold">{groupDetail.name}</h2>
            <p className="mt-1 line-clamp-2 text-sm  captilism leading-6 text-muted-foreground">{groupDetail.description}</p>
          </div>

        </CardContent>
        <CardFooter >
          <div className="flex w-full justify-between">
            <div className='flex ml-2'>
              
              {visibleMembers.map((member, index) => (
                             <Avatar className={"-ml-2"}>
                               <AvatarFallback>
                                 {member.user.name[0]}
                               </AvatarFallback>
                            </Avatar> 
                           ))}
                           {hiddenMemberCount > 0 && (
                             <span className="-ml-2 grid size-8 place-items-center rounded-full bg-muted text-[11px] font-semibold text-muted-foreground ring-2 ring-card">
                               +{hiddenMemberCount}
                             </span>
                           )}
                         </div>
             
            </div>
                                <Button className="flex items-center gap-2 text-right">
                     <p className={cn('text-xs font-semibold sm:text-sm ',)}>Open</p>
                     <ArrowRight aria-hidden="true" className="size-4 shrink-0  transition-transform group-hover:translate-x-0.5" />
                   </Button>
        </CardFooter>
      </Card>
    </Link>
  )
}