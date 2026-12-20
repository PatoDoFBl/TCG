import test from "node:test";
import assert from "node:assert/strict";
import { generateBooster, generateBoosters, simulateBoosters } from "./booster-generator.mjs";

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
  slots: Array.from({ length: 9 }, (_, index) => ({
    rarityWeights: index < 6 ? { Comum: 1 } : { Rara: 1 },
    treatmentWeights: { none: 1 }
  }))
};

function constantRandom(value) {
  return () => value;
}

test("gera nove cartas colecionáveis e uma Fagulha garantida", () => {
  const result = generateBooster({
    cards, config, sparkha, collection: "colecao-teste", random: constantRandom(0.25)
  });
  assert.equal(result.totalCards, 10);
  assert.equal(result.pulls.length, 9);
  assert.equal(result.guaranteed.card.id, sparkha.id);
  assert.equal(result.guaranteed.guaranteed, true);
});

test("não repete cartas dentro do mesmo booster", () => {
  const result = generateBooster({ cards, config, sparkha, random: constantRandom(0.4) });
  const ids = result.pulls.map(pull => pull.cardId);
  assert.equal(new Set(ids).size, 9);
});

test("filtra por coleção", () => {
  const result = generateBooster({
    cards, config, sparkha, collection: "colecao-teste", random: constantRandom(0.3)
  });
  assert.ok(result.pulls.every(pull => cards.find(card => card.id === pull.cardId).booster.collection === "colecao-teste"));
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
    slots: Array.from({ length: 9 }, () => ({
      rarityWeights: { Rara: 1 },
      treatmentWeights: { foil: 1 }
    }))
  };
  assert.throws(
    () => generateBooster({ cards, config: treatmentConfig, sparkha, random: constantRandom(0.2) }),
    /Não há cartas elegíveis/
  );
  const foilOnlyCards = [cards[11], ...Array.from({ length: 8 }, (_, i) => ({
    ...cards[11], id: `FOIL-${i}`, name: `Foil ${i}`
  }))];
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
  assert.equal(result.totalCards, 20);
  assert.equal(result.totalCollectibleCards, 18);
  assert.equal(result.totalGuaranteedSparkhas, 2);
  assert.equal(result.boosters.length, 2);
  assert.ok(result.boosters.every(booster => booster.pulls.length === 9));
  assert.ok(result.boosters.every(booster => booster.guaranteed.guaranteed));
});

test("rejeita quantidade de lote inválida", () => {
  assert.throws(
    () => generateBoosters({ cards, config, sparkha }, 0),
    /inteiro positivo/
  );
});

test("simulação agrega distribuição sem alterar a regra de Fagulha garantida", () => {
  const result = simulateBoosters(
    { cards, config, sparkha, collection: "colecao-teste" },
    3,
    { random: constantRandom(0.2) }
  );
  assert.equal(result.boostersSimulated, 3);
  assert.equal(result.totalCollectibleCards, 27);
  assert.equal(result.totalGuaranteedSparkhas, 3);
});
