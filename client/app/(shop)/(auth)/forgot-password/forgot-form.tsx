"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { useForm } from "@/lib/use-form";
import { Alert, AuthCard, Button, Field, TextLink } from "@/components/ui";

export default function ForgotForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { submitting, error, fieldErrors, run } = useForm();
  const [email, setEmail] = useState(params.get("email") ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      await api("/auth/forgot-password", { method: "POST", json: { email } });
      router.push(`/reset-password?email=${encodeURIComponent(email.trim().toLowerCase())}`);
    });
  };

  return (
    <AuthCard
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a code to reset it."
      footer={
        <>
          Remembered it? <TextLink href="/login">Log in</TextLink>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Alert kind="error">{error}</Alert>
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
        />
        <Button type="submit" loading={submitting}>
          Send reset code
        </Button>
      </form>
    </AuthCard>
  );
}
