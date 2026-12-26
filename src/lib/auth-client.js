import { createAuthClient } from "better-auth/react";

const rawApiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const normalizedBaseURL = rawApiBase
  .trim()
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

export const authClient = createAuthClient({
  baseURL: normalizedBaseURL,
  fetchOptions: {
    credentials: "include",
  },
});