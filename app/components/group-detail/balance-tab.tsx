import { Avatar, AvatarFallback } from "../ui/avatar";
import { Badge } from "~/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { cn } from "~/lib/utils";
import useBalance from "../../../tanstack-getters/balance";
import { useParams } from "react-router";
import useUser from "../../../tanstack-getters/user";

export type BalanceTone = "owe" | "owed" | "settled";

export function getBalanceTone(net: number): BalanceTone {
  if (net > 0) return "owed";
  if (net < 0) return "owe";
  return "settled";
}

export const balanceToneClass: Record<BalanceTone, string> = {
  owe: "text-destructive",
  owed: "text-success",
  settled: "text-muted-foreground",
};

export const balancePillClass: Record<BalanceTone, string> = {
  owe: "border-destructive/20 bg-destructive/10 text-destructive",
  owed: "border-green-800 bg-green-400 text-white",
  settled: "border-border bg-muted text-muted-foreground",
};
const headerCellClass =
  "h-11 px-4 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase sm:px-6";
const bodyCellClass = "px-4 py-4 sm:px-6";
const amountFormatter = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
export function PaiseToRupey(amount: number) {
  return amount / 100;
}
export function formatAmount(amount: number) {
  return `₹${amountFormatter.format(PaiseToRupey(amount))}`;
}

export function formatSignedAmount(amount: number) {
  if (amount === 0) return formatAmount(0);
  return `${amount > 0 ? "+" : "-"}${formatAmount(Math.abs(amount))}`;
}
export function GroupBalanceSheet() {
  const { groupId } = useParams();
  const { data: balances, isPending, isError } = useBalance(groupId);
  const { data: user } = useUser();
  const userId = user?._id;
  console.log(balances, "#balance");
  return (
    <Card className="[--card-spacing:0px] overflow-hidden rounded-2xl border-border/80 shadow-sm">
      <CardHeader className="p-4 sm:px-6 sm:py-5">
        <CardTitle className="text-base font-semibold sm:text-lg">
          Group Balance Sheet
        </CardTitle>
        <CardDescription className="text-xs leading-5 sm:text-sm">
          Paid for group = expenses this member paid for everyone. Net balance =
          paid for group minus their share of those expenses.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <Table className="min-w-[560px]">
          <TableCaption className="sr-only">
            Group balance sheet showing expenses paid for the group, share owed,
            and net balance for each member.
          </TableCaption>
          <TableHeader className="bg-muted/40">
            <TableRow className="border-border/70 hover:bg-transparent">
              <TableHead scope="col" className={headerCellClass}>
                Member
              </TableHead>
              <TableHead
                scope="col"
                className={cn(headerCellClass, "text-right")}
              >
                Paid for Group
              </TableHead>
              <TableHead
                scope="col"
                className={cn(headerCellClass, "text-right")}
              >
                Share Owed
              </TableHead>
              <TableHead
                scope="col"
                className={cn(headerCellClass, "text-right")}
              >
                Net Balance
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {balances?.map(
              ({ user: member, totalPaid, totalShare, netBalance }) => {
                const isYou = member._id === userId;
                const tone = getBalanceTone(netBalance);

                return (
                  <TableRow
                    key={member._id}
                    className="border-border/70 hover:bg-muted/30"
                  >
                    <TableCell className={bodyCellClass}>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback>{member.name[0]}</AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium">
                          {member.name}
                          {isYou && (
                            <span className="font-normal text-muted-foreground">
                              {" "}
                              (You)
                            </span>
                          )}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell
                      className={cn(
                        bodyCellClass,
                        "text-right text-sm tabular-nums",
                      )}
                    >
                      {formatAmount(totalPaid)}
                    </TableCell>
                    <TableCell
                      className={cn(
                        bodyCellClass,
                        "text-right text-sm tabular-nums",
                      )}
                    >
                      {formatAmount(totalShare)}
                    </TableCell>
                    <TableCell className={cn(bodyCellClass, "text-right")}>
                      <Badge
                        variant="outline"
                        className={cn(
                          "h-auto rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums",
                          balancePillClass[tone],
                        )}
                      >
                        {formatSignedAmount(netBalance)}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              },
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
