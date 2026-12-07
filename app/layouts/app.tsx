// routes/app-layout.tsx
import { Outlet, redirect } from "react-router";
import type { Route } from "./+types/app";
import { DashboardNavigation } from "~/components/ui/navigation";
import useAuth from "../../auth-functions/useauth";
import { readAccessToken, resolvedSession } from "../../auth-functions/tokener";
import { Tooltip } from "~/components/ui/tooltip";
let isUserLoggedIn = false;
let validUntil = 0;
export const resetMiddlewareCached = () => {
  validateUntil = 0;
};
export const clientMiddleware: Route.ClientMiddlewareFunction[] = [
  async (request, next) => {
    console.log("mw run");
    const url = new URL(request.url);
    const from = encodeURIComponent(url.pathname + url.search);
    if (Date.now() >= validUntil) {
      const session = await resolvedSession();
      if (!session) throw redirect(`/login?next=${from}  `);
      validUntil = Date.now() + 60 * 1000;
    }

    await next();
  },
];

export default function AppLayout() {
  return (
    <Tooltip>
      <div className="flex flex-row h-screen w-screen">
        <DashboardNavigation />
        <main className="mx-auto max-w-7xl w-full px-4 pb-24 pt-5 sm:px-7 sm:pt-8  lg:px-9 lg:pb-10 lg:pt-9">
          <Outlet />
        </main>
      </div>
    </Tooltip>
  );
}
