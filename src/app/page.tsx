"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, limit, query } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function HomePage() {
  const [firebaseStatus, setFirebaseStatus] = useState<"checking" | "connected" | "error">("checking");
  const [statusMessage, setStatusMessage] = useState("Comprobando conexión con Firebase...");

  useEffect(() => {
    async function checkConnection() {
      const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
      if (!projectId) {
        setFirebaseStatus("error");
        setStatusMessage("Falta NEXT_PUBLIC_FIREBASE_PROJECT_ID en .env.local");
        return;
      }

      try {
        const q = query(collection(db, "items"), limit(1));
        await getDocs(q);
        setFirebaseStatus("connected");
        setStatusMessage(`Conectado al proyecto "${projectId}"`);
      } catch (err) {
        setFirebaseStatus("error");
        setStatusMessage(
          err instanceof Error ? err.message : "Error al conectar con Firestore"
        );
      }
    }

    checkConnection();
  }, []);

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-xl rounded-2xl border border-neutral-800 bg-neutral-900/80 p-8 shadow-xl space-y-6">
        <div className="space-y-2">
          <span className="inline-block rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400 border border-emerald-500/20">
            Vinfitzen · Next.js + Firebase
          </span>
          <h1 className="text-3xl font-bold tracking-tight">
            Bienvenido a Vinfitzen
          </h1>
          <p className="text-sm text-neutral-400">
            Base lista en <code className="text-neutral-200">src/app/page.tsx</code>.
            Edita este archivo y guarda para ver los cambios al instante.
          </p>
        </div>

        <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-neutral-500">
              Estado de Firebase
            </p>
            <p className="text-sm font-medium mt-1">{statusMessage}</p>
          </div>
          <span
            className={`h-3 w-3 rounded-full shrink-0 ${
              firebaseStatus === "connected"
                ? "bg-emerald-400"
                : firebaseStatus === "error"
                ? "bg-amber-400"
                : "bg-neutral-500 animate-pulse"
            }`}
          />
        </div>

        <p className="text-xs text-neutral-500">
          Consejo: si en Firestore aún no has creado la base de datos o las reglas piden autenticación, puede aparecer un aviso de permisos hasta activar Firestore en la consola de Firebase.
        </p>
      </div>
    </main>
  );
}

