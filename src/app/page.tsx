import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Boxes, CalendarDays, Check, CircleAlert, ListChecks, Plus, ShieldCheck, Wrench } from "lucide-react";
import {
  alertasDeGarantia,
  alertasDeMantenimiento,
  resumenInicio,
} from "@/db/consultas";
import { DIAS_AVISO_GARANTIA, DIAS_AVISO_MANTENIMIENTO } from "@/dominio/mantenimientos";
import { Indicador } from "@/components/inicio/indicador";
import { Radar } from "@/components/inicio/radar";
import { ListaPendientes } from "@/components/mantenimientos/lista-pendientes";
import { ETIQUETAS_ESTADO, ETIQUETAS_TIPO } from "@/lib/etiquetas";
import { formatearFecha, hoyIso } from "@/lib/fechas";
import "./inicio.css";

export const dynamic = "force-dynamic";

function Encabezado({ hoy }: { hoy: string }) {
  const fecha = new Intl.DateTimeFormat("es-CO", { dateStyle: "full", timeZone: "UTC" })
    .format(new Date(`${hoy}T00:00:00Z`));

  return (
    <header className="dashboard-hero relative isolate overflow-hidden rounded-3xl px-5 py-6 text-white sm:px-7 sm:py-7 xl:px-9 xl:py-9">
      <Radar />
      <div className="relative max-w-xl">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-sky-100">
          <CalendarDays aria-hidden="true" className="size-3.5" />
          <time dateTime={hoy} className="first-letter:uppercase">{fecha}</time>
        </p>
        <h1 className="text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.06] font-semibold tracking-[-0.05em]">
          Resumen del inventario
        </h1>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-sky-100/90 sm:text-base">
          Consulta los equipos disponibles y mantén al día sus mantenimientos y garantías.
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-6">
          <Link href="/inventario" className="dashboard-action bg-white text-slate-950 hover:bg-sky-50">
            Ver inventario
            <ArrowRight aria-hidden="true" className="dashboard-arrow size-4" />
          </Link>
          <Link href="/activos/nuevo" className="dashboard-action border-white/25 bg-white/10 text-white hover:bg-white/20">
            <Plus aria-hidden="true" className="size-4" />
            Nuevo activo
          </Link>
        </div>
      </div>
    </header>
  );
}

