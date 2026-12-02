import { describe, expect, it } from "vitest";
import { esquemaRetiro } from "./asignaciones";

describe("esquemaRetiro", () => {
  it("sin receptor elegido deja receptorId en undefined", () => {
    const datos = esquemaRetiro.parse({ funcionarioId: "20", fecha: "2026-12-02", receptorId: "" });
    expect(datos).toEqual({ funcionarioId: 20, fecha: "2026-12-02", receptorId: undefined });
  });

  it("convierte el receptor elegido a número", () => {
    const datos = esquemaRetiro.parse({ funcionarioId: "20", fecha: "2026-12-02", receptorId: "54" });
    expect(datos.receptorId).toBe(54);
  });

  it("sigue aceptando el retiro sin el campo receptor", () => {
    expect(esquemaRetiro.parse({ funcionarioId: 20, fecha: "2026-12-02" })).toEqual({
      funcionarioId: 20,
      fecha: "2026-12-02",
    });
  });
});
