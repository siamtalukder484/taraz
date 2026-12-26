"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

// Sends a logged-in user away from the login and sign-up pages.
export default function RedirectIfLoggedIn({ to = "/account" }: { to?: string }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) router.replace(to);
  }, [user, loading, router, to]);

  return null;
}
