"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { useForm } from "@/lib/use-form";
import { useCooldown } from "@/lib/use-cooldown";
import { Alert, AuthCard, Button, CodeField, Field, TextLink } from "@/components/ui";

export default function VerifyForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { submitting, error, notice, setNotice, fieldErrors, run } = useForm();
  // The code was just sent at sign-up, so start with the resend wait running.
  const cooldown = useCooldown(60, Boolean(params.get("email")));

  const [email, setEmail] = useState(params.get("email") ?? "");
  const [code, setCode] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      await api("/auth/verify-email", { method: "POST", json: { email, code } });
      router.push(`/login?notice=verified&email=${encodeURIComponent(email)}`);
    });
  };

  const handleResend = () =>
    run(async () => {
      await api("/auth/resend-verification", { method: "POST", json: { email } });
      cooldown.start();
      setNotice("If this account needs verification, a new code is on its way.");
    });

  return (
    <AuthCard
      title="Check your email"
      subtitle={
        email ? (
          <>
            Enter the 6-digit code we sent to <span className="font-medium text-foreground">{email}</span>.
          </>
        ) : (
          "Enter your email and the 6-digit code we sent you."
        )
      }
      footer={
        <>
          Already verified? <TextLink href="/login">Log in</TextLink>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Alert kind="error">{error}</Alert>
        <Alert kind="success">{notice}</Alert>
        {!params.get("email") && (
          <Field
            label="Email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={fieldErrors.email}
          />
        )}
        <CodeField value={code} onChange={setCode} error={fieldErrors.code} />
        <Button type="submit" loading={submitting}>
          Verify email
        </Button>
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown.left > 0 || submitting || !email}
          className="w-full text-sm text-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
        >
          {cooldown.left > 0 ? `Resend code in ${cooldown.left}s` : "Resend code"}
        </button>
      </form>
    </AuthCard>
  );
}
