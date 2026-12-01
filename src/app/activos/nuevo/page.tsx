import type { Metadata } from "next";
import { propuestasDeCodigo } from "@/db/consultas";
import { FormularioActivo } from "@/components/activos/formulario-activo";
import type { TipoActivo } from "@/components/activos/formulario-activo";

export const metadata: Metadata = { title: "Nuevo activo" };
export const dynamic = "force-dynamic";

export default async function PaginaNuevoActivo({
  searchParams,
}: PageProps<"/activos/nuevo">) {
  const { tipo } = await searchParams;
  const propuestas = propuestasDeCodigo();
  const tipoInicial =
    typeof tipo === "string" && tipo in propuestas
      ? (tipo as TipoActivo)
      : undefined;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Nuevo activo</h1>
      <FormularioActivo propuestas={propuestas} tipoInicial={tipoInicial} />
    </div>
  );
}
