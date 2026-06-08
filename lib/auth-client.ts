import { createAuthClient } from "better-auth/react";
import { adminClient } from "better-auth/client/plugins";

// Use current origin in browser so cookies and session stay in sync; fallback for SSR
function getBaseURL() {
  if (typeof window !== "undefined") return window.location.origin;
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

export const authClient = createAuthClient({
  baseURL: getBaseURL(),
  fetchOptions: {
    credentials: "include",
    cache: "no-store",
  },
  plugins: [
    adminClient()
  ]
});

export const { useSession, signIn, signOut } = authClient;
