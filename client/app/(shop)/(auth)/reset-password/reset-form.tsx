"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api, setAccessToken } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useForm } from "@/lib/use-form";
import { Alert, AuthCard, Button, CodeField, Field, TextLink } from "@/components/ui";

export default function ResetForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { submitting, error, fieldErrors, run } = useForm();

  const [email, setEmail] = useState(params.get("email") ?? "");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const mismatch = confirm.length > 0 && confirm !== password;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mismatch) return;
    run(async () => {
      await api("/auth/reset-password", { method: "POST", json: { email, code, password } });
      // The server ends every session after a reset, so clear this one too.
      if (user) await logout().catch(() => setAccessToken(null));
      router.push(`/login?notice=reset&email=${encodeURIComponent(email)}`);
    });
  };

  return (
    <AuthCard
      title="Set a new password"
      subtitle={
        params.get("email") ? (
          <>
            If <span className="font-medium text-foreground">{params.get("email")}</span> has an account, we sent it a 6-digit code.
          </>
        ) : (
          "Enter the code we emailed you and choose a new password."
        )
      }
      footer={
        <>
          Didn&apos;t get a code? <TextLink href={`/forgot-password?email=${encodeURIComponent(email)}`}>Send another</TextLink>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Alert kind="error">{error}</Alert>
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
        <Field
          label="New password"
          type="password"
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
          hint={<span className="text-xs font-normal text-muted">At least 8 characters</span>}
        />
        <Field
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={mismatch ? "Passwords don't match" : undefined}
        />
        <Button type="submit" loading={submitting} disabled={mismatch}>
          Change password
        </Button>
      </form>
    </AuthCard>
  );
}
