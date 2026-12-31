
'use client'

import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { Input } from '~/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { CreateGroupDialog } from '~/components/groups/group-create' 
import { GroupCard } from '~/components/groups/group-card'
import { groupCategories } from '~/lib/group-categoary'
import useGroups from '../../tanstack-getters/group'
import type { GroupWithMembers } from '../../types/group'
export type GroupCategoryId = 'trip' | 'hostel' | 'flatmates' | 'party' | 'college' | 'general'
type CategoryFilter = GroupCategoryId | 'all'

const categoryFilterItems: { value: CategoryFilter; label: string }[] = [
  { value: 'all', label: 'All categories' },
  ...groupCategories.map(({ id, label }) => ({ value: id, label })),
]

export default function GroupsPage() {
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all')
  const {isPending , isError , data:groupsandTheirMembers} = useGroups()

  const visibleGroups = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return groupsandTheirMembers?.filter((i) => {
      const matchesCategory = categoryFilter === 'all' || i.group.category === categoryFilter
      const matchesQuery =
        !normalizedQuery ||
        i.group.name.toLowerCase().includes(normalizedQuery) ||
        i.group.description?.toLowerCase().includes(normalizedQuery)

      return matchesCategory && matchesQuery
    })
  }, [groupsandTheirMembers, query, categoryFilter])
  console.log(groupsandTheirMembers ,"groups in gorupProvider")
 console.log("this is the Visible groups" , visibleGroups)
  return (
    <>

      <header className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
             <div className="min-w-0">
               <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">My Groups</h1>
               <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-sm">
                 Manage your shared groups, flatmates, and trips.
               </p>
             </div>
             <CreateGroupDialog />
           </header>
     
           <section
             aria-label="Find groups"
             className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card p-3 shadow-sm sm:flex-row sm:items-center"
           >
             <div className="relative min-w-0 flex-1">
               <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
               <Input
                 type="search"
                 aria-label="Search groups"
                 placeholder="Search groups..."
                 value={query}
                 onChange={(event) => setQuery(event.target.value)}
                 className="h-10 pl-9"
               />
             </div>
             <Select
               items={categoryFilterItems}
               value={categoryFilter}
               onValueChange={(value) => {
                 if (value) setCategoryFilter(value as CategoryFilter)
               }}
             >
               <SelectTrigger aria-label="Filter groups by category" className="h-10 w-full min-w-44 sm:w-auto">
                 <SelectValue />
               </SelectTrigger>
               <SelectContent align="end" className="min-w-44">
                 <SelectGroup>
                   {categoryFilterItems.map((item) => (
                     <SelectItem key={item.value} value={item.value} className="min-h-9">
                       {item.label}
                     </SelectItem>
                   ))}
                 </SelectGroup>
               </SelectContent>
             </Select>
           </section>
     
           {visibleGroups?.length === 0 || !visibleGroups ? (
             <p role="status" className="mt-5 rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
               No groups match your search. Try another name or create a new group.
             </p>
           ) : (
             <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 min-h-0 flex-1 overflow-y-auto ">
               {visibleGroups.map((group , i) => (
                 <li key={i} className='m-2 '>
                   <GroupCard group={group} yourNet={100} key={i} />
                 </li>
               ))}
             </ul>
             
             
           )}
            
    </>
     
  )
}