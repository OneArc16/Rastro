import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, Check, CircleAlert, Wrench } from "lucide-react";
import {
  alertasDeMantenimiento,
  listarActivosParaMantenimiento,
  listarMantenimientos,
} from "@/db/consultas";
import { DIAS_AVISO_MANTENIMIENTO, type Pendiente } from "@/dominio/mantenimientos";
import { DialogoMantenimiento } from "@/components/mantenimientos/dialogo-mantenimiento";
import { ListaPendientes } from "@/components/mantenimientos/lista-pendientes";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ETIQUETAS_MANTENIMIENTO, ETIQUETAS_TIPO } from "@/lib/etiquetas";
import { formatearFecha, hoyIso } from "@/lib/fechas";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Mantenimientos" };
export const dynamic = "force-dynamic";

function PanelPendientes({
  grupo,
  pendientes,
  hoy,
}: {
  grupo: "vencidos" | "proximos";
  pendientes: Pendiente[];
  hoy: string;
}) {
  const vencidos = grupo === "vencidos";
  const hayPendientes = pendientes.length > 0;
  const urgente = vencidos && hayPendientes;
  const Icono = vencidos ? CircleAlert : CalendarClock;
  const vacio = vencidos ? "No hay mantenimientos vencidos." : "No hay mantenimientos próximos.";

  return (
    <section aria-labelledby={grupo} className={cn("min-w-0 rounded-2xl border bg-card", urgente && "border-destructive/35")}>
      <header className={cn("flex flex-wrap items-center gap-3 rounded-t-2xl border-b p-4 sm:px-5", urgente && "border-destructive/20 bg-destructive/5")}>
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", urgente ? "bg-destructive/10 text-destructive" : "bg-secondary text-secondary-foreground")}>
          <Icono aria-hidden="true" className="size-[1.125rem]" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id={grupo} className="text-base font-semibold">{vencidos ? "Vencidos" : "Próximos"}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {vencidos ? "Equipos que ya pasaron su fecha límite." : `Vencen en los próximos ${DIAS_AVISO_MANTENIMIENTO} días.`}
          </p>
        </div>
        <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums", urgente ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground")}>
          {pendientes.length} {pendientes.length === 1 ? "pendiente" : "pendientes"}
        </span>
      </header>
      <div className="px-4 py-2 sm:px-5">
        {hayPendientes ? (
          <ListaPendientes pendientes={pendientes} hoy={hoy} vacio={vacio} conRegistro />
        ) : (
          <p className="my-2 flex items-center gap-2.5 rounded-xl border border-dashed px-3 py-3.5 text-sm text-muted-foreground">
            <Check aria-hidden="true" className="size-4 shrink-0 text-success" />
            {vacio}
          </p>
        )}
      </div>
    </section>
  );
}

export default function PaginaMantenimientos() {
  const hoy = hoyIso();
  const { vencidos, proximos } = alertasDeMantenimiento(hoy);
  const filas = listarMantenimientos();
  const opcionesActivos = listarActivosParaMantenimiento().map((a) => ({
    valor: String(a.id),
    etiqueta: [a.codigo, ETIQUETAS_TIPO[a.tipo], a.marca, a.modelo].filter(Boolean).join(" · "),
  }));

  return (
    <div className="space-y-5 sm:space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 rounded-3xl border bg-linear-to-br from-card via-card to-primary/10 p-5 sm:p-7">
        <div>
          <p className="mb-3 inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-primary uppercase">
            <Wrench aria-hidden="true" className="size-4" />
            Seguimiento de equipos
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Mantenimientos</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Revisa los plazos pendientes y registra los trabajos realizados en tus equipos.
          </p>
        </div>
        <DialogoMantenimiento activos={opcionesActivos} varianteDisparador="default" />
      </header>

      <div className="grid grid-cols-1 items-start gap-3 sm:gap-4 lg:grid-cols-2">
        <PanelPendientes grupo="vencidos" pendientes={vencidos} hoy={hoy} />
        <PanelPendientes grupo="proximos" pendientes={proximos} hoy={hoy} />
      </div>

      <section aria-labelledby="historial-mantenimientos" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <div>
            <h2 id="historial-mantenimientos" className="text-xl font-semibold tracking-tight">Historial</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">Mantenimientos registrados, del más reciente al más antiguo.</p>
          </div>
          <span className="rounded-full border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground tabular-nums">
            {filas.length} {filas.length === 1 ? "registro" : "registros"}
          </span>
        </div>

        <div className="overflow-hidden rounded-2xl border bg-card">
          {filas.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">Todavía no hay mantenimientos registrados.</p>
          ) : (
            <Table aria-labelledby="historial-mantenimientos" className="table-fixed sm:table-auto">
              <TableHeader className="bg-muted/55">
                <TableRow>
                  <TableHead scope="col" className="w-[29%] px-2.5 text-xs font-semibold text-muted-foreground sm:w-auto sm:px-4">Fecha</TableHead>
                  <TableHead scope="col" className="w-[40%] px-2.5 text-xs font-semibold text-muted-foreground sm:w-auto sm:px-4">Activo</TableHead>
                  <TableHead scope="col" className="w-[31%] px-2.5 text-xs font-semibold text-muted-foreground sm:w-auto sm:px-4">Tipo</TableHead>
                  <TableHead scope="col" className="hidden px-4 text-xs font-semibold text-muted-foreground sm:table-cell">Próxima fecha</TableHead>
                  <TableHead scope="col" className="hidden px-4 text-xs font-semibold text-muted-foreground lg:table-cell">Observación</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filas.map((mantenimiento) => {
                  const nombre = [mantenimiento.activoMarca, mantenimiento.activoModelo].filter(Boolean).join(" ");
                  return (
                    <TableRow key={mantenimiento.id}>
                      <TableCell className="px-2.5 py-3 text-xs tabular-nums sm:px-4 sm:text-sm">
                        <time dateTime={mantenimiento.fecha}>{formatearFecha(mantenimiento.fecha)}</time>
                      </TableCell>
                      <TableCell className="px-2.5 py-3 wrap-anywhere whitespace-normal sm:px-4">
                        <Link
                          href={`/activos/${encodeURIComponent(mantenimiento.activoCodigo)}`}
                          className="rounded-sm font-mono text-xs font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring sm:text-sm"
                        >
                          {mantenimiento.activoCodigo}
                        </Link>
                        {nombre && <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{nombre}</p>}
                      </TableCell>
                      <TableCell className="px-2.5 py-3 sm:px-4">
                        <Badge className="h-auto max-w-full px-1.5 leading-snug whitespace-normal sm:px-2" variant={mantenimiento.tipo === "preventivo" ? "default" : "secondary"}>
                          {ETIQUETAS_MANTENIMIENTO[mantenimiento.tipo]}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden px-4 py-3 tabular-nums sm:table-cell">
                        {mantenimiento.proximaFecha ? (
                          <time dateTime={mantenimiento.proximaFecha}>{formatearFecha(mantenimiento.proximaFecha)}</time>
                        ) : "—"}
                      </TableCell>
                      <TableCell className="hidden px-4 py-3 wrap-anywhere whitespace-normal text-muted-foreground lg:table-cell">
                        {mantenimiento.observacion ?? "—"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </div>
      </section>
    </div>
  );
}
