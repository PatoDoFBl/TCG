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

export function parsePromoArtworkFilename(fileName) {
  // Aceita tanto "0.webp" quanto nomes descritivos terminados no número, como "Tix 0.webp".
  const match = /(?:^|[\s_-])(\d{1,4})\.(png|jpe?g|webp|gif)$/i.exec(String(fileName ?? ""));
  if (!match) throw new Error("Nome de arquivo inválido: " + String(fileName ?? "") + ". Termine o nome com a numeração, por exemplo Tix 0.webp.");
  return match[1];
}

export function hasCompletePromoArtwork(numbers, artworks, baseSource) {
  return Boolean(baseSource) || numbers.every(number => Boolean(artworks?.[String(number)]));
}
