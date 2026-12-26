import type { Metadata } from "next";
import { Suspense } from "react";
import VerifyForm from "./verify-form";

export const metadata: Metadata = { title: "Verify email" };

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyForm />
    </Suspense>
  );
}
