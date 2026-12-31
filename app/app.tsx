import { useRef, useState } from "react";
import { Navigate, Outlet, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../axios/ax";
import { SplitLoader } from "./components/loading/loading";
import useUser from "../tanstack-getters/user";
export default function App() {
 
 return <Outlet />;
}
