"use client";

import { useActionState } from "react";
import { LogIn } from "lucide-react";
import { signIn, type ActionState } from "@/lib/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(signIn, {});

  return (
    <form action={action} className="admin-login-form">
      <label>
        Email
        <input type="email" name="email" autoComplete="email" autoCapitalize="none" spellCheck="false" placeholder="admin@example.com" required />
      </label>
      <label>
        Password
        <input type="password" name="password" autoComplete="current-password" autoCapitalize="none" spellCheck="false" placeholder="••••••••" required />
      </label>
      {state.error && <p className="admin-login-error">{state.error}</p>}
      <button type="submit" className="admin-primary-button" disabled={pending}>
        <LogIn size={15} /> {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}