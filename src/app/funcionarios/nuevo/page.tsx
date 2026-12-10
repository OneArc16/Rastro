import type { Metadata } from "next";
import { listarUbicacionesSimple } from "@/db/consultas";
import { FormularioFuncionario } from "@/components/funcionarios/formulario-funcionario";
import { EncabezadoFormularioActivo } from "@/components/activos/encabezado-formulario-activo";

export const metadata: Metadata = { title: "Nuevo funcionario" };
export const dynamic = "force-dynamic";

export default function PaginaNuevoFuncionario() {
  const ubicaciones = listarUbicacionesSimple();

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <EncabezadoFormularioActivo titulo="Nuevo funcionario" descripcion="Registra los datos de contacto y la ubicación del funcionario." volver={{ href: "/funcionarios", texto: "Volver a Funcionarios" }} />
      <FormularioFuncionario ubicaciones={ubicaciones} />
    </div>
  );
}
