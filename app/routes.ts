import {
  type RouteConfig,
  index,
  layout,
  route,
} from "@react-router/dev/routes";

export default [
  index("routes/landing.tsx"),
  layout("layouts/auth.tsx", [
    route("/login", "routes/login.tsx"),
    route("/register", "routes/register.tsx"),
  ]),
  layout("layouts/app.tsx", [
    route("dashboard", "routes/dashboard.tsx"),
    route("friends", "routes/friend.tsx"),
    route("groups", "routes/group.tsx"),
    route("groups/:groupId", "routes/group-detail.tsx"),
  ]),
] satisfies RouteConfig;
