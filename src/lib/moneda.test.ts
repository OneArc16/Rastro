import { describe, expect, it } from "vitest";
import { formatearPesosEntrada, soloDigitos } from "./moneda";

describe("soloDigitos", () => {
  it("strips the currency symbol, spaces and thousand separators", () => {
    expect(soloDigitos("$ 25.000")).toBe("25000");
  });

  it("drops leading zeros", () => {
    expect(soloDigitos("0025")).toBe("25");
  });

  it("returns empty for input without digits", () => {
    expect(soloDigitos("$ ")).toBe("");
  });
});

describe("formatearPesosEntrada", () => {
  it("formats digits as Colombian pesos", () => {
    expect(formatearPesosEntrada("25000")).toBe("$ 25.000");
  });

  it("keeps the field empty when there is no value", () => {
    expect(formatearPesosEntrada("")).toBe("");
  });
});
