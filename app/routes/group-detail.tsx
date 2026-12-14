"use client";
import { Tabs , TabsContent , TabsList , TabsTrigger } from "~/components/ui/tabs";
import { getCategory } from "../components/groups/group-card";
import { Link, useSearchParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { cn } from "~/lib/utils";
import { balanceToneClass } from "../components/groups/group-card";
import type { Route } from "./+types/group-detail";
import { useEffect, useState } from "react";
import { Avatar, AvatarFallback } from "~/components/ui/avatar";
import useGroups from "../../tanstack-getters/group";
import useUser from "../../tanstack-getters/user";
import OverviewTab from "~/components/group-detail/overview-tab";
import MembersTab from "~/components/group-detail/members-tab";
import ExpensesTab from "~/components/group-detail/expense-tab";

export default function GroupDetailPage({ params }: Route.ComponentProps) {
  const {data:groups , isPending , isError} = useGroups()
  
  const {data:user } = useUser()
  const group = groups?.find((g) => g.group._id === params.groupId);
 
  if (!group) {
    return (
      <Card className="mx-auto max-w-md rounded-2xl border-border/80 text-center shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Group not found</CardTitle>
          <CardDescription>
            This group may have been removed or the link is incorrect.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            render={<Link to="/groups" />}
            nativeButton={false}
            className="h-10 rounded-xl px-4"
          >
            Back to my groups
          </Button>
        </CardContent>
      </Card>
    );
  }
  const category = getCategory(group.group.category);
  const CategoryIcon = category.icon;
  const balances = 0;
  const settlements = 0;
  const yourBalance = 0;
  const totalSpent = 0;
  const memberNameById = new Map(
    group.members.map((member) => [member?.user?._id, member?.user?.name]),
  );

  return (
    <>
      <Link
        to="/groups"
        className="inline-flex w-fit items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to my groups
      </Link>
      <div className="flex flex-col gap-4">
        
        <Card className="mt-4 rounded-2xl border-border/80 shadow-sm">
             <CardContent className="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
               <div className="min-w-0">
                 <Badge variant="secondary" className="gap-1.5">
                   <CategoryIcon />
                   {category.label}
                 </Badge>
                 <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                   {group.group.name}
                 </h1>
                 <p className="mt-1 text-sm leading-6 text-muted-foreground">
                   {group.group.description}
                 </p>
                 <p className="mt-3 text-xs text-muted-foreground">
                   {group.members.length} members · Total spent {100}
                 </p>
               </div>
     
               <div className="rounded-xl border border-border/70 bg-muted/40 p-4 lg:min-w-56">
                 <p className="text-xs text-muted-foreground">Your balance</p>
                 <p className={cn("mt-1 text-lg font-semibold")}>{100}</p>
               </div>
             </CardContent>
           </Card>
           <Tabs defaultValue="account" className="w-full">
             <TabsList variant={"line"} className={"border rounded-lg"}>
               <TabsTrigger value="overview">Overview </TabsTrigger>
               <TabsTrigger value="expenses">Expenses</TabsTrigger>
               <TabsTrigger value={"members"}>Members</TabsTrigger>
             </TabsList>
             <TabsContent value="overview"><OverviewTab expenses={[]} balance={[]} /></TabsContent>
             
             <TabsContent value="expenses"><ExpensesTab memberNameById={memberNameById} groupId={group.group._id} onEdit={()=>console.log("edditing")} onDelete={()=>console.log("deleting")}/></TabsContent>
             <TabsContent value="members"><MembersTab members={group.members}/></TabsContent>
           </Tabs>
</div>
       </>
  );
}
