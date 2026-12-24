// Regras de entrada da ferramenta de tiragens promocionais numeradas.
// Mantém a validação pura para permitir testes sem navegador.

export function parsePromoNumbers(value) {
  const tokens = String(value ?? "").split(/[,;\s]+/).map(token => token.trim()).filter(Boolean);
  if (!tokens.length) throw new Error("Informe ao menos uma numeração. A quantidade de cópias será o total de números informados.");
  if (tokens.some(token => !/^[0-9]{1,4}$/.test(token))) {
    throw new Error("Use apenas números inteiros não negativos, separados por vírgula.");
  }
  // Repetições são intencionais: PROMO-001 permite, por exemplo, dois exemplares #0.
  return tokens.map(Number);
}

export function promoArtworkIdentifier(collectorNumber) {
  const identifier = String(collectorNumber ?? "").trim().replace(/\//g, "-");
  if (!/^[A-Za-z0-9_-]+$/.test(identifier)) {
    throw new Error("A carta selecionada precisa ter um código colecionável válido para identificar suas artes.");
  }
  return identifier;
}

export function parsePromoArtworkFilename(fileName, collectorNumber) {
  const identifier = promoArtworkIdentifier(collectorNumber);
  const match = /^(.+?)\s+(\d{1,4})\.(png|jpe?g|webp|gif)$/i.exec(String(fileName ?? "").trim());
  if (!match || match[1].toLowerCase() !== identifier.toLowerCase()) {
    throw new Error("Arquivo inválido: " + String(fileName ?? "") + ". Para esta carta, use \"" + identifier + " 0.png\" (código da carta, espaço, numeração e extensão).");
  }
  return match[2];
}

export function hasCompletePromoArtwork(numbers, artworks, baseSource) {
  return Boolean(baseSource) || numbers.every(number => Boolean(artworks?.[String(number)]));
}
