import type { Metadata } from "next";
import { propuestasDeCodigo } from "@/db/consultas";
import { EncabezadoFormularioActivo } from "@/components/activos/encabezado-formulario-activo";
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
    <div className="mx-auto max-w-4xl space-y-5">
      <EncabezadoFormularioActivo
        titulo="Nuevo activo"
        descripcion="Registra los datos básicos del equipo y completa las especificaciones que conozcas."
        volver={{ href: "/inventario", texto: "Volver al inventario" }}
      />
      <FormularioActivo propuestas={propuestas} tipoInicial={tipoInicial} />
    </div>
  );
}
