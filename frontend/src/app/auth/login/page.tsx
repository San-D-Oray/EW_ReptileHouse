"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import Notice from "@/components/ui/Notice";
import { login } from "@/services/authService";
import { useAuthStore } from "@/store/useAuthStore";

export default function LoginPage() {
  const router = useRouter();
  const { signIn } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const session = await login(email, password);
      signIn(session);
      router.push(session.user.role === "ADMIN" ? "/admin" : "/akun");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Tidak dapat masuk.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="section-eyebrow">WELCOME BACK</div>
        <h1>Senang melihatmu.</h1>
        <p>Masuk untuk melihat pesanan, reservasi, dan sertifikat reptil milikmu.</p>
        {error ? <Notice tone="error">{error}</Notice> : null}
        <form className="form-stack" onSubmit={submit}>
          <label className="form-field">Email<input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label className="form-field">Kata sandi<input type="password" autoComplete="current-password" minLength={8} maxLength={72} required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          <button className="button button-dark" disabled={loading}>{loading ? "Memeriksa..." : "Masuk ke akun"}</button>
        </form>
        <div className="auth-switch">Belum punya akun? <Link href="/auth/register">Daftar di sini</Link></div>
      </section>
    </main>
  );
}
