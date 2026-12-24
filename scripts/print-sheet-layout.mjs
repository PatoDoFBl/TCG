/**
 * Imposição geométrica para impressão de oito cartas em uma folha A4.
 * As cartas de 58 x 81 mm são impressas em pé, em grade 3 x 3 numa A4 retrato; uma posição fica livre.
 * Este módulo calcula posições; ainda não rasteriza artes nem exporta PDF.
 */

const DEFAULTS = {
  pageWidthMm: 210,
  pageHeightMm: 297,
  originalCardWidthMm: 58,
  originalCardHeightMm: 81,
  columns: 3,
  rows: 3,
  gapMm: 0,
  rotationDeg: 0
};

export function createA4CardSheetLayout(overrides = {}) {
  const options = { ...DEFAULTS, ...overrides };
  const cardWidthMm = options.originalCardWidthMm;
  const cardHeightMm = options.originalCardHeightMm;

  if (options.columns * options.rows !== 9) {
    throw new Error("A folha precisa reservar exatamente nove posições na grade 3 × 3.");
  }
  if (options.gapMm < 0) throw new Error("gapMm não pode ser negativo.");

  const occupiedWidthMm = options.columns * cardWidthMm +
    (options.columns - 1) * options.gapMm;
  const occupiedHeightMm = options.rows * cardHeightMm +
    (options.rows - 1) * options.gapMm;

  if (occupiedWidthMm > options.pageWidthMm || occupiedHeightMm > options.pageHeightMm) {
    throw new Error("As oito cartas não cabem nas dimensões de página informadas.");
  }

  const marginLeftMm = (options.pageWidthMm - occupiedWidthMm) / 2;
  const marginTopMm = (options.pageHeightMm - occupiedHeightMm) / 2;
  const cards = [];

  for (let row = 0; row < options.rows; row += 1) {
    for (let column = 0; column < options.columns; column += 1) {
      cards.push({
        position: cards.length + 1,
        row: row + 1,
        column: column + 1,
        xMm: marginLeftMm + column * (cardWidthMm + options.gapMm),
        yMm: marginTopMm + row * (cardHeightMm + options.gapMm),
        widthMm: cardWidthMm,
        heightMm: cardHeightMm,
        rotationDeg: options.rotationDeg
      });
    }
  }

  return {
    page: "A4",
    orientation: "portrait",
    pageWidthMm: options.pageWidthMm,
    pageHeightMm: options.pageHeightMm,
    originalCardWidthMm: options.originalCardWidthMm,
    originalCardHeightMm: options.originalCardHeightMm,
    cardWidthMm,
    cardHeightMm,
    columns: options.columns,
    rows: options.rows,
    gapMm: options.gapMm,
    marginLeftMm,
    marginRightMm: marginLeftMm,
    marginTopMm,
    marginBottomMm: marginTopMm,
    occupiedWidthMm,
    occupiedHeightMm,
    cards
  };
}
