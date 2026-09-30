"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { loginAction } from "../auth-actions";

function LoginButton() {
  const { pending } = useFormStatus();
  return <button className="admin-button" type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>;
}

export default function LoginForm({ returnTo }: { returnTo?: string }) {
  const [state, action] = useActionState(loginAction, {});
  return <form action={action} className="admin-form">{returnTo && <input type="hidden" name="returnTo" value={returnTo} />}<div className="field"><label htmlFor="username">Username</label><input id="username" name="username" autoComplete="username" required autoFocus /></div><div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required /></div>{state.error && <p className="form-message error" role="alert">{state.error}</p>}<LoginButton /></form>;
}
