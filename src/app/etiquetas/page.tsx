import type { Metadata } from "next";
import { QrCode, TriangleAlert } from "lucide-react";
import { listarActivos } from "@/db/consultas";
import { BotonImprimir } from "@/components/boton-imprimir";
import { EtiquetaQr, HojaEtiquetas } from "@/components/etiquetas/etiqueta-qr";
import { FiltrosEtiquetas } from "@/components/etiquetas/filtros-etiquetas";
import { filtrarParaEtiquetas } from "@/lib/etiquetas-qr";
import { obtenerUrlBase } from "@/lib/url-base-servidor";

export const metadata: Metadata = { title: "Etiquetas QR" };
export const dynamic = "force-dynamic";

const texto = (valor: string | string[] | undefined) => (typeof valor === "string" ? valor : "");

export default async function PaginaEtiquetas({ searchParams }: PageProps<"/etiquetas">) {
  const parametros = await searchParams;
  const filtros = {
    codigo: texto(parametros.codigo),
    tipo: texto(parametros.tipo),
    ubicacion: texto(parametros.ubicacion),
    texto: texto(parametros.texto),
  };

  const todos = listarActivos();
  const seleccion = filtrarParaEtiquetas(todos, filtros);
  const ubicaciones = [...new Set(todos.map((a) => a.ubicacion).filter((u): u is string => !!u))].sort();
  const { base, configurada } = await obtenerUrlBase();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-3xl border bg-linear-to-br from-card via-card to-primary/10 p-5 sm:p-7 print:hidden">
        <div>
          <p className="mb-3 inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-primary uppercase"><QrCode aria-hidden="true" className="size-4" />Identificación de equipos</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Etiquetas QR</h1>
          <p className="mt-2 text-sm text-muted-foreground">Selecciona los equipos y revisa las etiquetas antes de imprimir.</p>
        </div>
        <BotonImprimir />
      </div>

      <div className="space-y-3 print:hidden">
        {!filtros.codigo && (
          <FiltrosEtiquetas
            key={JSON.stringify(filtros)}
            ubicaciones={ubicaciones}
            inicial={{ tipo: filtros.tipo, ubicacion: filtros.ubicacion, texto: filtros.texto }}
          />
        )}
        <div className="rounded-2xl border bg-card p-4">
          <p className="text-sm font-semibold">Etiquetas seleccionadas: <span className="tabular-nums">{seleccion.length}</span></p>
          <p className="mt-1 text-sm text-muted-foreground wrap-anywhere">Cada QR abre <span className="font-mono">{base}/activos/…</span></p>
        </div>
        {!configurada && (
          <div className="flex items-start gap-3 rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-sm">
            <TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-destructive" />
            <p className="wrap-anywhere"><strong>Revisa la dirección de red.</strong> Falta configurar <span className="font-mono">APP_BASE_URL</span> con la dirección de
            este PC en la red (por ejemplo <span className="font-mono">http://192.168.1.50:3000</span>
            ). Mientras tanto los QR usan la dirección con que abriste esta página, que puede no
            funcionar desde el celular.
            </p>
          </div>
        )}
      </div>

      {seleccion.length === 0 ? (
        <p className="text-sm text-muted-foreground">No hay activos con esos filtros.</p>
      ) : (
        <HojaEtiquetas>
          {seleccion.map((activo) => (
            <EtiquetaQr
              key={activo.codigo}
              base={base}
              codigo={activo.codigo}
              tipo={activo.tipo}
              marca={activo.marca}
              modelo={activo.modelo}
            />
          ))}
        </HojaEtiquetas>
      )}
    </div>
  );
}
