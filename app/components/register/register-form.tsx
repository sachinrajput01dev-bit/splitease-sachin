"use client";

import { useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Info,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { Separator } from "~/components/ui/separator";
import { GoogleLoginButton } from "../login/google-login-button";
import useCreateUserForm from "../../../auth-functions/createuser";

function InputIcon({ children }: { children: React.ReactNode }) {
  return (
    <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-muted-foreground">
      {children}
    </span>
  );
}

export function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const { submit , busy, errors } = useCreateUserForm();
  console.log(errors);
  return (
    <Card className="w-full rounded-3xl border-border/80 bg-card shadow-xl shadow-slate-900/[0.07]">
      <CardHeader className="gap-2 px-6 pb-5 pt-7 sm:px-8 sm:pt-8">
        <CardTitle className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">
          Create your account
        </CardTitle>
        <CardDescription className="text-sm">
          Start sharing expenses with the people in your life.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-6 pb-7 sm:px-8 sm:pb-8">
        <GoogleLoginButton />
        <div className="my-6 flex items-center gap-3" aria-hidden="true">
          <Separator className="flex-1" />
          <span className="text-xs text-muted-foreground">
            or sign up with email
          </span>
          <Separator className="flex-1" />
        </div>
        <form onSubmit={(e) => submit(e)} className="flex flex-col gap-5">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="signup-name">Your name</FieldLabel>
              <div className="relative">
                <InputIcon>
                  <UserRound className="size-4" />
                </InputIcon>
                <Input
                  id="signup-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Alex Morgan"
                  className="h-11 rounded-xl pl-10 shadow-sm"
                />
              </div>
              {errors?.name && (
                <div className="flex gap-1  text-red-500 text-xs items-center">
                  <Info className="text-xs" size={"14px"} /> {errors.name}
                </div>
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="signup-email">Email address</FieldLabel>
              <div className="relative">
                <InputIcon>
                  <Mail className="size-4" />
                </InputIcon>
                <Input
                  id="signup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="h-11 rounded-xl pl-10 shadow-sm"
                />
              </div>

              {errors?.email && (
                <div className="flex gap-1  text-red-500 text-xs items-center">
                  <Info className="text-xs" size={"14px"} /> {errors.email}
                </div>
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="signup-password">Password</FieldLabel>
              <div className="relative">
                <InputIcon>
                  <LockKeyhole className="size-4" />
                </InputIcon>
                <Input
                  id="signup-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Create a password"
                  className="h-11 rounded-xl pl-10 pr-11 shadow-sm"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute inset-y-0 right-3.5 inline-flex items-center text-muted-foreground transition hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>

              {errors?.password && (
                <div className="flex gap-1  text-red-500 text-xs items-center">
                  <Info className="text-xs" size={"14px"} /> {errors.password}
                </div>
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="signup-confirm-password">
                Confirm password
              </FieldLabel>
              <div className="relative">
                <InputIcon>
                  <LockKeyhole className="size-4" />
                </InputIcon>
                <Input
                  id="signup-confirm-password"
                  name="confirmPassword"
                  type={showConfirmation ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Enter your password again"
                  className="h-11 rounded-xl pl-10 pr-11 shadow-sm"
                />
                <button
                  type="button"
                  aria-label={
                    showConfirmation
                      ? "Hide confirmation password"
                      : "Show confirmation password"
                  }
                  aria-pressed={showConfirmation}
                  onClick={() => setShowConfirmation((visible) => !visible)}
                  className="absolute inset-y-0 right-3.5 inline-flex items-center text-muted-foreground transition hover:text-foreground"
                >
                  {showConfirmation ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              
              {errors?.confirmPassword && (
                              <div className="flex gap-1  text-red-500 text-xs items-center">
                                <Info className="text-xs" size={"14px"} /> {errors.confirmPassword}
                              </div>
                            )}
                          </Field>
          </FieldGroup>
          <Button
            type="submit"
            className="h-11 w-full rounded-xl text-sm font-semibold shadow-md shadow-primary/20"
          >
            Create account
            <ArrowRight data-icon="inline-end" />
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <a
            href="/login"
            className="font-semibold text-primary hover:underline"
          >
            Sign in
          </a>
        </p>
      </CardContent>
    </Card>
  );
}
