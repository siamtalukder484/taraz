// Where to go after login, from ?next=. Only paths inside this site are accepted, so a
// link to our login page can't send people to someone else's site.
export const safeNextPath = (next: string | null, fallback = "/account") =>
  next && /^\/(?![/\\])[\w\-/?=&%.]*$/.test(next) ? next : fallback;

export const loginPath = (next: string) => `/login?next=${encodeURIComponent(next)}`;
