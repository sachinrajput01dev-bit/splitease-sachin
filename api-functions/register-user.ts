import axios, { AxiosError } from "axios";
import { api } from "../axios/ax";
import { useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { toast } from "~/components/ui/toast";
import { userQueryOptions } from "../tanstack-getters/user";
export const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required"),
    email: z.email("Invalid email address"), // zod v4: z.email()
    password: z.string().min(8, "At least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"], // puts the error on that field, not the form
  });

export type RegisterBody = z.infer<typeof registerSchema>;
export default function useRegisterUser() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { setError, ...form } = useForm<RegisterBody>({
    resolver: zodResolver(registerSchema),
  });
  function showError(message: string, type: string) {
    setError("root", { type, message });
    toast.add({ type: "warning", description: message });
  }
  async function onSubmit(body: RegisterBody) {
    try {
      const { data } = await api.post("/register-user", body);
      qc.removeQueries({ queryKey: userQueryOptions.queryKey });
           await qc.fetchQuery(userQueryOptions);
      navigate("/");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (err.status === 400)
          return setError("root", {
            type: "validation_failed",
            message: "validation failed re try ",
          });
        if (err.status === 409) return showError(
          "Email already registered, log in or use another email",
          "already_existed",
        );
        return showError("Internal Server Error", "internal_error")
      }
    }
  }
  return { onSubmit, ...form };
}
