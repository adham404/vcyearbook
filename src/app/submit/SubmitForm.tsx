"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { students } from "@/data/students";
import { submitPhoto } from "./actions";

const missing = students.filter((s) => !s.photo);
const others = students.filter((s) => s.photo);

export function SubmitForm() {
  const [state, action, pending] = useActionState(submitPhoto, null);
  const preselected = useSearchParams().get("student") ?? "";

  return (
    <form action={action} className="form">
      <label>
        Your name
        <select name="studentId" defaultValue={preselected} required>
          <option value="" disabled>
            Choose your name&hellip;
          </option>
          <optgroup label="No photo yet">
            {missing.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </optgroup>
          <optgroup label="Replace an existing photo">
            {others.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </optgroup>
        </select>
      </label>
      <label>
        Photo (JPEG, PNG, WebP or HEIC, up to 8 MB)
        <input type="file" name="photo" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" required />
      </label>
      <button className="button" type="submit" disabled={pending}>
        {pending ? "Uploading…" : "Submit photo"}
      </button>
      {state && <p className={state.ok ? "notice" : "notice error"}>{state.message}</p>}
    </form>
  );
}
