import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleHelp,
  CreditCard,
  House,
  Plane,
  Receipt,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import type { Route } from "./+types/landing";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card  , CardContent , CardDescription , CardFooter} from "~/components/ui/card";
import { Separator } from "~/components/ui/separator";
import { Avatar, AvatarFallback } from "~/components/ui/avatar";
import { Link, NavLink } from "react-router";
import useUser from "../../tanstack-getters/user";
import { SplitLoader } from "~/components/loading/loading";
import type { User } from "../../types/user";
function BrandMark() {
  return (
    <a
      href="#home"
      className="flex items-center gap-2.5 font-semibold tracking-tight text-foreground"
      aria-label="SplitEasy home"
    >
      <span className="brand-mark">
        <ArrowRight className="size-4" />
        <ArrowDownLeft className="size-4" />
      </span>
      <span className="text-lg">
        Split<span className="text-primary">Easy</span>
      </span>
    </a>
  );
}

function Header({data}:{data:User | undefined | null}) {
  
  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-5 sm:px-8">
        <BrandMark />
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-8 text-sm text-muted-foreground md:flex"
        >
          <a className="transition hover:text-foreground" href="#how-it-works">
            How it works
          </a>
          <a className="transition hover:text-foreground" href="#features">
            Features
          </a>
          <a className="transition hover:text-foreground" href="#use-cases">
            Use cases
          </a>
          <a className="transition hover:text-foreground" href="#faq">
            FAQ
          </a>
        </nav>
        {
          
        }
        <div className="flex items-center gap-2">
          {
            data ? (
              <Avatar>
                <AvatarFallback>{data?.name?.[0]}</AvatarFallback>
              </Avatar> 
            ) : (
               <Link to={"/login"} >
                 <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
                                           Sign in
                                         </Button>
                                
               </Link>
                       
           ) 
         } 
            <Link to={`${data ? "/dashboard" : "/login"}`}>
              
              <Button  size="sm" className="rounded-full px-5 shadow-sm">
              Get started
              
              </Button>
                      </Link>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section
      id="home"
      className="hero-wash overflow-hidden px-5 pb-12 pt-14 sm:px-8 sm:pb-16 sm:pt-20 lg:pt-24"
    >
      <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
        <Badge
          variant="outline"
          className="gap-2 rounded-full border-primary/20 bg-primary/5 px-3.5 py-1.5 text-primary"
        >
          <Sparkles className="size-3.5" />A little less awkward. A lot more
          together.
        </Badge>
        <h1 className="mt-7 max-w-4xl text-balance text-[clamp(2.7rem,8vw,5.8rem)] font-semibold leading-[1.03] tracking-[-.065em] text-foreground">
          Shared expenses,
          <br className="hidden sm:block" /> without the{" "}
          <span className="gradient-text">spreadsheet.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:mt-6 sm:text-lg sm:leading-8">
          Split bills with flatmates, travel buddies, and friends. Keep every
          shared cost clear, and settle up with fewer payments.
        </p>
        <div className="mt-7 flex w-full flex-col justify-center gap-3 sm:mt-8 sm:w-auto sm:flex-row">
          <Button
            size="lg"
            className="h-12 rounded-xl px-6 text-base shadow-md shadow-primary/20"
          >
            Start splitting free
            <ArrowRight data-icon="inline-end" />
          </Button>
          <a
            href="#demo"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 text-base font-medium text-foreground transition-colors hover:bg-muted"
          >
            Explore the Goa trip
            <ArrowUpRight className="size-4" />
          </a>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground sm:mt-6">
          <span className="inline-flex items-center gap-1.5">
            <Check className="size-3.5 text-emerald-600" />
            No card needed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Check className="size-3.5 text-emerald-600" />
            Precise to the paise
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Check className="size-3.5 text-emerald-600" />
            Everyone stays in sync
          </span>
        </div>
        <DemoCard />
      </div>
    </section>
  );
}

