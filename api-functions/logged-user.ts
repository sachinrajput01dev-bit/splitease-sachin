import axios from "axios";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router";
import { api } from "../axios/ax";
import { userQueryOptions } from "../tanstack-getters/user";
export const loginSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginBody = z.infer<typeof loginSchema>;

export default function useLoginUser() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const { setError, ...form } = useForm<LoginBody>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(body: LoginBody) {
    try {
      await api.post("/logged-user", body);

      qc.removeQueries({ queryKey: userQueryOptions.queryKey });
      await qc.fetchQuery(userQueryOptions);

      const next = params.get("next");
      navigate(
        next && next.startsWith("/") && !next.startsWith("//") ? next : "/",
      );
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 400)
          return setError("root", {
            type: "validation_failed",
            message: "Validation failed, try again",
          });
        if (err.response?.status === 401)
          return setError("root", {
            type: "invalid_credentials",
            message: "Wrong email or password",
          });
        if (err.response?.status === 429)
          return setError("root", {
            type: "rate_limited",
            message: "Too many attempts, try later",
          });
      }
      return setError("root", {
        type: "internal_error",
        message: "Internal server error",
      });
    }
  }

  return { onSubmit, setError, ...form };
}
