"use client";

import { useActionState } from "react";
import { login } from "./actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="form">
      <label>
        Admin password
        <input type="password" name="password" autoComplete="current-password" required />
      </label>
      <button className="button" type="submit" disabled={pending}>
        Sign in
      </button>
      {error && <p className="notice error">{error}</p>}
    </form>
  );
}
