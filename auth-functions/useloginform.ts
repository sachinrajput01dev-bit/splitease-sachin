import { useLocation, useNavigate, useSearchParams } from "react-router";
import { helperForLoggedUser } from "../dbforfrontend/user";
import useAuth from "./useauth";
import {useState, type FormEvent} from "react"
type Errors = {
  email?: string;
  password?: string;
  form?: string;
};
export default function useLoginForm(){
  const {sync} = useAuth()
  const location = useLocation()
  const [errors , setErrors] = useState<Errors>({})
  const [busy , setBusy] = useState(false)
  const [params] = useSearchParams()
  const navigate = useNavigate()
  async function submit(e:FormEvent<HTMLFormElement>) {
    console.log("i am running")
    const fnerrors:Errors = {} 
    e.preventDefault()
    
     const fd = new FormData(e.currentTarget) 
     const email =String(fd.get("email") ?? "" ).trim()
     const password = String(fd.get("password") ?? "").trim()
     if(!email) fnerrors.email = "no email provided"
      if(!password) fnerrors.password = "no password provided"
      setErrors(fnerrors)
    if (Object.keys(fnerrors).length > 0) return;
    try {
      setBusy(true) 
      await helperForLoggedUser({email , password})   
      await sync()
      const from = params.get("next")
      const safe = typeof from === "string" && from.startsWith("/") && !from.startsWith("//");
      navigate(safe ? from : "/dashboard", { replace: true });
    } catch (err) {
      console.log(err  ,  "this is the errors")
      setErrors({form:err instanceof Error ?  err.message : "Something Went Wrong"}) 
    } finally {
      setBusy(false)
      }
      
  }
  return {submit , busy , errors  }
}