"use client";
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
import useGroup from "../../usegroup";
import type { Route } from "./+types/group-detail";
import { useEffect, useState } from "react";
import { getExpenses } from "../../dbforfrontend/expense";
import useExpense from "../../useExpense";
import { Avatar, AvatarFallback } from "~/components/ui/avatar";
import useAuth from "../../auth-functions/useauth";

export default function GroupDetailPage({ params }: Route.ComponentProps) {
  const { groups, getGroup } = useGroup();
  const {expense , getExpense , balance , getBalancedUsers} = useExpense()
  const {user } = useAuth()
  useEffect(() => {
    getGroup();
  }, []);

  const group = groups.find((g) => g.group.id === params.groupId);
  useEffect(() => {
    if(!group) return 
    getBalancedUsers(group.group.id)
    getExpense(group.group.id)
    
  }, [groups]);
  console.log("balance" , balance)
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
  const category = getCategory(group.group.groupCategoary);
  const CategoryIcon = category.icon;
  const balances = 0;
  const settlements = 0;
  const yourBalance = 0;
  const totalSpent = 0;
  const memberNameById = new Map(
    group.members.map((member) => [member.id, member.name]),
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

      <Card className="mt-4 rounded-2xl border-border/80 shadow-sm">
        <CardContent className="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <Badge variant="secondary" className="gap-1.5">
              <CategoryIcon />
              {category.label}
            </Badge>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              {group.group.groupName}
            </h1>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              {group.group.groupDescription}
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

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <div className="flex flex-col gap-4">
          <Card className="rounded-2xl border-border/80 shadow-sm">
            <CardHeader className="p-4 pb-3 sm:p-5 sm:pb-4">
              <CardTitle className="text-base">Settle up plan</CardTitle>
              <CardDescription className="text-xs">
                {0 === 0
                  ? "Everyone is settled up."
                  : "Everthing is not settled up"}
              </CardDescription>
            </CardHeader>
            {0 > 0 && (
              <CardContent className="px-4 pb-4 pt-0 sm:px-5 sm:pb-5">
                <ul className="flex flex-col gap-2.5">
                  {/*{settlements.map((settlement) => (
                    <li
                      key={`${settlement.from.id}-${settlement.to.id}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border/70 p-3"
                    >
                      <p className="min-w-0 text-sm">
                        <span className="font-medium">{settlement.from.name}</span>
                        <span className="text-muted-foreground"> pays </span>
                        <span className="font-medium">{settlement.to.name}</span>
                      </p>
                      <span className="shrink-0 text-sm font-semibold">{formatRupees(settlement.amount)}</span>
                    </li>
                  ))}*/}
                </ul>
              </CardContent>
            )}
          </Card>

          <Card className="rounded-2xl border-border/80 shadow-sm">
            <CardHeader className="p-4 pb-3 sm:p-5 sm:pb-4">
              <CardTitle className="text-base">Member balances</CardTitle>
              <CardDescription className="text-xs">
                What each person paid and owes in this group
              </CardDescription>
            </CardHeader>
            <CardContent className="px-4 pb-4 pt-0 sm:px-5 sm:pb-5">
              <ul className="flex flex-col gap-2.5">
                {balance.map((b) => {
                  return (
                    <li key={b.id} className="flex items-center gap-3 rounded-xl border border-border/70 p-3">
                      <Avatar>
                        <AvatarFallback>
                          {b.name[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        
                        <p className="truncate text-sm font-medium">
                          {b.name}
                          { b.id === user?.id && <span className="text-muted-foreground"> (You)</span>}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          Paid {b.balanceAmount} · Share {1}
                        </p>
                      </div>
                      <p className={cn('shrink-0 text-xs font-semibold sm:text-sm' )}>
                      </p>
                    </li>
                  )
                })}
              </ul>
            </CardContent>
          </Card>
        </div>

        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 p-4 pb-3 sm:p-5 sm:pb-4">
            <div>
              <CardTitle className="text-base">Expenses</CardTitle>
              <CardDescription className="mt-1 text-xs">
                {expense.length} recorded
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-4 pt-0 sm:px-5 sm:pb-5">
            {expense.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs leading-5 text-muted-foreground sm:text-sm">
                No expenses yet. Added expenses will appear here.
              </p>
            ) : (
              <ul className="divide-y divide-border/70">
                {expense.map((e) => (
                  <li
                    key={e?.id}
                    className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{e?.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {e.date} · Paid by{" "}
                        {memberNameById.get(e.paidById) ?? "Unknown"}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold">{e.amount}</p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
