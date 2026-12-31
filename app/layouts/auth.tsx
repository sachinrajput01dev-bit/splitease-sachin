import type { ReactNode } from "react";
import { Navigate, Outlet } from "react-router";
import useUser from "../../tanstack-getters/user";
import { SplitLoader } from "~/components/loading/loading";

type AuthLayoutProps = {
  children: ReactNode;
  label: string;
};
export function BrandLogo() {
  return (
    <div className="w-8 h-8 bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 rounded-xl flex items-center justify-center text-white shadow-md shadow-indigo-500/20 ring-1 ring-white/20">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="lucide lucide-arrow-left-right w-4 h-4 stroke-[2.5]"
        aria-hidden="true"
      >
        <path d="M8 3 4 7l4 4"></path>
        <path d="M4 7h16"></path>
        <path d="m16 21 4-4-4-4"></path>
        <path d="M20 17H4"></path>
      </svg>
    </div>
  );
}
export default function AuthLayout() {
  const {data:user , isPending , isError} = useUser()
  if(isPending) return <SplitLoader/>
  if(user ) return <Navigate to="/" replace />
  console.log(user , "this is the user in auth layout")
  return (
  
    <main className="login-page flex min-h-svh flex-col bg-background px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center gap-7">
        <header className="flex justify-center">
          <BrandLogo />
        </header>
        <section className="flex  flex-col items-center gap-6">
          <Outlet />
          <p className="max-w-sm text-center text-xs leading-5 text-muted-foreground">
            By continuing, you agree to SplitEasy&apos;s{" "}
            <a
              href="#terms"
              className="underline underline-offset-4 hover:text-foreground"
            >
              Terms of Service
            </a>{" "}
            and{" "}
            <a
              href="#privacy"
              className="underline underline-offset-4 hover:text-foreground"
            >
              Privacy Policy
            </a>
            .
          </p>
        </section>
      </div>
      <footer className="mt-8 text-center text-xs text-muted-foreground">
        © 2026 SplitEasy. Every expense. Every friend. Sorted.
      </footer>
    </main>
  );
}
