import test from "node:test";
import assert from "node:assert/strict";
import { generateBooster, generateBoosters, simulateBoosters } from "./booster-generator.mjs";
import { createA4CardSheetLayout } from "./print-sheet-layout.mjs";

const sparkha = { id: "FAGULHA-BASE", name: "Fagulha", kind: "resource" };
const cards = Array.from({ length: 12 }, (_, index) => ({
  id: `CARTA-${index + 1}`,
  name: `Carta ${index + 1}`,
  rarity: index < 6 ? "Comum" : "Rara",
  collector_number: `01/${String(index + 1).padStart(3, "0")}`,
  booster: {
    enabled: true,
    collection: "colecao-teste",
    treatments: ["none", ...(index === 11 ? ["foil"] : [])]
  }
}));

const config = {
  slots: Array.from({ length: 7 }, (_, index) => ({
    rarityWeights: index < 4 ? { Comum: 1 } : { Rara: 1 },
    treatmentWeights: { none: 1 }
  }))
};

function constantRandom(value) {
  return () => value;
}

test("gera sete cartas colecionáveis e uma Fagulha garantida", () => {
  const result = generateBooster({
    cards, config, sparkha, collection: "colecao-teste", random: constantRandom(0.25)
  });
  assert.equal(result.totalCards, 8);
  assert.equal(result.pulls.length, 7);
  assert.equal(result.collectibleCards, 7);
  assert.equal(result.guaranteed.card.id, sparkha.id);
  assert.equal(result.guaranteed.guaranteed, true);
});

test("não repete cartas dentro do mesmo booster", () => {
  const result = generateBooster({ cards, config, sparkha, random: constantRandom(0.4) });
  const ids = result.pulls.map(pull => pull.cardId);
  assert.equal(new Set(ids).size, 7);
});

test("filtra por coleção", () => {
  const result = generateBooster({
    cards, config, sparkha, collection: "colecao-teste", random: constantRandom(0.3)
  });
  assert.ok(result.pulls.every(pull =>
    cards.find(card => card.id === pull.cardId).booster.collection === "colecao-teste"));
});

test("não troca raridade silenciosamente quando faltam cartas elegíveis", () => {
  const onlyCommons = cards.filter(card => card.rarity === "Comum");
  assert.throws(
    () => generateBooster({ cards: onlyCommons, config, sparkha, random: constantRandom(0.2) }),
    /Não há cartas elegíveis para o slot/
  );
});

test("sorteia e aplica tratamento somente quando a carta o suporta", () => {
  const treatmentConfig = {
    slots: Array.from({ length: 7 }, () => ({
      rarityWeights: { Rara: 1 },
      treatmentWeights: { foil: 1 }
    }))
  };
  assert.throws(
    () => generateBooster({ cards, config: treatmentConfig, sparkha, random: constantRandom(0.2) }),
    /Não há cartas elegíveis/
  );
  const foilOnlyCards = Array.from({ length: 7 }, (_, i) => ({
    ...cards[11], id: `FOIL-${i}`, name: `Foil ${i}`
  }));
  const result = generateBooster({
    cards: foilOnlyCards, config: treatmentConfig, sparkha, random: constantRandom(0.2)
  });
  assert.ok(result.pulls.every(pull => pull.treatment === "foil"));
});

test("gera vários boosters completos em lote e permite repetição entre boosters", () => {
  const result = generateBoosters(
    { cards, config, sparkha, collection: "colecao-teste" },
    2,
    { random: constantRandom(0.2) }
  );
  assert.equal(result.boostersGenerated, 2);
  assert.equal(result.totalCards, 16);
  assert.equal(result.totalCollectibleCards, 14);
  assert.equal(result.totalGuaranteedSparkhas, 2);
  assert.equal(result.boosters.length, 2);
  assert.ok(result.boosters.every(booster => booster.pulls.length === 7));
  assert.ok(result.boosters.every(booster => booster.guaranteed.guaranteed));
});

test("rejeita quantidade de lote inválida", () => {
  assert.throws(() => generateBoosters({ cards, config, sparkha }, 0), /inteiro positivo/);
});

test("simulação agrega distribuição mantendo uma Fagulha por booster", () => {
  const result = simulateBoosters(
    { cards, config, sparkha, collection: "colecao-teste" },
    3,
    { random: constantRandom(0.2) }
  );
  assert.equal(result.boostersSimulated, 3);
  assert.equal(result.totalCollectibleCards, 21);
  assert.equal(result.totalGuaranteedSparkhas, 3);
});

test("monta oito cartas em A4 retrato, giradas em 90 graus, em 2 colunas por 4 linhas", () => {
  const layout = createA4CardSheetLayout();
  assert.equal(layout.cards.length, 8);
  assert.equal(layout.columns, 2);
  assert.equal(layout.rows, 4);
  assert.equal(layout.cardWidthMm, 88);
  assert.equal(layout.cardHeightMm, 63);
  assert.ok(layout.cards.every(card => card.rotationDeg === 90));
  assert.ok(layout.cards.every(card => card.xMm >= 0 && card.yMm >= 0));
  assert.ok(layout.cards.every(card => card.xMm + layout.cardWidthMm <= layout.pageWidthMm));
  assert.ok(layout.cards.every(card => card.yMm + layout.cardHeightMm <= layout.pageHeightMm));
});


test("tratamento mínimo Full Art permite Full Art, Arte Alternativa e Arte Secreta, nunca níveis inferiores", () => {
  const premiumCards = Array.from({ length: 7 }, (_, index) => ({
    id: `PREMIUM-${index + 1}`,
    name: `Premium ${index + 1}`,
    rarity: "Rara",
    booster: { enabled: true, minimum_treatment: "full-art", treatments: ["full-art", "alternate-art", "secret-art"] }
  }));
  const premiumConfig = {
    slots: Array.from({ length: 7 }, () => ({
      rarityWeights: { Rara: 1 },
      treatmentWeights: { "full-art": 1, "alternate-art": 1, "secret-art": 1 }
    }))
  };
  const result = generateBooster({ cards: premiumCards, config: premiumConfig, sparkha, random: constantRandom(0.2) });
  assert.ok(result.pulls.every(pull => ["full-art", "alternate-art", "secret-art"].includes(pull.treatment)));
});

test("tratamento mínimo Full Art não permite sorteio Foil ou sem tratamento", () => {
  const premiumCards = Array.from({ length: 7 }, (_, index) => ({
    id: `PREMIUM-LOW-${index + 1}`, name: `Premium ${index + 1}`, rarity: "Rara",
    booster: { enabled: true, minimum_treatment: "full-art" }
  }));
  const lowerTreatmentConfig = {
    slots: Array.from({ length: 7 }, () => ({ rarityWeights: { Rara: 1 }, treatmentWeights: { foil: 1 } }))
  };
  assert.throws(() => generateBooster({ cards: premiumCards, config: lowerTreatmentConfig, sparkha, random: constantRandom(0.2) }), /Não há cartas elegíveis/);
});
