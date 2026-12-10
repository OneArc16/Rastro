import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, Pencil, Plus } from "lucide-react";
import {
  listarActivosAsignados,
  listarDestinos,
  obtenerFichaActivo,
  ubicacionActualDeActivo,
} from "@/db/consultas";
import { buscarActas } from "@/db/consultas-actas";
import { AccionesActivo } from "@/components/activos/acciones-activo";
import { TablaActas } from "@/components/actas/tabla-actas";
import { DetalleSpecs } from "@/components/activos/detalle-specs";
import { EtiquetaQr } from "@/components/etiquetas/etiqueta-qr";
import { Badge } from "@/components/ui/badge";
import { BotonEnlace } from "@/components/boton-enlace";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ETIQUETAS_ESTADO,
  ETIQUETAS_MANTENIMIENTO,
  ETIQUETAS_TIPO,
  VARIANTE_ESTADO,
} from "@/lib/etiquetas";
import { formatearFecha } from "@/lib/fechas";
import { formatearPesos } from "@/lib/moneda";
import { obtenerUrlBase } from "@/lib/url-base-servidor";

export const metadata: Metadata = { title: "Ficha de activo" };
export const dynamic = "force-dynamic";

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex justify-between gap-4 py-2.5 text-sm">
      <dt className="text-muted-foreground">{etiqueta}</dt>
      <dd className="min-w-0 text-right font-medium wrap-anywhere">{valor}</dd>
    </div>
  );
}

