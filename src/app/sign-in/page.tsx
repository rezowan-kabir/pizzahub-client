import { SignInForm } from "@/components/auth/sign-in-form";
import { readCallbackParam } from "@/lib/callback-url";

// ---------------------------------------------------------------------------
// Sign-in route — a Server Component that reads `searchParams` per request
// (which makes the route dynamic) and passes the validated `callbackURL` to
// the client form as a prop. This keeps the form fully server-rendered —
// unlike useSearchParams here, which would bail the route out to a
// client-side-only render with an empty shell.
//
//   /sign-in?callbackURL=/menu/<id>  → after sign-in, return to that pizza
//
// `instant = false`: the route reads request data (searchParams), so it is
// rendered per request instead of being prerendered — Next's documented
// "blocking route" opt-out.
// ---------------------------------------------------------------------------
export const instant = false;

interface SignInPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const callbackURL = readCallbackParam(await searchParams);
  return <SignInForm callbackURL={callbackURL} />;
}
