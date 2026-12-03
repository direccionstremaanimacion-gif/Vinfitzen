"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(null);
    setSubmitting(true);

    try {
      if (mode === "register") {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
        setFeedback("Cuenta creada correctamente en Vinfitzen.");
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        setFeedback("Sesión iniciada correctamente.");
      }
      setEmail("");
      setPassword("");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "No se pudo completar el acceso."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    setErrorMsg(null);
    setFeedback(null);
    await signOut(auth);
  }

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-900/80 p-8 shadow-xl space-y-6">
        <div className="space-y-1">
          <span className="inline-block rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400 border border-emerald-500/20">
            Vinfitzen · Acceso
          </span>
          <h1 className="text-2xl font-bold tracking-tight">
            {user ? "Tu sesión activa" : mode === "login" ? "Iniciar sesión" : "Crear cuenta"}
          </h1>
          <p className="text-sm text-neutral-400">
            {user
              ? "Estás autenticado en la aplicación."
              : "Accede con tu correo y contraseña de Firebase."}
          </p>
        </div>

        {authLoading ? (
          <p className="text-sm text-neutral-400">Comprobando sesión...</p>
        ) : user ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4 space-y-1">
              <p className="text-xs uppercase tracking-wider text-neutral-500">
                Usuario conectado
              </p>
              <p className="text-sm font-medium text-emerald-400">{user.email}</p>
              <p className="text-xs text-neutral-500 break-all">UID: {user.uid}</p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full rounded-xl border border-neutral-700 bg-neutral-800 hover:bg-neutral-700 px-4 py-2.5 text-sm font-medium transition cursor-pointer"
            >
              Cerrar sesión
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 rounded-xl bg-neutral-950 p-1 border border-neutral-800">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setErrorMsg(null);
                  setFeedback(null);
                }}
                className={`rounded-lg py-2 text-xs font-medium transition cursor-pointer ${
                  mode === "login"
                    ? "bg-emerald-500 text-neutral-950"
                    : "text-neutral-400 hover:text-neutral-200"
                }`}
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setErrorMsg(null);
                  setFeedback(null);
                }}
                className={`rounded-lg py-2 text-xs font-medium transition cursor-pointer ${
                  mode === "register"
                    ? "bg-emerald-500 text-neutral-950"
                    : "text-neutral-400 hover:text-neutral-200"
                }`}
              >
                Registrarse
              </button>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-xs text-neutral-400">
                Correo electrónico
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2.5 text-sm text-neutral-100 placeholder:text-neutral-600 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-xs text-neutral-400">
                Contraseña (mín. 6 caracteres)
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2.5 text-sm text-neutral-100 placeholder:text-neutral-600 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-neutral-950 font-semibold py-2.5 text-sm transition cursor-pointer"
            >
              {submitting
                ? "Procesando..."
                : mode === "login"
                ? "Entrar"
                : "Crear cuenta"}
            </button>
          </form>
        )}

        {feedback && (
          <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300">
            {feedback}
          </p>
        )}

        {errorMsg && (
          <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-300">
            {errorMsg}
          </p>
        )}
      </div>
    </main>
  );
}
