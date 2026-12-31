"use client";

import { useMemo, useState } from "react";
import {
  Bell,
  Check,
  CircleCheck,
  Clock,
  HandCoins,
  Undo2,
  TriangleAlert,
  X,
  RefreshCw,
} from "lucide-react";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";
import { formatAmount, formatSignedAmount } from "./balance-tab";

import useUser from "../../../tanstack-getters/user";
import useSuggestion from "../../../tanstack-getters/suggestion";
import { useParams } from "react-router";
import useGroups from "../../../tanstack-getters/group";
import type { GroupWithMembers } from "../../../types/group";
import { useAuthUser } from "~/context/auth";
import type { SettlementUser } from "../../../types/suggestion";
import useSettlementHistory from "../../../tanstack-getters/settle-up";
import {
  useConfirmSettlement,
  useRejectSettlement,
  useReportSettlement,
} from "../../../api-functions/resolve-settlement";
export type SettlementStatus = "reported" | "succeeded" | "rejected";
const statusStyles: Record<
  SettlementStatus,
  { label: string; className: string; icon: typeof Check }
> = {
  succeeded: {
    label: "Confirmed",
    className: "border-success/25 bg-success/10 text-success",
    icon: Check,
  },
  reported: {
    label: "Payment Reported",
    className: "border-warning/25 bg-warning/10 text-warning",
    icon: Clock,
  },
  rejected: {
    label: "Rejected",
    className: "border-destructive/20 bg-destructive/10 text-destructive",
    icon: X,
  },
};

const pillClass = "h-auto rounded-full px-2.5 py-1 text-xs font-semibold";
const rowClass =
  "flex flex-col gap-3.5 rounded-xl border border-border/80 bg-card p-4 sm:flex-row sm:items-center sm:justify-between";
const actionButtonClass = "h-9 rounded-xl px-3.5";

function peopleLabel(count: number) {
  return `${count} ${count === 1 ? "person" : "people"}`;
}

