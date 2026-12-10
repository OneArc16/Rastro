import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { listarUbicaciones } from "@/db/consultas";
import { DialogoUbicacion } from "@/components/ubicaciones/dialogo-ubicacion";
import { ListaUbicaciones } from "@/components/ubicaciones/lista-ubicaciones";

export const metadata: Metadata = { title: "Ubicaciones" };
export const dynamic = "force-dynamic";

export default function PaginaUbicaciones() {
  const filas = listarUbicaciones();

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4 rounded-3xl border bg-linear-to-br from-card via-card to-primary/10 p-5 sm:p-7">
        <div>
          <p className="mb-3 inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-primary uppercase"><MapPin aria-hidden="true" className="size-4" />Espacios de trabajo</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Ubicaciones</h1>
          <p className="mt-2 text-sm text-muted-foreground">Consulta los funcionarios y equipos compartidos de cada ubicación.</p>
        </div>
        <DialogoUbicacion />
      </header>

      <ListaUbicaciones filas={filas} />
    </div>
  );
}
