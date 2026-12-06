// Precios para estimar el costo de cada consulta a Gemini (panel de métricas).
// Fuente: https://aistudio.google.com/docs/pricing (nivel pagado "Standard", revisado el 3 de diciembre de 2026).
// Valores en USD por 1 MILLÓN de tokens. Los tokens de "pensamiento" se cobran como salida.
// Ojo: con la cuota gratuita de AI Studio el costo real hoy es $0; esto muestra cuánto costaría al escalar.
// Para actualizar precios o el dólar, solo se cambia este archivo (no hay que tocar código).
export const PRECIOS_USD_POR_MILLON = {
  "gemini-3.5-flash-lite": { entrada: 0.30, salida: 2.50 },
  "gemini-3.8-flash": { entrada: 0.75, salida: 3.75 }, // sube a 1,50 / 7,50 desde el 1 de enero de 2027
};

// Tipo de cambio aproximado: actualizarlo antes de la presentación
export const CLP_POR_USD = 1030;

/**
 * Calcula el costo de una consulta a partir de los tokens que informó Gemini.
 * uso = { entrada, salida, pensamiento } → { usd, clp } (o null si el modelo no tiene precio configurado)
 */
export function calcularCosto(modelo, uso) {
  const precio = PRECIOS_USD_POR_MILLON[modelo];
  if (!precio || !uso) return null;
  const usd = (uso.entrada * precio.entrada + (uso.salida + uso.pensamiento) * precio.salida) / 1_000_000;
  return { usd, clp: usd * CLP_POR_USD };
}
