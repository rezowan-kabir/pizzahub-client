import { SignUpForm } from "@/components/auth/sign-up-form";
import { readCallbackParam } from "@/lib/callback-url";

// ---------------------------------------------------------------------------
// Sign-up route — a Server Component that reads `searchParams` per request
// (which makes the route dynamic) and passes the validated `callbackURL` to
// the client form as a prop. Keeps the form fully server-rendered while
// carrying the return path over from /sign-in?callbackURL=…
//
// `instant = false`: the route reads request data (searchParams), so it is
// rendered per request instead of being prerendered — Next's documented
// "blocking route" opt-out.
// ---------------------------------------------------------------------------
export const instant = false;

interface SignUpPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  const callbackURL = readCallbackParam(await searchParams);
  return <SignUpForm callbackURL={callbackURL} />;
}