export function GroupSettleUp({ group }: { group: GroupWithMembers }) {
  const [historyFilter, setHistoryFilter] = useState("everyone");
  const [remindedIds, setRemindedIds] = useState<string[]>([]);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const { groupId } = useParams();
  const {
    data: suggestions,
    isPending,
    isError,
  } = useSuggestion(groupId as string);
  const {
    data: history,
    isPending: isHistoryPending,
    isError: isHistoryError,
  } = useSettlementHistory(groupId as string);
  const user = useAuthUser();

  const { _id: userId } = user;
  const memberById = useMemo(
    () => new Map(group.members.map((member) => [member._id, member])),
    [groupId],
  );

  const reportMutate = useReportSettlement(groupId as string);
  const confirmMutate = useConfirmSettlement(groupId as string);
  const rejectMutate = useRejectSettlement(groupId as string)
  if (isPending) return <div>loading</div>;
  const openTransfers = suggestions?.sort((a, b) => {
    const aMine = a.from._id === userId || a.to._id === userId ? 0 : 1;
    const bMine = b.from._id === userId || b.to._id === userId ? 0 : 1;
    return aMine - bMine;
  });
  //   let receiveRemaining = 0;
  //   let payRemaining = 0;
  //   const receivePeople = new Set<string>();
  //   const payPeople = new Set<string>();
  //
  //   for (const item of ) {
  //     if (item.settlement.to.id === currentUserId) {
  //       receiveRemaining += item.remaining;
  //       if (item.remaining > 0) receivePeople.add(item.settlement.from.id);
  //     }
  //
  //     if (item.settlement.from.id === currentUserId) {
  //       payRemaining += item.remaining;
  //       if (item.remaining > 0) payPeople.add(item.settlement.to.id);
  //     }
  //   }
  //
  //   const headlineParts: string[] = [];
  //   if (receiveRemaining > 0) {
  //     headlineParts.push(
  //       `you still get ${formatAmount(receiveRemaining)} from ${peopleLabel(receivePeople.size)}`,
  //     );
  //   }
  //   if (payRemaining > 0) {
  //     headlineParts.push(
  //       `you still owe ${formatAmount(payRemaining)} to ${peopleLabel(payPeople.size)}`,
  //     );
  //   }
  //
  //   const headline =
  //     headlineParts.length === 0
  //       ? "Everyone in this group is settled up."
  //       : `${headlineParts.join(" and ").replace(/^./, (char) => char.toUpperCase())}.`;
  //
  //   const openTransfers = [...progress]
  //     .filter((item) => item.remaining > 0)
  //     .sort((a, b) => {
  //       const aMine =
  //         a.settlement.from.id === currentUserId ||
  //         a.settlement.to.id === currentUserId
  //           ? 0
  //           : 1;
  //       const bMine =
  //         b.settlement.from.id === currentUserId ||
  //         b.settlement.to.id === currentUserId
  //           ? 0
  //           : 1;
  //       return aMine - bMine || b.remaining - a.remaining;
  //     });
  //
  // const sortedHistory = [].sort((a, b) =>
  //   b.date.localeCompare(a.date),
  // );
  // const historyFilters = [
  //   { value: "everyone", label: "Everyone" },
  //   { value: "me", label: "Me" },
  //   ...group.members
  //     .filter(
  //       (member) => member.user._id !== user?._id
  //     )
  //     .map((member) => ({ value: member._id, label: member.user.name })),
  // ];
  // const filteredHistory = sortedHistory.filter((record) => {
  //   if (historyFilter === "everyone") return true;
  //   // if (historyFilter === "me")
  //   //   return sugg.fromId === user?._id || record.toId === user?._id;
  //   // return record.fromId === historyFilter || record.toId === historyFilter;
  // });

  // async function updateStatus(recordId: string, status: SettlementStatus) {
  //   setBusyKey(recordId);
  //   try {
  //     await setRecordStatus(recordId, status);
  //   } finally {
  //     setBusyKey(null);
  //   }
  // }
  //
  const label = (user: SettlementUser) => {
    return user._id === userId ? "You" : user.name;
  };
  async function recordPaid(to: string, amount: number) {
    try {
      const data = {
        group: group.group._id,
        from: userId,
        to: to,
        amount,
      };
    } finally {
    }
  }
  console.log(suggestions);
  return (
    <section className=" flex-col space-y-2  flex-1 min-h-0 ">
      <div>
        <h2
          id="settle-up-heading"
          className="text-lg font-semibold tracking-tight sm:text-xl"
        >
          Settle up
        </h2>
        <p className="text-xs  leading-6 text-muted-foreground">
          {group.group.name}{" "}
        </p>
      </div>
      {}
      <section
        aria-labelledby="settle-up-transfers-heading"
        className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-6"
      >
        <h3
          id="settle-up-transfers-heading"
          className="text-base font-semibold tracking-tight"
        >
          Calculated Settlement Suggestions
        </h3>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Greedy debt simplification matches the highest debtor to the highest
          creditor, minus everything already settled.
        </p>
        {openTransfers ? (
          openTransfers.length === 0 ? (
            <p className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-success/25 bg-success/10 px-4 py-6 text-center text-sm font-medium leading-6 text-success">
              <CircleCheck className="size-5 shrink-0" aria-hidden="true" />
              All balances are completely settled! Nobody owes anyone in this
              group.
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-2.5">
              {openTransfers.map(({ to, from, amount, reported, rejected }) => {
                const isIncoming = to._id === userId;
                const isOutgoing = from._id === userId;
                const reminded = [];
                const metaParts: string[] = [];

                if (reported > 0) {
                  metaParts.push(
                    isIncoming
                      ? `${formatAmount(reported)} reported, awaiting your confirmation`
                      : `${formatAmount(reported)} reported, awaiting confirmation`,
                  );
                }
                if (rejected > 0) {
                  metaParts.push(
                    isIncoming
                      ? `${formatAmount(rejected)} rejected, by you`
                      : `${formatAmount(rejected)} rejected, by ${to.name}`,
                  );
                }
                return (
                  <li key={`${from._id}-${to._id}`} className={rowClass}>
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span
                        aria-hidden="true"
                        className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-[11px] font-bold tracking-wide text-primary"
                      >
                        IOU
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm leading-5">
                          <span className="font-semibold">{label(from)}</span>
                          <span className="text-muted-foreground">
                            {isOutgoing ? " owe " : " owes "}
                          </span>
                          <span className="font-semibold">{label(to)}</span>
                        </p>
                        <p className="mt-1 text-base font-semibold tabular-nums text-primary">
                          {formatAmount(amount)}
                        </p>
                        {metaParts.length > 0 && (
                          <p className="mt-1 text-xs leading-5 text-muted-foreground">
                            {metaParts.join(" · ")}
                          </p>
                        )}
                      </div>
                    </div>

                    {(isIncoming || isOutgoing) && (
                      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                        {isIncoming && (
                          <Badge
                            variant="outline"
                            className={cn(
                              pillClass,
                              "border-success/25 bg-success/10 text-success",
                            )}
                          >
                            You will receive this
                          </Badge>
                        )}
                        {isIncoming && (
                          <>
                            <Button
                              type="button"
                              variant="outline"
                              className={actionButtonClass}
                              disabled={false}
                              // onClick={() => recordReceived(settlement.from, remaining)}
                            >
                              <HandCoins data-icon="inline-start" />
                              Record received
                            </Button>
                          </>
                        )}
                        {isOutgoing && (
                          <Button
                            type="button"
                            className={actionButtonClass}
                            disabled={reportMutate.isPending}
                            onClick={() =>
                              reportMutate.mutate({ to: to._id, amount })
                            }
                          >
                            <HandCoins data-icon="inline-start" />
                            Record Payment Made
                          </Button>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )
        ) : (
          <div
            role="alert"
            className="mt-4 flex flex-col items-center gap-3 rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-5 text-center sm:flex-row sm:justify-between sm:text-left"
          >
            <div className="flex items-start gap-3 text-left">
              <TriangleAlert
                className="mt-0.5 size-5 shrink-0 text-destructive"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold leading-6 text-destructive">
                  Unable to show settlement suggestions
                </p>
                <p className="text-sm leading-6 text-muted-foreground">
                  {"Failed to fetch suggestions "} Check your connection and try
                  again.
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              className="h-9 shrink-0 rounded-xl px-3.5"
              // onClick={retrySuggestions}
            >
              <RefreshCw data-icon="inline-start" />
              Try again
            </Button>
          </div>
        )}
      </section>
      <section
        aria-labelledby="settle-up-history-heading"
        className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-6"
      >
        <h3
          id="settle-up-history-heading"
          className="text-base font-semibold tracking-tight"
        >
          Settlement History
        </h3>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Two-party verification records — reported by the payer, then confirmed
          by the person who gets paid.
        </p>
        {history ? (
          history.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-border p-5 text-center text-sm leading-6 text-muted-foreground">
              No payments recorded yet. Payments you record or confirm will
              appear here.
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-2.5">
              {history.map((record) => {
                const from = record.from;
                const to = record.to;
                const status = statusStyles[record.status];
                const StatusIcon = status?.icon;
                const canConfirm =
                  record.status === "reported" && record.to._id === userId;
                const awaitingConfirmation =
                  record.status === "reported" && record.from._id === userId;

                return (
                  <li key={record._id} className={rowClass}>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm leading-5">
                          <span className="font-semibold">
                            {from ? label(from) : "Unknown"}
                          </span>
                          <span className="text-muted-foreground"> paid </span>
                          <span className="font-semibold">
                            {to ? label(to) : "Unknown"}
                          </span>
                        </p>
                        <Badge
                          variant="outline"
                          className={cn(pillClass, status.className)}
                        >
                          <StatusIcon aria-hidden="true" />
                          {status.label}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm font-semibold tabular-nums">
                        {formatAmount(record.amount)}
                      </p>
                      {record.status !== "rejected" && (
                        <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                          Reported on{" "}
                          {new Date(record.reportedAt).toLocaleDateString()}{" "}
                          {" · "}
                          {record.confirmedAt &&
                            `Confirmed on ${new Date(record.confirmedAt).toLocaleDateString()}`}
                        </p>
                      )}
                    </div>

                    {(canConfirm || awaitingConfirmation) && (
                      <div
                        className={cn(
                          "flex items-center gap-2",
                          canConfirm
                            ? "w-full justify-between sm:flex-1"
                            : "flex-wrap sm:justify-end",
                        )}
                      >
                        {canConfirm && (
                          <>
                            <Button
                              type="button"
                              variant="outline"
                              className={cn(
                                actionButtonClass,
                                "flex-1 border-red-800 bg-red-400 text-foreground",
                              )}
                              // disabled={busy}
                              onClick={() => rejectMutate.mutate(record._id)}
                            >
                              <X data-icon="inline-start" />
                              Reject
                            </Button>
                            <Button
                              type="button"
                              className={cn(
                                actionButtonClass,
                                "flex-1 border-green-800 bg-green-400 text-foreground hover:bg-success/90",
                              )}
                              // disabled={busy}
                              onClick={() => confirmMutate.mutate(record._id)}
                            >
                              <CircleCheck data-icon="inline-start" />
                              Confirm Received
                            </Button>
                          </>
                        )}
                        {awaitingConfirmation && (
                          <div className="flex flex-col items-start gap-1 sm:items-end">
                            <p className="flex items-center gap-1.5 text-xs font-medium leading-5 text-warning sm:text-sm">
                              <Clock
                                className="size-4 shrink-0"
                                aria-hidden="true"
                              />
                              Awaiting confirmation from{" "}
                              {to ? label(to) : "them"}
                            </p>
                            <button
                              type="button"
                              // disabled={busy}
                              // onClick={() => updateStatus(record.id, 'rejected')}
                              className="inline-flex items-center gap-1.5 rounded-md text-xs font-medium text-muted-foreground underline-offset-4 outline-none transition-colors hover:text-destructive hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
                            >
                              <Undo2 className="size-3.5" aria-hidden="true" />
                              Cancel report
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )
        ) : (
          <div> No member found</div>
        )}
      </section>
    </section>
  );
}
