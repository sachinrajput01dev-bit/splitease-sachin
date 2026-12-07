"use client";

import { useEffect, useMemo, useState } from "react";
import { FriendList } from "~/components/friends/friend-list";
import { FriendSearch } from "~/components/friends/friend-search";
import useFriend from "../../usefriend";
import { Button } from "~/components/ui/button";
import createFakeUser from "../../dbforfrontend/createFakefriends";

export default function FriendsPage() {
  const { getFriendList } = useFriend();
  
  useEffect(() => {
    getFriendList();
  }, []);
  
  return (
    <>
      <header className="mb-6 min-w-0 sm:mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                    Friends
                  </h1>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-sm">
                    Add people once, then split expenses with them anytime.
                  </p>
                   
        </div>
        <Button onClick={createFakeUser}>{"Create Fake User" }</Button>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
       
        <FriendSearch />
        <FriendList />
      </div>
    </>
  );
}
