"use client";
import { useState } from "react";
import PageHeader from "@/Components/PageHeader";
import FormField from "@/Components/ui/FormField";
import PasswordInput from "@/Components/ui/PasswordInput";
import ConfirmDialog from "@/Components/ui/ConfirmDialog";
import { useAuth } from "@/app/context/AuthContext";
import { PASSWORD_RULES } from "@/lib/constants";

function ChangePassword() {
  const { changePassword } = useAuth();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [status, setStatus] = useState(null);
  const [saving, setSaving] = useState(false);
  const failing = PASSWORD_RULES.filter((r) => !r.test(next));

  const submit = async (e) => {
    e.preventDefault();
    if (failing.length) return setStatus({ error: `New password needs: ${failing.map((r) => r.label.toLowerCase()).join(", ")}.` });
    setSaving(true);
    setStatus(null);
    try {
      await changePassword(current, next);
      setCurrent("");
      setNext("");
      setStatus({ ok: "Password updated." });
    } catch (err) {
      setStatus({ error: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="tile space-y-4 p-5" noValidate>
      <h2 className="font-semibold">Change password</h2>
      <FormField label="Current password" htmlFor="cur-pw">
        <PasswordInput id="cur-pw" value={current} onChange={setCurrent} />
      </FormField>
      <FormField label="New password" htmlFor="new-pw" hint="At least 8 characters with upper and lower case letters and a number.">
        <PasswordInput id="new-pw" value={next} onChange={setNext} autoComplete="new-password" />
      </FormField>
      {status?.error && <p className="text-sm text-red-400">{status.error}</p>}
      {status?.ok && <p className="text-sm text-emerald-400">{status.ok}</p>}
      <button className="btn-accent-solid" disabled={saving || !current || !next}>
        {saving ? <span className="loading loading-spinner loading-sm" /> : "Update password"}
      </button>
    </form>
  );
}

export default function SettingsPage() {
  const { user, deleteAccount } = useAuth();
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <>
      <PageHeader title="Settings" subtitle={user.isDemo ? "Demo account" : user.email} />
      <div className="max-w-xl space-y-6 px-5 lg:px-10">
        {user.isDemo ? (
          <div className="tile p-5 text-sm text-zinc-300">
            Password settings aren&apos;t available on the demo account. Create a free account to keep your data.
          </div>
        ) : (
          <ChangePassword />
        )}

        <div className="tile space-y-3 border-red-500/40 p-5">
          <h2 className="font-semibold text-red-400">Delete account</h2>
          <p className="text-sm text-zinc-400">Permanently deletes your account with all categories, expenses and reminders.</p>
          <button className="btn-danger" onClick={() => setConfirmDelete(true)}>
            Delete account
          </button>
        </div>
      </div>

      {confirmDelete && (
        <ConfirmDialog
          title="Delete account"
          confirmLabel="Delete everything"
          onClose={() => setConfirmDelete(false)}
          onConfirm={deleteAccount}
          message={<p>This permanently deletes your account and all of its data. It can&apos;t be undone.</p>}
        />
      )}
    </>
  );
}
