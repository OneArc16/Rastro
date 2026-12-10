"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Selector } from "@/components/selector";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TIPOS_ACTA_CORTOS } from "@/lib/actas";
import { formatearFecha } from "@/lib/fechas";

type Filtros = { texto: string; tipo: string; desde: string; hasta: string };

const OPCIONES_TIPO = [
  { valor: "", etiqueta: "Todas" },
  ...Object.entries(TIPOS_ACTA_CORTOS).map(([valor, etiqueta]) => ({ valor, etiqueta })),
];

/** Formulario GET: la búsqueda queda en la dirección y se puede volver a ella. */
export function FiltrosActas({ filtros }: { filtros: Filtros }) {
  const [tipo, setTipo] = useState(filtros.tipo);
  const aplicados = [
    { etiqueta: "Búsqueda", valor: filtros.texto },
    { etiqueta: "Tipo", valor: filtros.tipo ? OPCIONES_TIPO.find(({ valor }) => valor === filtros.tipo)?.etiqueta : "" },
    { etiqueta: "Desde", valor: filtros.desde ? formatearFecha(filtros.desde) : "" },
    { etiqueta: "Hasta", valor: filtros.hasta ? formatearFecha(filtros.hasta) : "" },
  ].filter(({ valor }) => valor);

  return (
    <form method="get" action="/actas" aria-label="Búsqueda y filtros de actas" className="space-y-3 rounded-2xl border bg-card p-3.5 sm:p-5">
      <div className="flex items-end gap-2.5">
        <div className="min-w-0 flex-1 space-y-1.5">
          <Label htmlFor="texto" className="text-xs text-muted-foreground">Buscar actas</Label>
          <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="texto"
              name="texto"
              type="search"
              defaultValue={filtros.texto}
              placeholder="Código, equipo, nombre o texto…"
              className="h-10 pl-9"
            />
          </div>
        </div>
        <Button type="submit" size="lg">Buscar</Button>
      </div>

      <div className="grid grid-cols-2 gap-3 border-t pt-3 sm:grid-cols-3">
        <div className="col-span-2 min-w-0 space-y-1.5 sm:col-span-1">
          <Label htmlFor="tipo" className="text-xs text-muted-foreground">Tipo</Label>
          <Selector
            id="tipo"
            nombre="tipo"
            valor={tipo}
            alCambiar={setTipo}
            opciones={OPCIONES_TIPO}
            className="h-9 w-full"
          />
        </div>
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor="desde" className="text-xs text-muted-foreground">Desde</Label>
          <Input id="desde" name="desde" type="date" defaultValue={filtros.desde} className="h-9 min-w-0" />
        </div>
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor="hasta" className="text-xs text-muted-foreground">Hasta</Label>
          <Input id="hasta" name="hasta" type="date" defaultValue={filtros.hasta} className="h-9 min-w-0" />
        </div>
      </div>

      {aplicados.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t pt-3">
          <ul aria-label="Filtros activos" className="flex min-w-0 flex-wrap gap-2">
            {aplicados.map(({ etiqueta, valor }) => (
              <li key={etiqueta} className="min-w-0 max-w-full rounded-full bg-secondary px-2.5 py-1.5 text-xs font-medium text-secondary-foreground wrap-anywhere">
                {etiqueta}: {valor}
              </li>
            ))}
          </ul>
          <Link href="/actas" className="inline-flex min-h-8 items-center rounded-md px-2 text-xs font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">
            Limpiar filtros
          </Link>
        </div>
      )}
    </form>
  );
}
