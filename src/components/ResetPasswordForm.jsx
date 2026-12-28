"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as m from "motion/react-m";
import { toast } from "sonner";
import { getPressProps, useSafeReducedMotion } from "@/lib/motion-tokens";
import { useAuth } from "./AuthProvider";

export function ResetPasswordForm({ hasRecoverySession, errorCode = "" }) {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const reduceMotion = useSafeReducedMotion();
  const pressProps = getPressProps(reduceMotion);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;
    setError("");

    if (newPassword.length < 6) {
      setError("Kata sandi baru minimal 6 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan kata sandi baru.");
      }

      setDone(true);
      await refreshUser();
      toast.success("Kata sandi berhasil diperbarui!");
      router.push("/akun");
      router.refresh();
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6 sm:py-16">
      <section className="rounded-2xl border border-subtle bg-surface p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.06em] text-forest">
          Keamanan Akun CimoFood
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">
          Atur Kata Sandi Baru
        </h1>

        {!hasRecoverySession ? (
          <div className="mt-5 space-y-4">
            <div
              role="alert"
              className="rounded-xl border border-chili/40 bg-canvas px-4 py-3.5 text-sm leading-relaxed text-ink"
            >
              {errorCode === "expired"
                ? "Tautan reset kata sandi sudah kedaluwarsa atau pernah dipakai."
                : "Buka halaman ini melalui tautan reset kata sandi yang dikirim ke emailmu."}
            </div>
            <Link
              href="/masuk"
              className="min-h-11 inline-flex w-full items-center justify-center rounded-full bg-chili px-6 text-sm font-semibold text-white hover:bg-chili-hover transition-colors"
            >
              Minta Tautan Baru di Halaman Masuk
            </Link>
          </div>
        ) : done ? (
          <div className="mt-5 space-y-4">
            <div
              role="status"
              className="rounded-xl border border-forest bg-canvas px-4 py-3.5 text-sm text-forest"
            >
              Kata sandi berhasil diperbarui. Mengalihkan ke halaman akun...
            </div>
            <Link
              href="/akun"
              className="min-h-11 inline-flex w-full items-center justify-center rounded-full bg-ink px-6 text-sm font-semibold text-canvas hover:opacity-90 transition-opacity"
            >
              Buka Profil Akun
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <p className="text-sm leading-relaxed text-muted">
              Masukkan kata sandi baru minimal 6 karakter untuk akun pembelimu.
            </p>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-chili bg-canvas px-4 py-3 text-sm font-medium text-chili-hover"
              >
                {error}
              </div>
            )}

            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="reset-new-password"
                  className="block text-sm font-semibold text-ink"
                >
                  Kata Sandi Baru *
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-xs font-semibold text-forest hover:underline"
                >
                  {showPassword ? "Sembunyikan" : "Tampilkan"}
                </button>
              </div>
              <input
                id="reset-new-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                maxLength={128}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="mt-1.5 min-h-11 w-full rounded-lg border border-control bg-canvas px-3.5 text-sm text-ink placeholder:text-muted"
              />
            </div>

            <div>
              <label
                htmlFor="reset-confirm-password"
                className="block text-sm font-semibold text-ink"
              >
                Ulangi Kata Sandi Baru *
              </label>
              <input
                id="reset-confirm-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                maxLength={128}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ketik ulang kata sandi baru"
                className="mt-1.5 min-h-11 w-full rounded-lg border border-control bg-canvas px-3.5 text-sm text-ink placeholder:text-muted"
              />
            </div>

            <m.button
              type="submit"
              disabled={saving}
              {...pressProps}
              className="min-h-11 w-full rounded-full bg-chili px-6 py-3 text-sm font-semibold text-white hover:bg-chili-hover transition-colors disabled:opacity-60"
            >
              {saving ? "Menyimpan kata sandi..." : "Simpan Kata Sandi Baru"}
            </m.button>
          </form>
        )}
      </section>
    </div>
  );
}
