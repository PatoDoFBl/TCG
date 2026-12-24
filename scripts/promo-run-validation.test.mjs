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
  assert.equal(parsePromoArtworkFilename("Tix, Errante das Nebulosas 0.png"), "0");
  assert.equal(parsePromoArtworkFilename("Tix, Errante das Nebulosas 10.JPEG"), "10");
  assert.equal(parsePromoArtworkFilename("Guardião de Basalto 9999.webp"), "9999");
});

test("rejeita nomes de arte ambíguos ou extensões não suportadas", () => {
  for (const name of ["0.png", "10.JPEG", "copia-final.png", "Carta 0.final.png", "Carta -1.png", "Carta 10000.png", "Carta 1.svg", "Carta 2"]) {
    assert.throws(() => parsePromoArtworkFilename(name), /Nome de arquivo inválido/);
  }
});

test("exige arte individual para cada número quando não há arte-base", () => {
  assert.equal(hasCompletePromoArtwork([0, 1], { "0": "data:image/png;base64,a" }, ""), false);
  assert.equal(hasCompletePromoArtwork([0, 1], { "0": "a", "1": "b" }, ""), true);
  assert.equal(hasCompletePromoArtwork([0, 1], {}, "CARTAS/01-001.png"), true);
});
