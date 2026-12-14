// routes/app-layout.tsx
import { Outlet, redirect } from "react-router";
import type { Route } from "./+types/app";
import { DashboardNavigation } from "~/components/ui/navigation";
import { Tooltip } from "~/components/ui/tooltip";
import { userQueryOptions } from "../../tanstack-getters/user";
import { queryClient   } from "../../query-client";
export const clientMiddleware: Route.ClientMiddlewareFunction[] = [
  async ({ request }, next) => {
    try {
         const data = await queryClient.fetchQuery(userQueryOptions);
         if (!data) throw new Error("no user");
       } catch {
         const url = new URL(request.url);
         const from = encodeURIComponent(url.pathname + url.search);
         throw redirect(`/login?next=${from}`);
       }
       return next();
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
