"use client";

import { useState } from "react";
import {
  Mail,
  LogOut,
  Activity,
  ArrowDownLeft,
  ArrowRight,
  LayoutDashboard,
  Menu,
  Plus,
  Settings2,
  Users,
  UserPlus,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { cn } from "cn";
import { href, NavLink, useNavigate } from "react-router";
import { AddExpenseDialog } from "../expense/add-new-expense-dialog";
import useUser from "../../../tanstack-getters/user";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../../../axios/ax";
import { toast } from "./toast";
const navigationItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "My groups", href: "/groups", icon: Users },
  { label: "Friends", href: "/friends", icon: UserPlus },
  { label: "Activity", href: "/activity", icon: Activity },
];
function DashboardLogo() {
  return (
    <a
      href="#overview"
      className="inline-flex items-center gap-2.5 font-semibold tracking-tight text-foreground"
      aria-label="SplitEasy home"
    >
      <span className="brand-mark">
        <ArrowRight className="size-4" />
        <ArrowDownLeft className="size-4" />
      </span>
      <span>
        Split<span className="text-primary">Easy</span>
      </span>
    </a>
  );
}

function UserAvatar({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-primary/10 font-semibold text-primary",
        className,
      )}
    >
      {"S"}
    </span>
  );
}
function AccountDialog() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { data, isPending, isError } = useUser();
  if (isPending || isError) {
    console.log("empty");
  }
  const qc = useQueryClient();
  async function handleLogOut() {
    qc.removeQueries({ queryKey: ["current-user"] });
    const res = await api.post("/log-out");
    if (!res.status) return;
    toast.add({
      type: "success",
      description: "you have been logout successfully ",
    });
    navigate("/");
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <button
            type="button"
            className="flex w-full min-w-0 items-center gap-3 rounded-xl border border-border/70 p-3 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        }
      >
        <UserAvatar className="size-9 text-xs" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">
            {data?.name}
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {data?.email}
          </span>
        </span>
        <Settings2
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground"
        />
      </DialogTrigger>
      <DialogContent className="gap-5 rounded-2xl p-5">
        <DialogHeader className="pr-8">
          <DialogTitle>Your account</DialogTitle>
          <DialogDescription>You are signed in to SplitEasy.</DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-muted/40 p-4">
          <UserAvatar className="size-12 text-sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{data?.name}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Mail aria-hidden="true" className="size-3.5 shrink-0" />
              <span className="truncate">{data?.email}</span>
            </p>
          </div>
        </div>
        <Button
          onClick={()=>handleLogOut()}
          nativeButton={false}
          variant="outline"
          className="h-10 w-full gap-2 rounded-xl"
        >
          <LogOut data-icon="inline-start" />
          Log out
        </Button>
      </DialogContent>
    </Dialog>
  );
}
function NavigationLinks() {
  return (
    <nav aria-label="Main navigation" className="flex flex-col gap-1">
      {navigationItems.map(({ label, href, icon: Icon }) => (
        <NavLink
          key={label}
          to={href}
          className={({ isActive }) =>
            ` flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${isActive && "bg-primary text-primary-foreground"} hover:bg-secondary hover:text-secondary-foreground`
          }
        >
          <Icon className="size-4" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

function MobileMenuLinks({ onNavigate }: { onNavigate: () => void }) {
  return (
    <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
      {navigationItems.map(({ label, href, icon: Icon, active }) => (
        <a
          key={label}
          href={href}
          onClick={onNavigate}
          aria-current={active ? "page" : undefined}
          className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${active ? "bg-primary/8 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
        >
          <Icon className="size-4" />
          <span>{label}</span>
        </a>
      ))}
    </nav>
  );
}

function AccountProfile() {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border/70 p-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
        {user?.name}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">Yash Sharma</p>
        <p className="truncate text-xs text-muted-foreground">
          Personal account
        </p>
      </div>
      <button
        type="button"
        aria-label="Account settings"
        className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
      >
        <Settings2 className="size-4" />
      </button>
    </div>
  );
}

function MobileMenu() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-[calc(env(safe-area-inset-bottom)+1rem)] left-1/2 z-40 -translate-x-1/2 lg:hidden">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger
          render={
            <Button
              variant="outline"
              size="lg"
              className="h-12 rounded-full border-border/80 bg-card/95 px-5 shadow-lg backdrop-blur-md"
            />
          }
        >
          <Menu data-icon="inline-start" />
          Menu
        </DialogTrigger>
        <DialogContent className="top-auto bottom-[calc(env(safe-area-inset-bottom)+5rem)] left-1/2 max-h-[min(70svh,520px)] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 translate-y-0 overflow-y-auto rounded-2xl p-5">
          <DialogHeader className="pr-8">
            <DialogTitle>Menu</DialogTitle>
            <DialogDescription>
              Go to a dashboard section or manage your account.
            </DialogDescription>
          </DialogHeader>
          <Button
            type="button"
            onClick={() => setOpen(false)}
            className="h-10 w-full justify-start gap-2 rounded-xl"
          >
            <Plus data-icon="inline-start" />
            Add expense
          </Button>
          <MobileMenuLinks onNavigate={() => setOpen(false)} />
          <AccountDialog />
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function DashboardNavigation() {
  return (
    <>
      <aside className=" sticky top-0 h-svh hidden w-[248px] flex-col border-r border-border/80 bg-card px-4 py-5 lg:flex">
        <div className="px-2">
          <DashboardLogo />
        </div>
        <div className="mt-9 rounded-2xl border border-primary/10 bg-primary/[0.04] p-4">
          <p className="text-sm font-semibold">Your money, together</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Know what is paid, pending, and still owed.
          </p>
          
        </div>
        <AddExpenseDialog />
        <div className="mt-4">
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[.14em] text-muted-foreground">
            Workspace
          </p>
          <NavigationLinks />
        </div>
        <div className="mt-auto">
          <AccountDialog />
        </div>
      </aside>
      <MobileMenu />
    </>
  );
}
