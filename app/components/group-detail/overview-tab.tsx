

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Avatar, AvatarFallback } from "~/components/ui/avatar";

type Balance = {
  id: string;
  name: string;
  balanceAmount: number;
};

type Expense = {
  id: string;
  title: string;
  amount: number;
  date: string;
};

interface OverviewTabProps {
  balance: Balance[];
  expenses: Expense[];
  currentUserId?: string;
}

export default function OverviewTab({
  balance,
  expenses,
  currentUserId,
}: OverviewTabProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base">Member balances</CardTitle>
          <CardDescription>
            What each person paid and owes.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <ul className="space-y-3">
            {balance?.map((b) => (
              <li key={b.id} className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback>
                    {b.name?.[0]?.toUpperCase() ?? "?"}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">
                    {b.name}
                    {b.id === currentUserId && (
                      <span className="text-muted-foreground"> (You)</span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Paid {b.balanceAmount}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base">Recent expenses</CardTitle>
          <CardDescription>
            Latest group transactions.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {expenses?.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No expenses recorded yet.
            </p>
          ) : (
            <ul className="divide-y">
              {expenses.slice(0, 5).map((e) => (
                <li key={e.id} className="flex justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-medium">{e.title}</p>
                    <p className="text-xs text-muted-foreground">{e.date}</p>
                  </div>
                  <p className="text-sm font-semibold">{e.amount}</p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}