import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FilePlus, FileText, Monitor, Pencil } from "lucide-react";
import {
  listarEquiposParaAsignar,
  listarFuncionarios,
  obtenerFichaFuncionario,
} from "@/db/consultas";
import { buscarActas } from "@/db/consultas-actas";
import { TablaActas } from "@/components/actas/tabla-actas";
import { DialogoAsignarEquipos } from "@/components/funcionarios/dialogo-asignar-equipos";
import { DialogoCrucePuestos } from "@/components/funcionarios/dialogo-cruce-puestos";
import { DialogoRetiro } from "@/components/funcionarios/dialogo-retiro";
import { Badge } from "@/components/ui/badge";
import { BotonEnlace } from "@/components/boton-enlace";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { ETIQUETAS_TIPO } from "@/lib/etiquetas";
import { formatearFecha } from "@/lib/fechas";

export const metadata: Metadata = { title: "Ficha de funcionario" };
export const dynamic = "force-dynamic";

function describirActivo(a: { activoMarca: string | null; activoModelo: string | null }) {
  return [a.activoMarca, a.activoModelo].filter(Boolean).join(" ");
}

export default async function PaginaFichaFuncionario({
  params,
}: PageProps<"/funcionarios/[id]">) {
  const { id } = await params;
  const idNumerico = Number.parseInt(id, 10);
  const ficha = Number.isNaN(idNumerico) ? null : obtenerFichaFuncionario(idNumerico);
  if (!ficha) notFound();

  const { funcionario, vigentes, historial } = ficha;

  return (
    <div className="space-y-5">
      <header className="rounded-3xl border bg-linear-to-br from-card via-card to-primary/10 p-5 sm:p-7">
        <Link href="/funcionarios" className="inline-flex min-h-8 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">
          <ArrowLeft aria-hidden="true" className="size-4" />
          Volver a Funcionarios
        </Link>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            {funcionario.retirado && <Badge variant="outline" className="mb-2">Retirado</Badge>}
            <h1 className="text-3xl font-semibold tracking-tight wrap-anywhere sm:text-4xl">{funcionario.nombre}</h1>
            <p className="mt-2 text-sm text-muted-foreground wrap-anywhere">
              {[funcionario.cargo, funcionario.ubicacion, funcionario.telefono, funcionario.correo]
                .filter(Boolean)
                .join(" · ") || "Sin datos de contacto"}
            </p>
          </div>
          {!funcionario.retirado && (
            <div className="flex flex-wrap gap-2.5">
              <BotonEnlace href={`/actas/nueva?tipo=entrega&funcionario=${funcionario.id}`}>
                <FilePlus aria-hidden="true" />
                Crear acta de entrega
              </BotonEnlace>
              <BotonEnlace variant="outline" href={`/funcionarios/${funcionario.id}/hoja-de-vida`}>
                <FileText aria-hidden="true" />
                Hoja de vida
              </BotonEnlace>
              <BotonEnlace variant="outline" href={`/funcionarios/${funcionario.id}/editar`}>
                <Pencil aria-hidden="true" />
                Editar
              </BotonEnlace>
            </div>
          )}
        </div>
      </header>

      {!funcionario.retirado && (
        <section aria-labelledby="acciones-asignacion" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4 sm:px-5">
          <h2 id="acciones-asignacion" className="text-sm font-semibold">Acciones de asignación</h2>
          <div className="flex flex-wrap gap-2">
            <DialogoAsignarEquipos
              funcionario={{ id: funcionario.id, nombre: funcionario.nombre }}
              equipos={listarEquiposParaAsignar()}
            />
            <DialogoCrucePuestos
              funcionario={{ id: funcionario.id, nombre: funcionario.nombre }}
              companeros={listarFuncionarios()}
            />
            <DialogoRetiro
              funcionario={{ id: funcionario.id, nombre: funcionario.nombre }}
              equiposVigentes={vigentes.length}
              companeros={listarFuncionarios()}
            />
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex items-center justify-between gap-2">
            <h2 id="equipos-asignados" className="text-base font-semibold">Equipos asignados</h2>
            <Badge variant="secondary" className="h-auto py-1 tabular-nums">
              <Monitor aria-hidden="true" />
              {vigentes.length} {vigentes.length === 1 ? "equipo" : "equipos"}
            </Badge>
          </CardHeader>
          <CardContent>
            {vigentes.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin equipos asignados.</p>
            ) : (
              <ul className="divide-y">
                {vigentes.map((v) => (
                  <li key={v.id} className="py-2.5 text-sm wrap-anywhere first:pt-0 last:pb-0">
                    <Link
                      href={`/activos/${v.activoCodigo}`}
                      className="rounded-sm font-mono font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      {v.activoCodigo}
                    </Link>{" "}
                    <span className="text-muted-foreground">
                      {ETIQUETAS_TIPO[v.activoTipo]} {describirActivo(v)}
                    </span>
                    <p className="text-muted-foreground">
                      Desde {formatearFecha(v.fechaDesde)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-base font-semibold">Historial de asignaciones</h2>
          </CardHeader>
          <CardContent>
            {historial.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin historial.</p>
            ) : (
              <ul className="divide-y">
                {historial.map((h) => (
                  <li key={h.id} className="py-2.5 text-sm wrap-anywhere first:pt-0 last:pb-0">
                    <p className="font-medium">
                      <Link
                        href={`/activos/${h.activoCodigo}`}
                        className="font-mono underline-offset-4 hover:underline"
                      >
                        {h.activoCodigo}
                      </Link>{" "}
                      <span className="font-normal text-muted-foreground">
                        {ETIQUETAS_TIPO[h.activoTipo]}
                      </span>
                    </p>
                    <p className="text-muted-foreground">
                      {formatearFecha(h.fechaDesde)} →{" "}
                      {h.fechaHasta ? formatearFecha(h.fechaHasta) : "hoy"}
                      {h.motivo ? ` · ${h.motivo}` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Actas</h2>
        <TablaActas
          actas={buscarActas({ funcionarioId: funcionario.id })}
          vacio="Sin actas a su nombre."
        />
      </section>
    </div>
  );
}
