"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { safeNextPath } from "@/lib/next-path";
import { useForm } from "@/lib/use-form";
import { ApiError } from "@/lib/api";
import { Alert, AuthCard, Button, Field, TextLink } from "@/components/ui";
import RedirectIfLoggedIn from "@/components/redirect-if-logged-in";

const NOTICES: Record<string, string> = {
  verified: "Email verified. You can now log in.",
  reset: "Password changed. Log in with your new password.",
};

export default function LoginForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { login } = useAuth();
  const { submitting, error, fieldErrors, run } = useForm();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [needsVerify, setNeedsVerify] = useState(false);
  const next = safeNextPath(params.get("next"));
  const notice = NOTICES[params.get("notice") ?? ""];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setNeedsVerify(false);
    run(async () => {
      try {
        await login(email, password);
        setPassword(""); // this page stays mounted, hidden, after leaving it
        router.replace(next);
      } catch (err) {
        if (err instanceof ApiError && err.status === 403) setNeedsVerify(true);
        throw err;
      }
    });
  };

  return (
    <AuthCard
      title="Log in"
      subtitle="Welcome back to Taraz."
      footer={
        <>
          New here? <TextLink href="/register">Create an account</TextLink>
        </>
      }
    >
      <RedirectIfLoggedIn to={next} />
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {!error && <Alert kind="success">{notice}</Alert>}
        {error &&
        <Alert kind="error">
          {error}
          {needsVerify && (
            <>
              {" "}
              <TextLink href={`/verify-email?email=${encodeURIComponent(email)}`}>Verify now</TextLink>
            </>
          )}
        </Alert>

        }
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
        />
        <Field
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
          hint={
            <TextLink href={`/forgot-password?email=${encodeURIComponent(email)}`}>
              <span className="text-xs">Forgot password?</span>
            </TextLink>
          }
        />
        <Button type="submit" loading={submitting}>
          Log in
        </Button>
      </form>
    </AuthCard>
  );
}
