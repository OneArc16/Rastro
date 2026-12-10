"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, X } from "lucide-react";
import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  filterFn_equalsString,
  flexRender,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import type { FilaInventario } from "@/db/consultas";
import { filtrarInventario } from "./filtrar-inventario";
import { ETIQUETAS_ESTADO, ETIQUETAS_TIPO, VARIANTE_ESTADO } from "@/lib/etiquetas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { opcionesDesde, Selector, type Opcion } from "@/components/selector";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const TODOS = "todos";
const DISPONIBILIDADES = [
  { valor: "disponible", etiqueta: "Disponible" },
  { valor: "asignado", etiqueta: "Asignado" },
];
const TIPOS = opcionesDesde(ETIQUETAS_TIPO);
const ESTADOS = opcionesDesde(ETIQUETAS_ESTADO);

const COLUMNAS_MOVIL: Record<string, string | undefined> = {
  codigo: "w-[32%] lg:w-auto",
  estado: "w-[30%] lg:w-auto",
  ubicacion: "w-[38%] lg:w-auto",
};

function claseColumna(id: string) {
  return COLUMNAS_MOVIL[id] ?? "hidden lg:table-cell";
}

const features = tableFeatures({
  columnFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: {
    equalsString: filterFn_equalsString,
  },
});

const columna = createColumnHelper<typeof features, FilaInventario>();

const columnas = columna.columns([
  columna.accessor("codigo", {
    header: "Código",
    cell: (info) => (
      <div>
        <Link
          href={`/activos/${info.getValue()}`}
          className="rounded-sm font-mono text-xs font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring sm:text-sm"
        >
          {info.getValue()}
        </Link>
        <p className="mt-0.5 text-[0.6875rem] leading-tight text-muted-foreground lg:hidden">
          {ETIQUETAS_TIPO[info.row.original.tipo]}
        </p>
      </div>
    ),
  }),
  columna.accessor("tipo", {
    header: "Tipo",
    filterFn: "equalsString",
    cell: (info) => ETIQUETAS_TIPO[info.getValue()],
  }),
  columna.accessor((fila) => [fila.marca, fila.modelo].filter(Boolean).join(" "), {
    id: "marcaModelo",
    header: "Marca / Modelo",
    cell: (info) => info.getValue() || "—",
  }),
  columna.accessor("estado", {
    header: "Estado",
    filterFn: "equalsString",
    cell: (info) => (
      <Badge className="h-auto max-w-full break-normal whitespace-normal leading-snug lg:whitespace-nowrap" variant={VARIANTE_ESTADO[info.getValue()]}>
        {ETIQUETAS_ESTADO[info.getValue()]}
      </Badge>
    ),
  }),
  columna.accessor((fila) => fila.responsable ?? fila.ubicacionAsignada ?? "", {
    id: "asignadoA",
    header: "Asignado a",
    filterFn: "equalsString",
    cell: (info) =>
      info.getValue() || <span className="text-muted-foreground">Disponible</span>,
  }),
  columna.accessor((fila) => fila.ubicacion ?? "", {
    id: "ubicacion",
    header: "Ubicación",
    filterFn: "equalsString",
    cell: (info) => info.getValue() || "—",
  }),
  columna.accessor((fila) => (fila.disponible ? "disponible" : "asignado"), {
    id: "disponibilidad",
    header: "Disponibilidad",
    filterFn: "equalsString",
    cell: (info) =>
      info.getValue() === "disponible" ? (
        <Badge variant="success">Disponible</Badge>
      ) : (
        <Badge variant="secondary">Asignado</Badge>
      ),
  }),
]);

function FiltroSelect({
  id,
  etiqueta,
  valor,
  alCambiar,
  opciones,
}: {
  id: string;
  etiqueta: string;
  valor: string;
  alCambiar: (valor: string) => void;
  opciones: Opcion[];
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={`filtro-${id}`} className="text-xs text-muted-foreground">{etiqueta}</Label>
      <Selector
        id={`filtro-${id}`}
        className="h-9 w-full min-w-0 bg-card [&_[data-slot=select-value]]:min-w-0"
        opciones={[{ valor: TODOS, etiqueta: "Todos" }, ...opciones]}
        valor={valor}
        alCambiar={(v) => alCambiar(v || TODOS)}
      />
    </div>
  );
}

