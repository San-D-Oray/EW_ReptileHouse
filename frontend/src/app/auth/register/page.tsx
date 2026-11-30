"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import Notice from "@/components/ui/Notice";
import { register } from "@/services/authService";
import { useAuthStore } from "@/store/useAuthStore";

export default function RegisterPage() {
  const router = useRouter();
  const { signIn } = useAuthStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const session = await register(name, email, password);
      signIn(session);
      router.push("/akun");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Pendaftaran gagal.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="section-eyebrow">JOIN OUR KEEPER COMMUNITY</div>
        <h1>Mulai perjalananmu.</h1>
        <p>Buat akun untuk menyimpan informasi pesanan dan mengelola reservasi dengan mudah.</p>
        {error ? <Notice tone="error">{error}</Notice> : null}
        <form className="form-stack" onSubmit={submit}>
          <label className="form-field">Nama lengkap<input autoComplete="name" minLength={2} required value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label className="form-field">Email<input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label className="form-field">Kata sandi<input type="password" autoComplete="new-password" minLength={8} maxLength={72} required value={password} onChange={(event) => setPassword(event.target.value)} /><small>Gunakan 8–72 karakter.</small></label>
          <button className="button button-dark" disabled={loading}>{loading ? "Membuat akun..." : "Buat akun"}</button>
        </form>
        <div className="auth-switch">Sudah punya akun? <Link href="/auth/login">Masuk di sini</Link></div>
      </section>
    </main>
  );
}
