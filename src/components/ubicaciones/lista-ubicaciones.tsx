"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { MapPin, Monitor, Search, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DialogoUbicacion } from "@/components/ubicaciones/dialogo-ubicacion";
import { ETIQUETAS_TIPO } from "@/lib/etiquetas";
import { filtrarUbicaciones } from "./filtrar-ubicaciones";

type FilaUbicacion = {
  id: number;
  nombre: string;
  funcionarios: { id: number; nombre: string }[];
  equiposCompartidos: { codigo: string; tipo: keyof typeof ETIQUETAS_TIPO }[];
};

export function ListaUbicaciones({ filas }: { filas: FilaUbicacion[] }) {
  const [busqueda, setBusqueda] = useState("");
  const entrada = useRef<HTMLInputElement>(null);
  const consulta = busqueda.trim();
  const visibles = filtrarUbicaciones(filas, consulta);

  return (
    <div className="space-y-4">
      <section aria-label="Buscar ubicaciones" className="space-y-2.5 rounded-2xl border bg-card p-3.5 sm:p-5">
        <Label htmlFor="busqueda-ubicaciones" className="text-xs text-muted-foreground">Buscar ubicaciones</Label>
        <div className="relative">
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input id="busqueda-ubicaciones" ref={entrada} type="search" value={busqueda} onChange={(evento) => setBusqueda(evento.target.value)} placeholder="Ubicación, funcionario o código de equipo…" className="h-10 pl-9" />
        </div>
        <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
          <p aria-live="polite" aria-atomic="true" className="text-sm font-medium text-muted-foreground">
            {consulta ? `${visibles.length} de ${filas.length}` : filas.length} {filas.length === 1 ? "ubicación" : "ubicaciones"}
          </p>
          {busqueda && <Button size="sm" variant="ghost" className="text-primary" onClick={() => { setBusqueda(""); entrada.current?.focus(); }}>Limpiar búsqueda</Button>}
        </div>
      </section>

      {visibles.length === 0 ? (
        <p className="rounded-2xl border bg-card px-4 py-8 text-center text-sm text-muted-foreground wrap-anywhere">
          {consulta ? `Ninguna ubicación coincide con «${consulta}».` : "Todavía no hay ubicaciones registradas."}
        </p>
      ) : (
        <ul aria-label="Ubicaciones" className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
          {visibles.map((ubicacion) => (
            <li key={ubicacion.id} className="min-w-0 rounded-2xl border bg-card p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><MapPin aria-hidden="true" className="size-5" /></span>
                <h2 className="min-w-0 flex-1 pt-2 text-base font-semibold wrap-anywhere">{ubicacion.nombre}</h2>
                <DialogoUbicacion ubicacion={{ id: ubicacion.id, nombre: ubicacion.nombre }} />
              </div>
              <div className="mt-4 space-y-4 border-t pt-4 text-sm">
                <section aria-label={`Funcionarios de ${ubicacion.nombre}`}>
                  <h3 className="mb-2 flex items-center gap-2 font-semibold"><Users aria-hidden="true" className="size-4 text-primary" />Funcionarios <span className="text-xs font-medium text-muted-foreground">({ubicacion.funcionarios.length})</span></h3>
                  {ubicacion.funcionarios.length === 0 ? <p className="text-muted-foreground">Sin funcionarios.</p> : (
                    <ul className="space-y-1.5">{ubicacion.funcionarios.map((f) => (
                      <li key={f.id} className="wrap-anywhere"><Link href={`/funcionarios/${f.id}`} className="rounded-sm text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">{f.nombre}</Link></li>
                    ))}</ul>
                  )}
                </section>
                <section aria-label={`Equipos compartidos de ${ubicacion.nombre}`} className="border-t pt-4">
                  <h3 className="mb-2 flex items-center gap-2 font-semibold"><Monitor aria-hidden="true" className="size-4 text-primary" />Equipos compartidos <span className="text-xs font-medium text-muted-foreground">({ubicacion.equiposCompartidos.length})</span></h3>
                  {ubicacion.equiposCompartidos.length === 0 ? <p className="text-muted-foreground">Sin equipos compartidos.</p> : (
                    <ul className="space-y-1.5">{ubicacion.equiposCompartidos.map((e) => (
                      <li key={e.codigo} className="wrap-anywhere"><Link href={`/activos/${encodeURIComponent(e.codigo)}`} className="rounded-sm font-mono font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">{e.codigo}</Link>{" "}<span className="text-muted-foreground">{ETIQUETAS_TIPO[e.tipo]}</span></li>
                    ))}</ul>
                  )}
                </section>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
