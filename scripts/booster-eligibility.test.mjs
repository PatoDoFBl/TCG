import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { generateBooster } from "./booster-generator.mjs";

const { cards } = JSON.parse(readFileSync(new URL("../CARTAS/cartas.json", import.meta.url), "utf8"));
const options = {
  cards, sparkha: { id: "fagulha" }, random: () => 0,
  config: { slots: ["Comum", "Comum", "Comum", "Incomum", "Incomum", "Rara", "Rara"]
    .map(rarity => ({ rarityWeights: { [rarity]: 1 } })) }
};

test("catálogo completo aceita rascunhos com teto vazio sem relaxar validação das ativas", () => {
  const draft = { ...cards[0], id: "teste", collector_number: "99/999",
    booster: { enabled: false, maximum_treatment: "" } };
  const input = { ...options, cards: [...cards, draft] };
  const result = generateBooster(input);
  assert.equal(new Set(result.pulls.map(p => p.cardId)).size, 7);
  assert.equal(result.guaranteed.card.id, "fagulha");
  draft.booster.enabled = true;
  assert.throws(() => generateBooster(input), /maximum_treatment inválido/);
});

test("PROMO-001 bloqueia também catálogos antigos e não troca a raridade do slot", () => {
  for (const code of ["01/001", "01/002"]) {
    const card = cards.find(c => c.collector_number === code);
    assert.equal(card.booster.enabled, false);
    const legacy = { ...card, booster: { ...card.booster, enabled: true } };
    const slots = [{ rarityWeights: { [card.rarity]: 1 } }, ...options.config.slots.slice(1)];
    assert.throws(() => generateBooster({ ...options, cards: [legacy], config: { slots } }),
      /Não há cartas elegíveis para o slot 1 /);
  }
});
