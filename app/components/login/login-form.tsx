
'use client'

import { useState } from 'react'
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { Field, FieldGroup, FieldLabel } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { Separator } from '~/components/ui/separator'
import { GoogleLoginButton } from './google-login-button'
import { Link } from 'react-router'
import useLoginUser from '../../../api-functions/logged-user'
import { type FieldErrors } from 'react-hook-form'
import { type UseFormRegister } from 'react-hook-form'
import type { LoginBody } from '../../../api-functions/logged-user'
function InputIcon({ children }: { children: React.ReactNode }) {
  return <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-muted-foreground">{children}</span>
}
type Props = {
  register: UseFormRegister<LoginBody>;
  errors: FieldErrors<LoginBody>;
};

function LoginCredentials({ register, errors }: Props) {
  const [showPassword, setShowPassword] = useState(false);
   
  return (
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor="email">Email address</FieldLabel>
        <div className="relative">
          <InputIcon><Mail className="size-4" /></InputIcon>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={!!errors.email}
            className="h-11 rounded-xl pl-10 shadow-sm"
            {...register("email")}
          />
        </div>
        {errors.email && (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
      </Field>

      <Field>
        <div className="flex items-center justify-between gap-3">
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <a href="#forgot-password" className="text-xs font-medium text-primary transition hover:text-primary/80">
            Forgot password?
          </a>
        </div>
        <div className="relative">
          <InputIcon><LockKeyhole className="size-4" /></InputIcon>
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={!!errors.password}
            className="h-11 rounded-xl pl-10 pr-11 shadow-sm"
            {...register("password")}
          />
          <button
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((v) => !v)}
            className="absolute inset-y-0 right-3.5 inline-flex items-center text-muted-foreground transition hover:text-foreground"
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        {errors.password && (
          <p className="text-xs text-destructive">{errors.password.message}</p>
        )}
        
      </Field>
    </FieldGroup>
  );
}

export function LoginForm() {
   const {handleSubmit , onSubmit , formState:{errors , isSubmitting} , register}  = useLoginUser()
  return (
    <Card className="w-full max-w-[440px] rounded-3xl border-border/80 bg-card shadow-xl shadow-slate-900/[0.07]">
      <CardHeader className="gap-2 px-6 pb-5 pt-7 sm:px-8 sm:pt-8">
        <CardTitle className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">Welcome back</CardTitle>
        <CardDescription className="text-sm">Sign in to pick up where you left off.</CardDescription>
      </CardHeader>
      <CardContent className="px-6 pb-7 sm:px-8 sm:pb-8">
        <GoogleLoginButton />
        <div className="my-6 flex items-center gap-3" aria-hidden="true"><Separator className="flex-1" /><span className="text-xs text-muted-foreground">or continue with email</span><Separator className="flex-1" /></div>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          <LoginCredentials register={register}  errors={errors}/>
          <Button type="submit" className="h-11 w-full rounded-xl text-sm font-semibold shadow-md shadow-primary/20">Sign in<ArrowRight data-icon="inline-end" /></Button>
          {errors.root && (
            <p
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
            >
              {errors.root.message}
            </p>
          )}
        </form>
        <p  className="mt-6 text-center text-sm text-muted-foreground">New to SplitEasy? <Link to="/register" className="font-semibold text-primary hover:underline">Create an account</Link></p>
      </CardContent>
    </Card>
  )
}