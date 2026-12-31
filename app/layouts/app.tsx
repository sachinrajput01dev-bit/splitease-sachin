// routes/app-layout.tsx
import { Navigate, Outlet, redirect } from "react-router";
import type { Route } from "./+types/app";

import { createContext, useContext } from "react";
import { DashboardNavigation } from "~/components/ui/navigation";
import { Tooltip } from "~/components/ui/tooltip";
import useUser, { userQueryOptions } from "../../tanstack-getters/user";
import { queryClient   } from "../../query-client";
import { SplitLoader } from "~/components/loading/loading";
import type { User } from "../../types/user";
import { AuthContext } from "~/context/auth";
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
// auth.tsx


export default function ProtectedRoute() {
  const { data: user, isPending, isError } = useUser();

  
  if(isPending) return <SplitLoader/>
  if (!user) {
    if (isError) return <p>Something went wrong</p>;
    return <Navigate to="/login" replace />;
  }
 console.log("user in the provider" , user)
  return (
    <AuthContext.Provider value={user}>
      <Tooltip>
        <div className="flex flex-row h-screen w-screen">
          <DashboardNavigation />
          <main className="mx-auto min-h-0 overflow-y-hidden min-w-0 max-w-7xl flex flex-col w-full px-4 pb-24 pt-5 sm:px-7 sm:pt-8  lg:px-9 lg:pb-10 lg:pt-9">
            <Outlet />
          </main>
        </div>
      </Tooltip>
   
    </AuthContext.Provider>
  );
}
