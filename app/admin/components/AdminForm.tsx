"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";

export type ActionState = { success?: string; error?: string };

export function SubmitButton({ children = "Save changes", className = "" }: { children?: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return <button className={`admin-button ${className}`} type="submit" disabled={pending}>{pending ? "Saving…" : children}</button>;
}

export function AdminForm({ action, children, className = "" }: { action: (state: ActionState, data: FormData) => Promise<ActionState>; children: React.ReactNode; className?: string }) {
  const [state, formAction] = useActionState(action, {});
  const [dirty, setDirty] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    const beforeUnload = (event: BeforeUnloadEvent) => { if (dirty) event.preventDefault(); };
    const linkGuard = (event: MouseEvent) => {
      if (!dirty) return;
      const link = (event.target as HTMLElement).closest("a");
      if (!link || link.target === "_blank" || link.href === window.location.href) return;
      event.preventDefault();
      if (window.confirm("You have unsaved changes. Leave this page?")) { setDirty(false); window.location.href = link.href; }
    };
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", linkGuard, true);
    return () => { window.removeEventListener("beforeunload", beforeUnload); document.removeEventListener("click", linkGuard, true); };
  }, [dirty]);
  useEffect(() => { if (state.success) setDirty(false); else if (state.error) setDirty(true); }, [state.success, state.error]);
  return <form ref={formRef} action={formAction} className={`admin-form ${className}`} onChange={() => setDirty(true)} onSubmit={() => setDirty(false)}>{children}<div className="form-actions"><SubmitButton />{state.success && <span className="form-message" role="status">{state.success}</span>}{state.error && <span className="form-message error" role="alert">{state.error}</span>}</div></form>;
}

export function ConfirmButton({ children = "Delete", message = "Delete this item?" }: { children?: React.ReactNode; message?: string }) {
  const { pending } = useFormStatus();
  return <button className="admin-button danger" type="submit" disabled={pending} onClick={(event) => { if (!window.confirm(message)) event.preventDefault(); }}>{pending ? "Working…" : children}</button>;
}