export function TablaInventario({ datos }: { datos: FilaInventario[] }) {
  const [busqueda, setBusqueda] = useState("");
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);
  const [filtroTipo, setFiltroTipo] = useState(TODOS);
  const [filtroEstado, setFiltroEstado] = useState(TODOS);
  const [filtroUbicacion, setFiltroUbicacion] = useState(TODOS);
  const [filtroResponsable, setFiltroResponsable] = useState(TODOS);
  const [filtroDisponibilidad, setFiltroDisponibilidad] = useState(TODOS);

  const ubicacionesUnicas = useMemo(
    () =>
      [...new Set(datos.map((f) => f.ubicacion).filter((u): u is string => !!u))].sort(),
    [datos],
  );
  const responsablesUnicos = useMemo(
    () =>
      [
        ...new Set(datos.map((f) => f.responsable).filter((r): r is string => !!r)),
      ].sort(),
    [datos],
  );

  const columnFilters = useMemo(() => {
    const filtros: Array<{ id: string; value: string }> = [];
    if (filtroTipo !== TODOS) filtros.push({ id: "tipo", value: filtroTipo });
    if (filtroEstado !== TODOS) filtros.push({ id: "estado", value: filtroEstado });
    if (filtroUbicacion !== TODOS)
      filtros.push({ id: "ubicacion", value: filtroUbicacion });
    if (filtroResponsable !== TODOS)
      filtros.push({ id: "asignadoA", value: filtroResponsable });
    if (filtroDisponibilidad !== TODOS)
      filtros.push({ id: "disponibilidad", value: filtroDisponibilidad });
    return filtros;
  }, [filtroTipo, filtroEstado, filtroUbicacion, filtroResponsable, filtroDisponibilidad]);

  const filtradosPorTexto = useMemo(() => filtrarInventario(datos, busqueda), [datos, busqueda]);

  const tabla = useTable({
    features,
    columns: columnas,
    data: filtradosPorTexto,
    state: { columnFilters },
  });

  const filas = tabla.getRowModel().rows;
  const selectores = [
    { id: "tipo", etiqueta: "Tipo", valor: filtroTipo, alCambiar: setFiltroTipo, opciones: TIPOS },
    { id: "estado", etiqueta: "Estado", valor: filtroEstado, alCambiar: setFiltroEstado, opciones: ESTADOS },
    { id: "ubicacion", etiqueta: "Ubicación", valor: filtroUbicacion, alCambiar: setFiltroUbicacion, opciones: ubicacionesUnicas.map((u) => ({ valor: u, etiqueta: u })) },
    { id: "responsable", etiqueta: "Responsable", valor: filtroResponsable, alCambiar: setFiltroResponsable, opciones: responsablesUnicos.map((r) => ({ valor: r, etiqueta: r })) },
    { id: "disponibilidad", etiqueta: "Disponibilidad", valor: filtroDisponibilidad, alCambiar: setFiltroDisponibilidad, opciones: DISPONIBILIDADES },
  ];
  const filtrosActivos = selectores
    .filter(({ valor }) => valor !== TODOS)
    .map(({ id, etiqueta, valor, opciones, alCambiar }) => ({
      id,
      etiqueta,
      valor: opciones.find((opcion) => opcion.valor === valor)?.etiqueta ?? valor,
      quitar: () => alCambiar(TODOS),
    }));
  if (busqueda.trim()) {
    filtrosActivos.unshift({ id: "busqueda", etiqueta: "Búsqueda", valor: busqueda.trim(), quitar: () => setBusqueda("") });
  }

  return (
    <div className="space-y-4">
      <section aria-label="Búsqueda y filtros" className="space-y-3 rounded-2xl border bg-card p-3.5 sm:p-5">
        <div className="flex flex-wrap items-end gap-2.5">
          <div className="min-w-36 flex-1 space-y-1.5">
            <Label htmlFor="busqueda" className="text-xs text-muted-foreground">Buscar equipos</Label>
            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="busqueda"
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Código, marca, serial…"
                className="h-10 pl-9"
              />
            </div>
          </div>
          <Button
            variant="outline"
            size="lg"
            className="lg:hidden"
            aria-expanded={filtrosAbiertos}
            aria-controls="filtros-inventario"
            onClick={() => setFiltrosAbiertos((abiertos) => !abiertos)}
          >
            <SlidersHorizontal aria-hidden="true" />
            Filtros
          </Button>
        </div>
        <div id="filtros-inventario" className={cn("grid-cols-2 gap-3 border-t pt-3 sm:grid-cols-3 lg:grid lg:grid-cols-5", filtrosAbiertos ? "grid" : "hidden")}>
          {selectores.map((selector) => <FiltroSelect key={selector.id} {...selector} />)}
        </div>
        {filtrosActivos.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-t pt-3" aria-label="Filtros activos" role="group">
            {filtrosActivos.map(({ id, etiqueta, valor, quitar }) => (
              <button
                key={id}
                type="button"
                aria-label={`Quitar filtro: ${etiqueta}`}
                onClick={quitar}
                title={`${etiqueta}: ${valor}`}
                className="inline-flex min-h-8 max-w-full items-center gap-1.5 rounded-full bg-secondary px-2.5 text-xs font-medium text-secondary-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span className="truncate">{etiqueta}: {valor}</span>
                <X aria-hidden="true" className="size-3.5 shrink-0" />
              </button>
            ))}
            <Button
              variant="ghost"
              size="sm"
              className="text-primary"
              onClick={() => {
                setBusqueda("");
                selectores.forEach(({ alCambiar }) => alCambiar(TODOS));
              }}
            >
              Limpiar filtros
            </Button>
          </div>
        )}
      </section>

      <div className="overflow-hidden rounded-2xl border bg-card">
        <p aria-live="polite" aria-atomic="true" className="border-b px-3 py-3 text-sm font-medium text-muted-foreground sm:px-4">
          {filas.length} de {datos.length} activos
        </p>
        {filas.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            {datos.length === 0 ? "Todavía no hay activos registrados." : "Sin resultados con los filtros actuales."}
          </p>
        ) : (
          <Table aria-label="Equipos del inventario" className="table-fixed lg:table-auto">
            <TableHeader className="bg-muted/55">
              {tabla.getHeaderGroups().map((grupo) => (
                <TableRow key={grupo.id}>
                  {grupo.headers.map((encabezado) => (
                    <TableHead key={encabezado.id} scope="col" className={cn("px-3 text-xs font-semibold text-muted-foreground sm:px-4", claseColumna(encabezado.column.id))}>
                      {encabezado.isPlaceholder
                        ? null
                        : flexRender(
                            encabezado.column.columnDef.header,
                            encabezado.getContext(),
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {filas.map((fila) => (
                <TableRow key={fila.id}>
                  {fila.getAllCells().map((celda) => (
                    <TableCell key={celda.id} className={cn("px-3 py-2.5 wrap-anywhere whitespace-normal sm:px-4 lg:whitespace-nowrap", claseColumna(celda.column.id))}>
                      {flexRender(celda.column.columnDef.cell, celda.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
