import type { Metadata } from "next";
import { Anek_Bangla, Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/lib/auth-context";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Store headings and prices. Has Bengali and Latin letters, so ৳ matches the numbers.
const anekBangla = Anek_Bangla({
  variable: "--font-anek-bangla",
  subsets: ["latin", "bengali"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: { default: "Taraz", template: "%s · Taraz" },
  description: "Taraz online store",
};

// The store pages live in (shop) and the admin pages in dashboard; each has its own layout.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${anekBangla.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
