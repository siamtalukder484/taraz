"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useForm } from "@/lib/use-form";
import { Alert, AuthCard, Button, Field, TextLink } from "@/components/ui";
import RedirectIfLoggedIn from "@/components/redirect-if-logged-in";

export default function RegisterForm() {
  const router = useRouter();
  const { submitting, error, fieldErrors, run } = useForm();
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      await api("/auth/register", { method: "POST", json: form });
      router.push(`/verify-email?email=${encodeURIComponent(form.email.trim().toLowerCase())}`);
    });
  };

  return (
    <AuthCard
      title="Create your account"
      subtitle="We'll email you a 6-digit code to confirm it's you."
      footer={
        <>
          Already have an account? <TextLink href="/login">Log in</TextLink>
        </>
      }
    >
      <RedirectIfLoggedIn />
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Alert kind="error">{error}</Alert>
        <Field label="Name" autoComplete="name" required value={form.name} onChange={update("name")} error={fieldErrors.name} />
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={form.email}
          onChange={update("email")}
          error={fieldErrors.email}
        />
        <Field
          label="Password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={form.password}
          onChange={update("password")}
          error={fieldErrors.password}
          hint={<span className="text-xs font-normal text-muted">At least 8 characters</span>}
        />
        <Button type="submit" loading={submitting}>
          Create account
        </Button>
      </form>
    </AuthCard>
  );
}