function Bloque({
  titulo,
  icono: Icono,
  detalle,
  enlace,
  children,
}: {
  titulo: string;
  icono: typeof Boxes;
  detalle?: string;
  enlace?: { href: string; texto: string };
  children: ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-2xl border bg-card p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-secondary text-secondary-foreground">
          <Icono aria-hidden="true" className="size-[1.125rem]" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[0.9375rem] leading-snug font-semibold">{titulo}</h3>
          {detalle && <p className="mt-0.5 text-xs text-muted-foreground">{detalle}</p>}
        </div>
        {enlace && (
          <Link href={enlace.href} className="dashboard-panel-link inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-md text-xs font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">
            {enlace.texto}
            <ArrowRight aria-hidden="true" className="dashboard-arrow size-3.5" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

function SinPendientes({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-2.5 rounded-xl border border-dashed px-3 py-3.5 text-sm text-muted-foreground">
      <Check aria-hidden="true" className="size-4 shrink-0 text-success" />
      {children}
    </p>
  );
}

function ListaConteos({
  filas,
  totalActivos,
}: {
  filas: Array<{ clave: string; etiqueta: string; total: number }>;
  totalActivos: number;
}) {
  if (filas.length === 0) {
    return <p className="text-sm text-muted-foreground">Todavía no hay activos registrados.</p>;
  }

  return (
    <ul className="space-y-3.5">
      {filas.map((fila) => (
        <li key={fila.clave}>
          <div className="mb-1.5 flex justify-between gap-3 text-sm">
            <span>{fila.etiqueta}</span>
            <span className="font-medium tabular-nums">{fila.total}</span>
          </div>
          <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-primary/75"
              style={{ width: `${totalActivos > 0 ? (fila.total / totalActivos) * 100 : 0}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function PaginaInicio() {
  const hoy = hoyIso();
  const resumen = resumenInicio();
  const { vencidos, proximos } = alertasDeMantenimiento(hoy);
  const garantias = alertasDeGarantia(hoy);

  return (
    <div className="dashboard space-y-6 sm:space-y-7">
      <Encabezado hoy={hoy} />

      <dl aria-label="Indicadores del inventario" className="dashboard-metrics grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Indicador titulo="Activos registrados" valor={resumen.totalActivos} icono="activos" tono="marca" />
        <Indicador titulo="Activos disponibles" valor={resumen.disponibles.length} icono="disponibles" tono="exito" />
        <Indicador titulo="Mantenimientos vencidos" valor={vencidos.length} icono="vencidos" tono={vencidos.length > 0 ? "alerta" : "neutro"} />
        <Indicador titulo="Garantías por vencer" valor={garantias.length} icono="garantias" tono={garantias.length > 0 ? "aviso" : "neutro"} />
      </dl>

      <section className="dashboard-section space-y-3" aria-labelledby="seguimiento">
        <div>
          <h2 id="seguimiento" className="text-xl font-semibold tracking-tight">Seguimiento</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Plazos y equipos que requieren tu atención.</p>
        </div>
        <div className="grid grid-cols-1 items-start gap-3 sm:gap-4 lg:grid-cols-2">
          <Bloque titulo="Mantenimientos vencidos" icono={CircleAlert} enlace={{ href: "/mantenimientos", texto: "Registrar" }}>
            {vencidos.length === 0 ? (
              <SinPendientes>Ningún mantenimiento vencido.</SinPendientes>
            ) : (
              <ListaPendientes pendientes={vencidos} hoy={hoy} vacio="Ninguno vencido." />
            )}
          </Bloque>

          <Bloque titulo="Mantenimientos próximos" detalle={`Próximos ${DIAS_AVISO_MANTENIMIENTO} días`} icono={Wrench}>
            {proximos.length === 0 ? (
              <SinPendientes>No hay mantenimientos en este período.</SinPendientes>
            ) : (
              <ListaPendientes pendientes={proximos} hoy={hoy} vacio="Ninguno en los próximos días." />
            )}
          </Bloque>

          <Bloque titulo="Garantías por vencer" detalle={`Próximos ${DIAS_AVISO_GARANTIA} días`} icono={ShieldCheck}>
            {garantias.length === 0 ? (
              <SinPendientes>No hay garantías próximas a vencer.</SinPendientes>
            ) : (
              <ul className="divide-y">
                {garantias.map((g) => (
                  <li key={g.id} className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-2 text-sm">
                    <span>
                      <Link href={`/activos/${g.codigo}`} className="font-mono font-medium underline-offset-4 hover:underline">
                        {g.codigo}
                      </Link>{" "}
                      <span className="text-muted-foreground">{ETIQUETAS_TIPO[g.tipo]}</span>
                    </span>
                    <span>{formatearFecha(g.garantiaHasta)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Bloque>

          <Bloque titulo="Activos disponibles" icono={Boxes} enlace={{ href: "/inventario", texto: "Ver inventario" }}>
            {resumen.disponibles.length === 0 ? (
              <p className="text-sm text-muted-foreground">No hay activos operativos sin asignar.</p>
            ) : (
              <ul className="divide-y">
                {resumen.disponibles.map((a) => (
                  <li key={a.id} className="py-2 text-sm">
                    <Link href={`/activos/${a.codigo}`} className="font-mono font-medium underline-offset-4 hover:underline">
                      {a.codigo}
                    </Link>{" "}
                    <span className="text-muted-foreground">
                      {[ETIQUETAS_TIPO[a.tipo], a.marca, a.modelo].filter(Boolean).join(" · ")}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Bloque>
        </div>
      </section>

      <section className="dashboard-section space-y-3" aria-labelledby="distribucion">
        <h2 id="distribucion" className="text-xl font-semibold tracking-tight">Distribución de activos</h2>
        <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2">
          <Bloque titulo="Por tipo de equipo" icono={Boxes}>
            <ListaConteos
              totalActivos={resumen.totalActivos}
              filas={resumen.porTipo.map((f) => ({ clave: f.tipo, etiqueta: ETIQUETAS_TIPO[f.tipo], total: f.total }))}
            />
          </Bloque>
          <Bloque titulo="Por estado" icono={ListChecks}>
            <ListaConteos
              totalActivos={resumen.totalActivos}
              filas={resumen.porEstado.map((f) => ({ clave: f.estado, etiqueta: ETIQUETAS_ESTADO[f.estado], total: f.total }))}
            />
          </Bloque>
        </div>
      </section>
    </div>
  );
}
