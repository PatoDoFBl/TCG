import test from "node:test";
import assert from "node:assert/strict";
import {
  createA4CardSheetLayout,
  PRINT_SCALE,
  PRINT_CARD_WIDTH_MM,
  PRINT_CARD_HEIGHT_MM
} from "./print-sheet-layout.mjs";

test("compensação de impressão recupera 63 × 88 mm após redução física de 3%", () => {
  assert.ok(Math.abs(PRINT_SCALE - 1.0309278350515463) < 1e-12);
  assert.ok(Math.abs(PRINT_CARD_WIDTH_MM * 0.97 - 63) < 1e-10);
  assert.ok(Math.abs(PRINT_CARD_HEIGHT_MM * 0.97 - 88) < 1e-10);
});

test("grade compensada de nove cartas cabe em uma página A4", () => {
  const layout = createA4CardSheetLayout();
  const width = PRINT_CARD_WIDTH_MM * layout.columns;
  const height = PRINT_CARD_HEIGHT_MM * layout.rows;
  assert.equal(layout.cardWidthMm, 63);
  assert.equal(layout.cardHeightMm, 88);
  assert.ok(width < layout.pageWidthMm);
  assert.ok(height < layout.pageHeightMm);
  assert.equal(layout.cards.length, 9);
});
