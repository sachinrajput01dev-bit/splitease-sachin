
import { useState, type FormEvent } from "react";
import { helperforCreateUser } from "../dbforfrontend/user";
import { redirect, useNavigate } from "react-router";
import useAuth from "./useauth";
type Errors = {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  form?: string;
};

export default function useCreateUserForm() {
  const {sync} = useAuth()
  const navigate = useNavigate()
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const fd = new FormData(formEl);

    const name = String(fd.get("name") ?? "").trim();
    const email = String(fd.get("email") ?? "").trim();
    const password = String(fd.get("password") ?? "");
    const confirmPassword = String(fd.get("confirmPassword") ?? "");

    const errs: Errors = {};
    if (!name) errs.name = "No name provided";
    if (!email) errs.email = "No email provided";
    if (!password) errs.password = "No password provided";
    if (!confirmPassword) errs.confirmPassword = "No confirm password provided";
    else if (password && confirmPassword !== password)
      errs.confirmPassword = "Passwords do not match";

    setErrors(errs);
    if (Object.keys(errs).length > 0) return; 

    setBusy(true);
    try {
      await helperforCreateUser({ name, email, password });
      await sync() 
      navigate("/dashboard")
      formEl.reset();
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : "Something went wrong" });
    } finally {
      setBusy(false); 
    }
  }

  return { submit, busy, errors, setErrors };
}