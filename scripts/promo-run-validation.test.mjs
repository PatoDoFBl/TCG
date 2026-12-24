import test from "node:test";
import assert from "node:assert/strict";
import { parsePromoNumbers, parsePromoArtworkFilename, hasCompletePromoArtwork } from "./promo-run-validation.mjs";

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

test("aceita nomes de arte com número e extensão de imagem suportada", () => {
  assert.equal(parsePromoArtworkFilename("0.png"), "0");
  assert.equal(parsePromoArtworkFilename("10.JPEG"), "10");
  assert.equal(parsePromoArtworkFilename("9999.webp"), "9999");
  assert.equal(parsePromoArtworkFilename("Tix 0.webp"), "0");
  assert.equal(parsePromoArtworkFilename("Tix - AltArt 12.webp"), "12");
});

test("rejeita nomes de arte ambíguos ou extensões não suportadas", () => {
  for (const name of ["copia-final.png", "0.final.png", "-1.png", "10000.png", "1.svg", "2"]) {
    assert.throws(() => parsePromoArtworkFilename(name), /Nome de arquivo inválido/);
  }
});

test("exige arte individual para cada número quando não há arte-base", () => {
  assert.equal(hasCompletePromoArtwork([0, 1], { "0": "data:image/png;base64,a" }, ""), false);
  assert.equal(hasCompletePromoArtwork([0, 1], { "0": "a", "1": "b" }, ""), true);
  assert.equal(hasCompletePromoArtwork([0, 1], {}, "CARTAS/01-001.png"), true);
});
