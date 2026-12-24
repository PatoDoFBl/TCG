/**
 * Geometria física A4: 210 × 297 mm, origem no canto superior esquerdo.
 * O CSS de impressão usa @page A4 sem margens e uma folha integral de 210 × 297 mm.
 * A grade centralizada contém cartas de 63 × 88 mm, 3 × 3, sem intervalos.
 */

// Compensation validated on the target printer: 100 mm in the source became 97 mm on paper.
// Keep catalog/card dimensions nominal; apply this factor only in print renderers.
export const PRINT_SCALE = 100 / 97;
export const PRINT_CARD_WIDTH_MM = 63 * PRINT_SCALE;
export const PRINT_CARD_HEIGHT_MM = 88 * PRINT_SCALE;

const DEFAULTS = {
  pageWidthMm: 210,
  pageHeightMm: 297,
  originalCardWidthMm: 63,
  originalCardHeightMm: 88,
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
    throw new Error("A grade 3 × 3 não cabe nas dimensões de página informadas.");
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

/** Divide uma sequência de cartas em folhas, preenchendo cada folha antes de abrir a próxima. */
export function paginateCards(cards, pageSize = 9) {
  if (!Array.isArray(cards)) throw new Error("cards precisa ser uma lista.");
  if (!Number.isInteger(pageSize) || pageSize < 1) {
    throw new Error("pageSize precisa ser um inteiro positivo.");
  }
  const pages = [];
  for (let index = 0; index < cards.length; index += pageSize) {
    pages.push(cards.slice(index, index + pageSize));
  }
  return pages;
}
