"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useForm } from "@/lib/use-form";
import { ApiError } from "@/lib/api";
import { Alert, AuthCard, Button, Field, TextLink } from "@/components/ui";

export default function AdminLoginForm() {
  const router = useRouter();
  const { user, loading, login, logout } = useAuth();
  const { submitting, error, fieldErrors, run } = useForm();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // An admin who is already logged in goes straight to the dashboard.
  useEffect(() => {
    if (!loading && user?.role === "admin") router.replace("/dashboard");
  }, [user, loading, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      const loggedIn = await login(email, password);
      if (loggedIn.role !== "admin") {
        // Don't leave a customer logged in through the admin page.
        await logout();
        throw new ApiError(403, "This account does not have admin access.");
      }
      router.replace("/dashboard");
    });
  };

  return (
    <AuthCard
      title="Admin login"
      subtitle="Sign in with an admin account to open the dashboard."
      footer={
        <>
          Not an admin? <TextLink href="/login">Go to the store login</TextLink>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {user && user.role !== "admin" && !error && (
          <Alert kind="error">You are logged in as {user.email}, which is not an admin account.</Alert>
        )}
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
        <Field
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
        />
        <Button type="submit" loading={submitting}>
          Log in to dashboard
        </Button>
      </form>
    </AuthCard>
  );
}
