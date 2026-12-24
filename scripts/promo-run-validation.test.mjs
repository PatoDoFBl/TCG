import test from "node:test";
import assert from "node:assert/strict";
import { parsePromoNumbers, promoArtworkIdentifier, parsePromoArtworkFilename, hasCompletePromoArtwork } from "./promo-run-validation.mjs";

test("lê numerações separadas por vírgula, espaço, ponto e vírgula ou quebra de linha", () => {
  assert.deepEqual(parsePromoNumbers("0, 1; 2\n10"), [0, 1, 2, 10]);
});

test("preserva numerações repetidas permitidas em tiragens promocionais", () => {
  assert.deepEqual(parsePromoNumbers("0, 0, 1"), [0, 0, 1]);
});

test("rejeita lista vazia e valores que não sejam inteiros não negativos", () => {
  assert.throws(() => parsePromoNumbers(" , ; \n "), /Informe ao menos uma numeração/);
  assert.throws(() => parsePromoNumbers("0, -1"), /Use apenas números inteiros/);
  assert.throws(() => parsePromoNumbers("1.5"), /Use apenas números inteiros/);
  assert.throws(() => parsePromoNumbers("10000"), /Use apenas números inteiros/);
});

test("gera identificador de arquivo a partir do código colecionável", () => {
  assert.equal(promoArtworkIdentifier("01/002"), "01-002");
  assert.equal(promoArtworkIdentifier("01/001"), "01-001");
});

test("aceita artes identificadas pelo código da carta selecionada", () => {
  assert.equal(parsePromoArtworkFilename("01-002 0.png", "01/002"), "0");
  assert.equal(parsePromoArtworkFilename("01-002 10.JPEG", "01/002"), "10");
  assert.equal(parsePromoArtworkFilename("01-001 9999.webp", "01/001"), "9999");
});

test("rejeita prefixo de outra carta, nomes ambíguos ou extensões não suportadas", () => {
  for (const name of ["tix 0.png", "01-001 0.png", "0.png", "10.JPEG", "copia-final.png", "01-002 0.final.png", "01-002 -1.png", "01-002 10000.png", "01-002 1.svg", "01-002 2"]) {
    assert.throws(() => parsePromoArtworkFilename(name, "01/002"), /Arquivo inválido/);
  }
});

test("exige arte individual para cada número quando não há arte-base", () => {
  assert.equal(hasCompletePromoArtwork([0, 1], { "0": "data:image/png;base64,a" }, ""), false);
  assert.equal(hasCompletePromoArtwork([0, 1], { "0": "a", "1": "b" }, ""), true);
  assert.equal(hasCompletePromoArtwork([0, 1], {}, "CARTAS/01-001.png"), true);
});
