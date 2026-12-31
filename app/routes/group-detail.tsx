"use client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { getCategory } from "../components/groups/group-card";
import { Link, useSearchParams } from "react-router";
import { ArrowLeft, UserGroup } from "lucide-react";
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
import { AddExpenseDialog } from "~/components/expense/add-new-expense-dialog";
import { Separator } from "~/components/ui/separator";
import { GroupBalanceSheet } from "~/components/group-detail/balance-tab";
import { GroupSettleUp } from "~/components/group-detail/settle-up-tab";
import { GroupDetailSkeleton } from "~/components/group-detail/group-detail-skelton";
import useExpenses from "../../tanstack-getters/expense";
import useBalance from "../../tanstack-getters/balance";
import { useAuthUser } from "~/context/auth";
import { ConvertorInWhole } from "../../backend/utils/converInWhole";
import { InviteMemberDialog } from "~/components/group-detail/add-member";

export default function GroupDetailPage({ params }: Route.ComponentProps) {
  const { data: groups, isPending, isError } = useGroups();

  const {data:expenses , isPending:isExpensesPending} = useExpenses(params.groupId as string)
   const netExpenses  = expenses?.reduce((net , e)=>net + e.amount , 0) ?? 0
  const user  = useAuthUser();
  const group = groups?.find((g) => g.group._id === params.groupId);
  const {data:balancesOfMembers , isPending:isBalancePending} = useBalance(params.groupId)
  const netbalanceOfCurrentUser = balancesOfMembers?.find((b)=>b.user._id === user._id)?.netBalance ?? 0
  if (isPending) return (
  <GroupDetailSkeleton/> 
  )
  if (!group ) {
    return (
      <div className=" h-screen flex items-center">

        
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
      </div>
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
    <div className="min-h-0 mb-2 h-dvh min-w-0 flex flex-col">
      <Link
        to="/groups"
        className="inline-flex w-fit items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to my groups
      </Link>
      <div className="flex  flex-col gap-4 min-h-0 flex-1">
        <Card className="mt-4 rounded-2xl border-border/80 shadow-sm">
          <CardContent className="flex flex-col gap-3 p-2 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 shrink-0 ">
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
                {group.members.length} members · Total spent {ConvertorInWhole(netExpenses)}
              </p>
            </div>

            <div className="rounded-xl flex gap-2 items-center border border-border/70 bg-muted/40 p-4 lg:min-w-56">
              <div className="flex flex-col items-center justify-center">
                <p className="text-xs text-muted-foreground">Your balance</p>
                <p className={cn("mt-1 text-lg font-semibold")}>{ConvertorInWhole(netbalanceOfCurrentUser)}</p>
              </div>
              <Separator orientation={"vertical"} />
              <div>
               <InviteMemberDialog/> 
                <AddExpenseDialog />
              </div>
            </div>
          </CardContent>
        </Card>
        <Tabs defaultValue="account" className="w-full min-h-0 flex-1 ">
          <TabsList variant={"line"} className={" w-full"}>
            <TabsTrigger value="overview">Overview </TabsTrigger>
            <TabsTrigger value="expenses" className={""}>
              Expenses
            </TabsTrigger>
            <TabsTrigger value={"members"}>Members</TabsTrigger>
            <TabsTrigger value={"settle up"}>Settle ups</TabsTrigger>
            
            <TabsTrigger value={"balance"}>Balance</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="min-h-0 flex-1 overflow-y-auto">
            <OverviewTab expenses={[]} balance={[]} />
          </TabsContent >
          <TabsContent value="members" className="min-h-0 flex-1 overflow-y-auto">
            <MembersTab members={group.members}/>
         </TabsContent> 
          <TabsContent value="settle up" className="min-h-0 flex-1 overflow-y-auto">
            <GroupSettleUp group={group} />
          </TabsContent>
          
          <TabsContent value="balance" className="min-h-0 flex-1 overflow-y-auto">
            <GroupBalanceSheet />
          </TabsContent>
          
          <TabsContent value="expenses" className="min-h-0 flex-1 overflow-y-auto">
            <ExpensesTab
              memberNameById={memberNameById}
              groupId={group.group._id}
              onEdit={() => console.log("editing")}
              onDelete={() => console.log("deleting")}
            />
          </TabsContent>
          
                  </Tabs>
      </div>
    </div>
  );
}
