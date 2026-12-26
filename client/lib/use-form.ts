"use client";

import { useState } from "react";
import { ApiError } from "./api";

// Shared state for the auth forms: a submit flag, a form-level error, a success
// message, and per-field errors from the server's Zod validation.
export function useForm() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const run = async (action: () => Promise<void>) => {
    setSubmitting(true);
    setError("");
    setNotice("");
    setFieldErrors({});
    try {
      await action();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFieldErrors(Object.fromEntries(err.errors.map((e) => [e.field, e.message])));
      } else {
        setError("Something went wrong");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return { submitting, error, notice, setNotice, fieldErrors, run };
}
