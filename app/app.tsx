import { Outlet } from "react-router"
import useAuth from "../auth-functions/useauth"

export default function App() {
 const {loading} = useAuth() 
 if(loading) return null 
 return <Outlet/>
}