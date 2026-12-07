"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Alert, Button, Container, Input } from "@/components/ui";
import { getSupabase } from "@/lib/supabase/client";
import { useUser } from "@/lib/useUser";
import { formatINR } from "@/lib/config";
import { callFunction } from "@/lib/api";
import { RequireAuth } from "@/components/RequireAuth";

interface Payment {
  id: string;
  amount: number;
  status: string;
  created_at: string;
  razorpay_payment_id: string | null;
}

export default function AccountPage() {
  return (
    <RequireAuth>
      <Account />
    </RequireAuth>
  );
}

function Account() {
  const router = useRouter();
  const { user } = useUser();
  const [name, setName] = useState("");
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);

  useEffect(() => {
    if (!user) return;
    const supabase = getSupabase()!;
    supabase.from("profiles").select("full_name").eq("id", user.id).single().then(({ data }) => setName(data?.full_name ?? ""));
    supabase
      .from("payments")
      .select("id, amount, status, created_at, razorpay_payment_id")
      .eq("status", "paid")
      .order("created_at", { ascending: false })
      .then(({ data }) => setPayments((data as Payment[]) ?? []));
  }, [user]);

  async function saveName(e: FormEvent) {
    e.preventDefault();
    const { error } = await getSupabase()!.from("profiles").update({ full_name: name.trim() }).eq("id", user!.id);
    setMsg(error ? { tone: "error", text: error.message } : { tone: "success", text: "Saved." });
  }

  async function logout() {
    await getSupabase()?.auth.signOut();
    router.replace("/");
    router.refresh();
  }

  async function deleteAccount() {
    if (!confirm("Delete your account, designs and logos permanently? Paid PDFs can't be downloaded again.")) return;
    try {
      await callFunction("delete-account", {});
    } catch (e) {
      return setMsg({ tone: "error", text: (e as Error).message });
    }
    await getSupabase()?.auth.signOut();
    router.replace("/?deleted=1");
  }

  if (!user) return <Container className="py-12"><p className="text-sm text-muted">Loading…</p></Container>;

  return (
    <Container className="max-w-[640px] py-12">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight">Account</h1>
      {msg && <div className="mb-6"><Alert tone={msg.tone}>{msg.text}</Alert></div>}

      <section className="border-t border-line py-6">
        <h2 className="mb-4 font-semibold">Profile</h2>
        <form onSubmit={saveName} className="flex flex-col gap-4">
          <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} />
          <div className="text-sm">
            <p className="font-medium">Email</p>
            <p className="text-muted">
              {user.email} · {user.email_confirmed_at ? "verified" : "not verified"}
            </p>
          </div>
          <Button type="submit" variant="outline" size="sm" className="self-start">Save</Button>
        </form>
      </section>

      <section className="border-t border-line py-6">
        <h2 className="mb-4 font-semibold">Purchases</h2>
        {payments.length === 0 ? (
          <p className="text-sm text-muted">No purchases yet.</p>
        ) : (
          <ul className="flex flex-col gap-2 text-sm">
            {payments.map((p) => (
              <li key={p.id} className="flex justify-between gap-4">
                <span>{new Date(p.created_at).toLocaleDateString("en-IN")} · {p.razorpay_payment_id}</span>
                <span className="font-medium">{formatINR(p.amount)}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-muted">Tax invoices are emailed after each payment.</p>
      </section>

      <section className="flex flex-col items-start gap-3 border-t border-line py-6 text-sm">
        <h2 className="font-semibold">Security</h2>
        <Link href="/forgot-password" className="underline">Change password</Link>
        <Button variant="outline" size="sm" onClick={logout}>Log out</Button>
      </section>

      <section className="border-t border-line py-6">
        <h2 className="mb-2 font-semibold">Delete account</h2>
        <p className="mb-4 text-sm text-muted">Removes your account, designs and logos permanently.</p>
        <Button variant="outline" size="sm" onClick={deleteAccount} className="border-[#e5b4ad] text-[#8a1c0e]">Delete my account</Button>
      </section>
    </Container>
  );
}
