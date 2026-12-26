import type { Metadata } from "next";
import AdminLoginForm from "./admin-login-form";

export const metadata: Metadata = { title: "Admin login" };

export default function AdminLoginPage() {
  return <AdminLoginForm />;
}
