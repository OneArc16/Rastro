"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { MapPin, Monitor, Pencil, Phone, Search, UserRound } from "lucide-react";
import { BotonEnlace } from "@/components/boton-enlace";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { filtrarFuncionarios } from "./filtrar-funcionarios";

type FilaFuncionario = {
  id: number;
  nombre: string;
  cargo: string | null;
  ubicacion: string | null;
  telefono: string | null;
  equiposVigentes: number;
};

export function ListaFuncionarios({ filas }: { filas: FilaFuncionario[] }) {
  const [busqueda, setBusqueda] = useState("");
  const entrada = useRef<HTMLInputElement>(null);
  const consulta = busqueda.trim();
  const visibles = filtrarFuncionarios(filas, consulta);

  return (
    <div className="space-y-4">
      <section aria-label="Buscar funcionarios" className="space-y-2.5 rounded-2xl border bg-card p-3.5 sm:p-5">
        <Label htmlFor="busqueda-funcionarios" className="text-xs text-muted-foreground">Buscar funcionarios</Label>
        <div className="relative">
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="busqueda-funcionarios"
            ref={entrada}
            type="search"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
            placeholder="Nombre, cargo, ubicación o teléfono…"
            className="h-10 pl-9"
          />
        </div>
        <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
          <p aria-live="polite" aria-atomic="true" className="text-sm font-medium text-muted-foreground">
            {consulta ? `${visibles.length} de ${filas.length}` : filas.length} {filas.length === 1 ? "funcionario" : "funcionarios"}
          </p>
          {busqueda && (
            <Button
              size="sm"
              variant="ghost"
              className="text-primary"
              onClick={() => {
                setBusqueda("");
                entrada.current?.focus();
              }}
            >
              Limpiar búsqueda
            </Button>
          )}
        </div>
      </section>

      {visibles.length === 0 ? (
        <p className="rounded-2xl border bg-card px-4 py-8 text-center text-sm text-muted-foreground wrap-anywhere">
          {consulta ? `Ningún funcionario coincide con «${consulta}».` : "Todavía no hay funcionarios registrados."}
        </p>
      ) : (
        <ul aria-label="Funcionarios" className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
          {visibles.map((funcionario) => (
            <li key={funcionario.id} className="flex min-w-0 flex-col gap-4 rounded-2xl border bg-card p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <UserRound aria-hidden="true" className="size-5" />
                </span>
                <div className="min-w-0 space-y-0.5">
                  <h2 className="text-sm font-semibold wrap-anywhere sm:text-base">
                    <Link
                      href={`/funcionarios/${funcionario.id}`}
                      className="rounded-sm text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      {funcionario.nombre}
                    </Link>
                  </h2>
                  <p className="text-xs text-muted-foreground wrap-anywhere">{funcionario.cargo ?? "Sin cargo registrado"}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                <p className="flex min-w-0 items-start gap-1.5 wrap-anywhere">
                  <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  <span className="sr-only">Ubicación: </span>{funcionario.ubicacion ?? "Sin ubicación"}
                </p>
                <p className="flex min-w-0 items-start gap-1.5 wrap-anywhere">
                  <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  <span className="sr-only">Teléfono: </span>{funcionario.telefono ?? "Sin teléfono"}
                </p>
              </div>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                <Badge variant={funcionario.equiposVigentes > 0 ? "secondary" : "outline"} className="h-auto py-1 tabular-nums">
                  <Monitor aria-hidden="true" />
                  {funcionario.equiposVigentes} {funcionario.equiposVigentes === 1 ? "equipo asignado" : "equipos asignados"}
                </Badge>
                <BotonEnlace variant="outline" size="sm" href={`/funcionarios/${funcionario.id}/editar`}>
                  <Pencil aria-hidden="true" />
                  Editar
                </BotonEnlace>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
