import { Badge } from '~/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import type { safeUser } from '../../../dbforfrontend/user'
import { Avatar, AvatarFallback } from '../ui/avatar'
import { useEffect, useState } from 'react'
import { showFriends } from '../../../dbforfrontend/friends'
import useAuth from '../../../auth-functions/useauth'
import useFriend from '../../../usefriend'
export function FriendList() {
 const {friends , loading}  = useFriend()
  return (
    <Card className="rounded-2xl border-border/80 shadow-sm">
      <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 p-4 pb-3 sm:p-5 sm:pb-4">
        <div>
          <CardTitle className="text-base">Your friends</CardTitle>
          <CardDescription className="mt-1 text-xs">People you can split expenses with</CardDescription>
        </div>
        <Badge variant="secondary">{friends && friends.length}</Badge>
      </CardHeader>
      {
        loading ? <CardContent>
             
        </CardContent> : (
            
          <CardContent className="px-4 pb-4 pt-0 sm:px-5 sm:pb-5">
            
            {friends.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs leading-5 text-muted-foreground sm:text-sm">
                No friends yet. Search for someone and add them to get started.
              </p>
            ) : (
              <ul className="flex flex-col gap-2.5">
                {friends.map((friend) => (
                  <li key={friend.id} className="flex items-center gap-3 rounded-xl border border-border/70 p-3">
                    <Avatar>
                      <AvatarFallback>
                        {friend.name[0]}
                   </AvatarFallback> 
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{friend.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{friend.email}</p>
                    </div>
                    <p className="shrink-0 text-[11px] text-muted-foreground">
                      {/*{friend.sharedGroups > 0
                        ? `${friend.sharedGroups} shared ${friend.sharedGroups === 1 ? 'group' : 'groups'}`
                        
                        
                        : 'No shared groups'}*/}
                      No shared groups
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        )
      }
    </Card>
  )
}