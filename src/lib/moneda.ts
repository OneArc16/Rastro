const formatoPesos = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

export function formatearPesos(valor: number | null | undefined): string {
  if (valor == null) return "—";
  // Intl separa el símbolo con un espacio no separable; se usa uno normal
  return formatoPesos.format(valor).replace(/ /g, " ");
}

/** Keeps only the digits of a typed amount, without leading zeros. */
export function soloDigitos(texto: string): string {
  return texto.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
}

/** Formats a digits-only amount for display in an input ("" stays ""). */
export function formatearPesosEntrada(digitos: string): string {
  return digitos === "" ? "" : formatearPesos(Number(digitos));
}
