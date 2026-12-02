"use client";

import { useState } from "react";
import { retirarFuncionarioAccion } from "@/acciones/asignaciones";
import { DialogoAccion } from "@/components/acciones/dialogo-accion";
import { CampoFecha } from "@/components/acciones/campos";
import { SelectorBuscable } from "@/components/selector-buscable";
import { Label } from "@/components/ui/label";
import { hoyIso } from "@/lib/fechas";

export function DialogoRetiro({
  funcionario,
  equiposVigentes,
  companeros,
}: {
  funcionario: { id: number; nombre: string };
  equiposVigentes: number;
  companeros: { id: number; nombre: string; ubicacion: string | null }[];
}) {
  const [fecha, setFecha] = useState(hoyIso());
  const [receptorId, setReceptorId] = useState("");

  const opciones = companeros
    .filter((c) => c.id !== funcionario.id)
    .map((c) => ({
      valor: String(c.id),
      etiqueta: c.ubicacion ? `${c.nombre} · ${c.ubicacion}` : c.nombre,
    }));

  const aviso =
    equiposVigentes === 0
      ? "No tiene equipos asignados."
      : receptorId
        ? `Sus ${equiposVigentes} equipos pasarán a la persona elegida, que conserva su ubicación.`
        : `Se cerrarán sus ${equiposVigentes} asignaciones vigentes y esos equipos quedarán disponibles.`;

  return (
    <DialogoAccion
      textoDisparador="Retirar"
      varianteDisparador="destructive"
      titulo={`Retirar a ${funcionario.nombre}`}
      descripcion={`No se borra: conserva su historial. ${aviso}`}
      textoConfirmar="Retirar"
      mensajeExito={`${funcionario.nombre} retirado`}
      varianteConfirmar="destructive"
      alAbrir={() => {
        setFecha(hoyIso());
        setReceptorId("");
      }}
      alConfirmar={() =>
        retirarFuncionarioAccion({ funcionarioId: funcionario.id, fecha, receptorId })
      }
    >
      <CampoFecha valor={fecha} alCambiar={setFecha} etiqueta="Fecha de retiro" />
      {equiposVigentes > 0 && (
        <div className="space-y-2">
          <Label htmlFor="receptor-equipos">Pasar sus equipos a (opcional)</Label>
          <SelectorBuscable
            id="receptor-equipos"
            opciones={opciones}
            valor={receptorId}
            alCambiar={setReceptorId}
            placeholder="Escriba el nombre..."
          />
        </div>
      )}
    </DialogoAccion>
  );
}
