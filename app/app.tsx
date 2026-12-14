
import { useRef } from "react";
import { Outlet } from "react-router";
import useUser from "../tanstack-getters/user";

export default function App() {
  const { isPending } = useUser();
  const loadedOnce = useRef(false);

  if (!isPending) loadedOnce.current = true;
  if (!loadedOnce.current) return null;

  return <Outlet />;
}