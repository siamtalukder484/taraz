import type { User } from "./auth-context";

// Admins and moderators manage the catalog; only admins manage people.
export const isStaff = (user: User | null) => user?.role === "admin" || user?.role === "moderator";
export const isAdmin = (user: User | null) => user?.role === "admin";