export default async function PaginaFichaActivo({
  params,
}: PageProps<"/activos/[codigo]">) {
  const { codigo } = await params;
  const ficha = obtenerFichaActivo(decodeURIComponent(codigo));
  if (!ficha) notFound();

  const { activo, historial, mantenimientos, asignacionVigente } = ficha;
  const { base, configurada } = await obtenerUrlBase();
  const nombreEquipo = [activo.marca, activo.modelo].filter(Boolean).join(" ");

  return (
    <div className="space-y-5">
      <header className="rounded-3xl border bg-linear-to-br from-card via-card to-primary/10 p-5 sm:p-7">
        <Link href="/inventario" className="inline-flex min-h-8 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">
          <ArrowLeft aria-hidden="true" className="size-4" />
          Volver al inventario
        </Link>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-2.5 flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{ETIQUETAS_TIPO[activo.tipo]}</Badge>
              <Badge variant={VARIANTE_ESTADO[activo.estado]}>{ETIQUETAS_ESTADO[activo.estado]}</Badge>
            </div>
            <h1 className="font-mono text-3xl font-semibold tracking-tight wrap-anywhere sm:text-4xl">{activo.codigo}</h1>
            {nombreEquipo && <p className="mt-2 text-sm text-muted-foreground wrap-anywhere">{nombreEquipo}</p>}
          </div>
          <div className="flex flex-wrap gap-2.5">
            {activo.estado !== "dado_de_baja" && (
              <BotonEnlace href={`/activos/${activo.codigo}/editar`}>
                <Pencil aria-hidden="true" />
                Editar
              </BotonEnlace>
            )}
            <BotonEnlace variant="outline" href={`/activos/nuevo?tipo=${activo.tipo}`}>
              <Plus aria-hidden="true" />
              Nuevo activo
            </BotonEnlace>
            {activo.estado !== "dado_de_baja" && (
              <BotonEnlace variant="outline" href={`/actas/nueva?tipo=egreso&activo=${activo.id}`}>
                <FileText aria-hidden="true" />
                Acta de egreso
              </BotonEnlace>
            )}
            <BotonEnlace variant="outline" href={`/actas/nueva?tipo=baja&activo=${activo.id}`}>
              <FileText aria-hidden="true" />
              Acta de baja
            </BotonEnlace>
          </div>
        </div>
      </header>

      <AccionesActivo
        activo={{ id: activo.id, codigo: activo.codigo }}
        dadoDeBaja={activo.estado === "dado_de_baja"}
        tieneVigente={asignacionVigente !== null}
        destinos={listarDestinos()}
        asignados={listarActivosAsignados()}
        ubicacionActual={ubicacionActualDeActivo(activo.id)}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Datos generales</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="-my-2.5 divide-y">
              <Dato etiqueta="Marca" valor={activo.marca ?? "—"} />
              <Dato etiqueta="Modelo" valor={activo.modelo ?? "—"} />
              <Dato etiqueta="Serial" valor={activo.serial ?? "—"} />
              <Dato etiqueta="Color" valor={activo.color ?? "—"} />
              <Dato etiqueta="Valor" valor={formatearPesos(activo.valor)} />
              <Dato
                etiqueta="Fecha de compra"
                valor={formatearFecha(activo.fechaCompra)}
              />
              <Dato
                etiqueta="Garantía hasta"
                valor={formatearFecha(activo.garantiaHasta)}
              />
            </dl>
            {activo.observaciones && (
              <p className="mt-4 text-sm text-muted-foreground">
                {activo.observaciones}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Responsable actual</CardTitle>
          </CardHeader>
          <CardContent>
            {asignacionVigente ? (
              <dl className="-my-2.5 divide-y">
                <Dato
                  etiqueta={asignacionVigente.funcionario ? "Funcionario" : "Ubicación"}
                  valor={
                    asignacionVigente.funcionario ??
                    asignacionVigente.ubicacion ??
                    "—"
                  }
                />
                <Dato
                  etiqueta="Desde"
                  valor={formatearFecha(asignacionVigente.fechaDesde)}
                />
                <Dato etiqueta="Motivo" valor={asignacionVigente.motivo ?? "—"} />
              </dl>
            ) : (
              <p className="text-sm text-muted-foreground">
                Disponible: sin asignación vigente.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Especificaciones</CardTitle>
          </CardHeader>
          <CardContent>
            <DetalleSpecs tipo={activo.tipo} specs={activo.specs} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Historial de asignaciones</CardTitle>
          </CardHeader>
          <CardContent>
            {historial.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin asignaciones.</p>
            ) : (
              <ul className="space-y-3">
                {historial.map((asignacion) => (
                  <li key={asignacion.id} className="text-sm">
                    <p className="font-medium">
                      {asignacion.funcionarioId !== null ? (
                        <Link
                          href={`/funcionarios/${asignacion.funcionarioId}`}
                          className="underline-offset-4 hover:underline"
                        >
                          {asignacion.funcionario}
                        </Link>
                      ) : (
                        asignacion.ubicacion
                      )}
                      {asignacion.fechaHasta === null && (
                        <Badge className="ml-2" variant="default">
                          Vigente
                        </Badge>
                      )}
                    </p>
                    <p className="text-muted-foreground">
                      {formatearFecha(asignacion.fechaDesde)}
                      {" → "}
                      {asignacion.fechaHasta
                        ? formatearFecha(asignacion.fechaHasta)
                        : "hoy"}
                      {asignacion.motivo ? ` · ${asignacion.motivo}` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Mantenimientos</CardTitle>
          </CardHeader>
          <CardContent>
            {mantenimientos.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin mantenimientos.</p>
            ) : (
              <ul className="space-y-3">
                {mantenimientos.map((mantenimiento) => (
                  <li key={mantenimiento.id} className="text-sm">
                    <p className="font-medium">
                      {formatearFecha(mantenimiento.fecha)} ·{" "}
                      {ETIQUETAS_MANTENIMIENTO[mantenimiento.tipo]}
                    </p>
                    <p className="text-muted-foreground">
                      {mantenimiento.observacion ?? "Sin observación"}
                      {mantenimiento.proximaFecha
                        ? ` · Próximo: ${formatearFecha(mantenimiento.proximaFecha)}`
                        : ""}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {activo.estado !== "dado_de_baja" && (
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Etiqueta QR</CardTitle>
              <BotonEnlace variant="outline" size="sm" href={`/etiquetas?codigo=${encodeURIComponent(activo.codigo)}`}>
                Imprimir etiqueta
              </BotonEnlace>
            </CardHeader>
            <CardContent className="space-y-3 overflow-x-auto">
              {!configurada && (
                <p className="text-sm text-destructive">
                  Falta configurar <span className="font-mono">APP_BASE_URL</span>: este QR usa la
                  dirección con que abriste la página y puede no funcionar desde el celular.
                </p>
              )}
              <div className="w-[2.4in]">
                <EtiquetaQr
                  base={base}
                  codigo={activo.codigo}
                  tipo={activo.tipo}
                  marca={activo.marca}
                  modelo={activo.modelo}
                />
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Actas</h2>
        <TablaActas actas={buscarActas({ activoId: activo.id })} vacio="Sin actas de este equipo." />
      </section>
    </div>
  );
}