function DemoCard() {
  return (
    <Card
      id="demo"
      className="demo-card mt-10 w-full max-w-4xl rounded-[1.5rem] border-white/80 bg-card p-1.5 text-left shadow-xl shadow-slate-900/[0.07] sm:mt-14 sm:rounded-[1.8rem] sm:p-2.5"
    >
      <CardContent className="rounded-[1.15rem] border border-border/70 bg-card p-4 sm:rounded-[1.35rem] sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold tracking-tight sm:text-xl">
                Goa weekend trip
              </h2>
              <Badge className="rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
                Active
              </Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              4 members <span className="px-1">·</span> Total group spend:
              ₹7,600
            </p>
          </div>
          <div className="shrink-0 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-right text-emerald-800">
            <p className="text-[10px] sm:text-xs">Your share</p>
            <p className="text-sm font-semibold sm:text-base">₹2,100</p>
          </div>
        </div>
        <Separator className="my-5 sm:my-6" />
        <div className="flex items-center gap-3 rounded-xl border border-primary/15 bg-primary/[0.045] p-3 sm:p-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Zap className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-foreground sm:text-sm">
              A simpler way to settle
            </p>
            <p className="mt-1 text-[11px] leading-4 text-muted-foreground sm:text-xs">
              <span className="font-medium text-foreground">
                Aryan pays Yash ₹1,100
              </span>{" "}
              and everyone is even.
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="hidden shrink-0 rounded-lg sm:inline-flex"
          >
            See how
          </Button>
        </div>
        <div className="mt-5 flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[.12em] text-muted-foreground">
            Recent expenses
          </p>
          <span className="text-xs text-primary">
            View all <ArrowRight className="ml-1 inline size-3" />
          </span>
        </div>
        <div className="mt-3 space-y-2">
          <ExpenseRow
            icon={<House className="size-4" />}
            title="Beach resort accommodation"
            detail="Paid by Aryan · Split between 4"
            amount="₹4,800"
            tone="blue"
          />
          <ExpenseRow
            icon={<Wallet className="size-4" />}
            title="Dinner by the water"
            detail="Paid by Yash · Split between 4"
            amount="₹1,600"
            tone="amber"
          />
          <ExpenseRow
            icon={<Receipt className="size-4" />}
            title="Scooter rentals"
            detail="Paid by Meera · Split between 4"
            amount="₹1,200"
            tone="green"
          />
        </div>
        <div
          className="mt-4 flex -space-x-2"
          aria-label="Group members: Aryan, Yash, Meera, and you"
        >
          <span className="avatar-chip bg-violet-100 text-violet-700">A</span>
          <span className="avatar-chip bg-sky-100 text-sky-700">Y</span>
          <span className="avatar-chip bg-amber-100 text-amber-700">M</span>
          <span className="avatar-chip bg-emerald-100 text-emerald-700">
            +1
          </span>
          <span className="ml-3 self-center pl-1 text-xs text-muted-foreground">
            Everyone can see the same numbers
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function ExpenseRow({
  icon,
  title,
  detail,
  amount,
  tone,
}: {
  icon: React.ReactNode;
  title: string;
  detail: string;
  amount: string;
  tone: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-muted/55 px-3 py-2.5">
      <span className={`expense-icon ${tone}`}>{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-foreground sm:text-sm">
          {title}
        </p>
        <p className="mt-0.5 truncate text-[10px] text-muted-foreground sm:text-xs">
          {detail}
        </p>
      </div>
      <p className="shrink-0 text-xs font-semibold sm:text-sm">{amount}</p>
    </div>
  );
}

const steps = [
  {
    number: "01",
    title: "Make a group",
    text: "Bring your flatmates, travel crew, or dinner table into one shared space.",
    icon: Users,
  },
  {
    number: "02",
    title: "Add what you spend",
    text: "Log a bill and choose an equal, exact, or custom split. No calculator needed.",
    icon: CreditCard,
  },
  {
    number: "03",
    title: "Settle with fewer steps",
    text: "See a clear balance and the simplest way for everyone to square up.",
    icon: Scale,
  },
];
function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mx-auto mb-9 max-w-2xl text-center sm:mb-12">
      <p className="text-xs font-semibold uppercase tracking-[.16em] text-primary">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-balance text-3xl font-semibold tracking-[-.045em] sm:text-4xl">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-pretty text-sm leading-6 text-muted-foreground sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}
function HowItWorks() {
  return (
    <section id="how-it-works" className="px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Easy as one, two, three"
          title="Good times in. Money math out."
          description="Add what you spent and let SplitEasy take care of the awkward arithmetic."
        />
        <div className="grid gap-4 md:grid-cols-3">
          {steps.map(({ number, title, text, icon: Icon }) => (
            <Card
              key={number}
              className="rounded-2xl border-border/70 bg-card shadow-sm"
            >
              <CardContent className="p-6 sm:p-7">
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-semibold tracking-tight text-primary/25">
                    {number}
                  </span>
                  <span className="grid size-10 place-items-center rounded-xl bg-primary/8 text-primary">
                    <Icon className="size-5" />
                  </span>
                </div>
                <h3 className="mt-6 font-semibold tracking-tight">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {text}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
const features = [
  {
    icon: Zap,
    title: "Live group balances",
    text: "Everyone sees an up-to-date picture of who paid, who owes, and what is settled.",
    tone: "violet",
  },
  {
    icon: Scale,
    title: "Fewer paybacks",
    text: "Smart settlement suggestions simplify a tangle of IOUs into fewer transfers.",
    tone: "green",
  },
  {
    icon: Receipt,
    title: "Splits that fit",
    text: "Divide evenly, set exact amounts, or tailor each person’s share.",
    tone: "amber",
  },
  {
    icon: ShieldCheck,
    title: "Clear confirmations",
    text: "Keep payment updates visible to both sides, so nobody has to guess.",
    tone: "blue",
  },
  {
    icon: Users,
    title: "All your groups",
    text: "Keep house bills, the big trip, and Friday dinner neatly separated.",
    tone: "pink",
  },
  {
    icon: CircleHelp,
    title: "No mystery math",
    text: "Every balance comes from the expenses your group actually recorded.",
    tone: "violet",
  },
];
function Features() {
  return (
    <section id="features" className="section-tint px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Thoughtful by design"
          title="The little details that make sharing easy"
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, text, tone }) => (
            <Card
              key={title}
              className="rounded-2xl border-border/70 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <CardContent className="p-5 sm:p-6">
                <span className={`feature-icon ${tone}`}>
                  <Icon className="size-4" />
                </span>
                <h3 className="mt-4 text-sm font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm leading-5 text-muted-foreground">
                  {text}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
const useCases = [
  {
    icon: House,
    title: "Home & roommates",
    detail: "Rent, groceries, and the Wi-Fi bill.",
  },
  {
    icon: Plane,
    title: "Trips & getaways",
    detail: "Stays, cabs, meals, and memories.",
  },
  {
    icon: Sparkles,
    title: "Friends & occasions",
    detail: "Birthdays, dinners, and group gifts.",
  },
  {
    icon: Users,
    title: "Clubs & teams",
    detail: "Shared supplies, events, and plans.",
  },
];
function UseCases() {
  return (
    <section id="use-cases" className="px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="For your kind of together"
          title="One group, many shared moments"
        />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {useCases.map(({ icon: Icon, title, detail }) => (
            <Card
              key={title}
              className="rounded-2xl border-border/70 shadow-sm"
            >
              <CardContent className="flex h-full flex-col items-start p-4 sm:p-6">
                <span className="grid size-10 place-items-center rounded-xl bg-primary/8 text-primary">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-4 text-sm font-semibold sm:text-base">
                  {title}
                </h3>
                <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-sm">
                  {detail}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
const faqs = [
  {
    question: "How does SplitEasy work out who owes what?",
    answer:
      "SplitEasy tracks each expense and each person’s share, then shows the group’s resulting balances and a straightforward way to settle.",
  },
  {
    question: "Can we split a bill unevenly?",
    answer:
      "Yes. Choose an equal split, enter exact shares, or set custom proportions to match what everyone actually had.",
  },
  {
    question: "Do I need to pay to start a group?",
    answer:
      "No. You can start organizing a group without entering payment details.",
  },
  {
    question: "Can I use SplitEasy on my phone?",
    answer:
      "Yes. The experience is designed to work comfortably on phones, tablets, and desktops.",
  },
];
function FAQ() {
  return (
    <section id="faq" className="section-tint px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-3xl">
        <SectionHeading eyebrow="A few good questions" title="Good to know" />
        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <details
              key={faq.question}
              open={index === 0}
              className="group rounded-2xl border border-border/70 bg-card px-5 py-4"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium marker:hidden">
                {faq.question}
                <span className="text-primary transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="max-w-2xl pt-3 text-sm leading-6 text-muted-foreground">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
function Footer() {
  return (
    <footer className="bg-slate-950 px-5 py-9 text-slate-300 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <BrandMark />
          <p className="mt-2 text-xs text-slate-400">
            Every expense. Every friend. Sorted.
          </p>
        </div>
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-400"
        >
          <a className="hover:text-white" href="#how-it-works">
            How it works
          </a>
          <a className="hover:text-white" href="#features">
            Features
          </a>
          <a className="hover:text-white" href="#faq">
            FAQ
          </a>
          <a className="hover:text-white" href="#home">
            Back to top ↑
          </a>
        </nav>
      </div>
      <div className="mx-auto mt-7 max-w-6xl border-t border-white/10 pt-4 text-[11px] text-slate-500">
        © 2026 SplitEasy <span className="px-1">·</span> Made for sharing the
        good stuff.
      </div>
    </footer>
  );
}

export default function LandingPage() {
  
  const {data:user , isPending , isError} = useUser()
  if(isPending) return <SplitLoader/>
  return (  
    <>
      <Header data={user} />
      <main>
        <Hero />
        <HowItWorks />
        <Features />
        <UseCases />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
