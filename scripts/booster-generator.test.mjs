import test from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { generatePrintProof, generateBooster, generateBoosters, simulateBoosters } from "./booster-generator.mjs";
import { createA4CardSheetLayout, paginateCards } from "./print-sheet-layout.mjs";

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

test("monta grade 3x3 em A4 retrato para até nove cartas de 63 x 88 mm", () => {
  const layout = createA4CardSheetLayout();
  assert.equal(layout.cards.length, 9);
  assert.equal(layout.columns, 3);
  assert.equal(layout.rows, 3);
  assert.equal(layout.cardWidthMm, 63);
  assert.equal(layout.cardHeightMm, 88);
  assert.equal(layout.orientation, "portrait");
  assert.equal(layout.marginLeftMm, 10.5);
  assert.equal(layout.marginRightMm, 10.5);
  assert.equal(layout.marginTopMm, 16.5);
  assert.equal(layout.marginBottomMm, 16.5);
  assert.ok(layout.cards.every(card => card.rotationDeg === 0));
  assert.ok(layout.cards.every(card => card.xMm >= 0 && card.yMm >= 0));
  assert.ok(layout.cards.every(card => card.xMm + layout.cardWidthMm <= layout.pageWidthMm));
  assert.ok(layout.cards.every(card => card.yMm + layout.cardHeightMm <= layout.pageHeightMm));
});


test("raridade limita tratamentos mesmo quando o catálogo declara um nível superior", () => {
  const rarityCases = [
    ["Comum", "foil"], ["Incomum", "foil"], ["Rara", "full-art"],
    ["Épica", "alternate-art"], ["Lendária", "secret-art"]
  ];
  for (const [rarity, ceiling] of rarityCases) {
    const card = { id: "LIMIT-" + rarity, name: rarity, rarity, booster: {
      enabled: true, treatments: ["none", "foil", "full-art", "alternate-art", "secret-art", "reverse-holo"], maximum_treatment: "secret-art"
    }};
    const oneCard = Array.from({length:7}, (_,i)=>({...card,id:card.id+"-"+i}));
    const treatmentConfig = {slots:Array.from({length:7},()=>({rarityWeights:{[rarity]:1},treatmentWeights:{[ceiling]:1}}))};
    const result = generateBooster({cards:oneCard,config:treatmentConfig,sparkha,random:constantRandom(0.1)});
    assert.ok(result.pulls.every(pull=>pull.treatment===ceiling));
  }
});

test("carta Rara não pode receber Arte Alternativa ou Arte Secreta", () => {
  const rareCards = Array.from({length:7},(_,i)=>({id:"RARE-"+i,name:"Rara "+i,rarity:"Rara",booster:{enabled:true,maximum_treatment:"secret-art",treatments:["none","foil","full-art","alternate-art","secret-art"]}}));
  for (const treatment of ["alternate-art","secret-art"]) {
    const treatmentConfig={slots:Array.from({length:7},()=>({rarityWeights:{Rara:1},treatmentWeights:{[treatment]:1}}))};
    assert.throws(()=>generateBooster({cards:rareCards,config:treatmentConfig,sparkha,random:constantRandom(0.1)}),/Não há cartas elegíveis/);
  }
});

test("rejeita tratamentos desconhecidos declarados no catálogo", () => {
  const invalidCards = cards.map((card, index) => index === 0
    ? { ...card, booster: { ...card.booster, treatments: [...card.booster.treatments, "holo-plus"] } }
    : card);
  assert.throws(
    () => generateBooster({ cards: invalidCards, config, sparkha, random: constantRandom(0.2) }),
    /tratamento desconhecido: "holo-plus"/
  );
});

test("rejeita tratamentos desconhecidos na configuração do slot", () => {
  const invalidConfig = {
    slots: Array.from({ length: 7 }, () => ({
      rarityWeights: { Comum: 1 },
      treatmentWeights: { "holo-plus": 1 }
    }))
  };
  assert.throws(
    () => generateBooster({ cards, config: invalidConfig, sparkha, random: constantRandom(0.2) }),
    /tratamento desconhecido "holo-plus"/
  );
});


test("configuração global desativa um tratamento em todos os slots sem alterar catálogo", () => {
  const secretCards = Array.from({length:7},(_,i)=>({id:`SECRET-${i}`,name:`Lendária ${i}`,rarity:"Lendária",booster:{enabled:true,collection:"colecao-teste",maximum_treatment:"secret-art",treatments:["none","foil","full-art","alternate-art","secret-art"]}}));
  const secretConfig = {slots:Array.from({length:7},()=>({rarityWeights:{"Lendária":1},treatmentWeights:{"secret-art":1}})),disabledTreatments:["secret-art"]};
  assert.throws(()=>generateBooster({cards:secretCards,config:secretConfig,sparkha,random:constantRandom(0.2)}),/nenhum tratamento ativo após as exclusões globais/);
  assert.ok(secretCards.every(card=>card.booster.treatments.includes("secret-art")));
});

test("preenche folhas com até nove cartas sem reservar espaço por booster", () => {
  const cards = Array.from({ length: 16 }, (_, index) => ({ id: index + 1 }));
  const pages = paginateCards(cards, 9);
  assert.deepEqual(pages.map(page => page.length), [9, 7]);
  assert.deepEqual(pages.flat(), cards);
});

test("não cria folhas vazias quando a lista não tem cartas", () => {
  assert.deepEqual(paginateCards([]), []);
});


test("impressão preserva dimensões físicas sem ajuste para caber na folha", () => {
  const html = readFileSync(new URL("../ferramentas/gerador/index.html", import.meta.url), "utf8");
  assert.match(html, /\.print-card\{width:63mm;height:88mm/);
  assert.match(html, /\.print-card img\{width:63mm;height:88mm/);
  assert.match(html, /\.sheet\{width:210mm;height:297mm;min-height:297mm/);
  assert.match(html, /@page\{size:A4 portrait;margin:0\}/);
});

const { cards: catalogCards } = JSON.parse(readFileSync(new URL("../CARTAS/cartas.json", import.meta.url), "utf8"));
const catalogOptions = {
  cards: catalogCards, sparkha, random: () => 0,
  config: { slots: ["Comum", "Comum", "Comum", "Incomum", "Incomum", "Rara", "Rara"]
    .map(rarity => ({ rarityWeights: { [rarity]: 1 } })) }
};

test("catálogo completo aceita rascunhos com teto vazio sem relaxar validação das ativas", () => {
  const draft = { ...catalogCards[0], id: "teste", collector_number: "99/999",
    booster: { enabled: false, maximum_treatment: "" } };
  const input = { ...catalogOptions, cards: [...catalogCards, draft] };
  const result = generateBooster(input);
  assert.equal(new Set(result.pulls.map(p => p.cardId)).size, 7);
  assert.equal(result.guaranteed.card.id, sparkha.id);
  draft.booster.enabled = true;
  assert.throws(() => generateBooster(input), /maximum_treatment inválido/);
});

test("PROMO-001 reserva apenas as variantes secretas, inclusive em catálogos antigos", () => {
  for (const code of ["01/001", "01/002"]) {
    const card = catalogCards.find(c => c.collector_number === code);
    assert.equal(card.booster.enabled, true);
    const pool = catalogCards.filter(c => c.rarity !== "Lendária");
    const draw = (candidate, treatment) => generateBooster({
      ...catalogOptions, collection: "1ª Coleção", cards: [candidate, ...pool],
      config: { slots: [{ rarityWeights: { "Lendária": 1 }, treatmentWeights: { [treatment]: 1 } },
        ...catalogOptions.config.slots.slice(1)] }
    });
    for (const treatment of card.booster.treatments)
      assert.equal(draw(card, treatment).pulls[0].collectorNumber, code);
    const legacy = { ...card, booster: { ...card.booster, maximum_treatment: "secret-art",
      treatments: [...card.booster.treatments, "secret-art"] } };
    assert.throws(() => draw(legacy, "secret-art"), /Não há cartas elegíveis para o slot 1 /);
    assert.throws(() => draw({ ...card, booster: { ...card.booster, enabled: false } }, "none"),
      /Não há cartas elegíveis para o slot 1 /);
  }
});

test("Prova fixa usa oito cartas habilitadas e uma Fagulha sem alterar o catálogo", () => {
  const before = JSON.stringify(catalogCards);
  const { boosters } = generatePrintProof(catalogCards, sparkha);
  assert.equal(boosters.length, 1);
  assert.equal(boosters[0].totalCards, 9);
  assert.deepEqual(boosters[0].pulls.map(p => p.collectorNumber),
    ["01/004", "01/005", "01/010", "01/011", "01/012", "01/006", "01/007", "01/003"]);
  assert.equal(boosters[0].guaranteed.card.name, "Fagulha");
  assert.equal(JSON.stringify(catalogCards), before);
  assert.throws(() => generatePrintProof(catalogCards.filter(c => c.collector_number !== "01/006")), /01\/006/);
});

test("Nona posição respeita percentual, unicidade e totais", () => {
  const config = { slots: [...catalogOptions.config.slots, catalogOptions.config.slots[0]], replaceSparkPercent: 100 };
  const options = { ...catalogOptions, config };
  const batch = generateBoosters(options, 2, { random: () => 0 });
  assert.equal(batch.totalCollectibleCards, 18);
  assert.equal(batch.totalGuaranteedSparkhas, 0);
  assert.equal(new Set(batch.boosters[0].pulls.map(p => p.cardId)).size, 9);
  assert.equal(batch.boosters[0].guaranteed, null);
  assert.equal(simulateBoosters(options, 2, { random: () => 0 }).totalCollectibleCards, 18);
  config.replaceSparkPercent = 0;
  assert.equal(generateBooster(options).pulls.length, 8);
  config.replaceSparkPercent = 101;
  assert.throws(() => generateBooster(options), /chance/);
});

test("Modo disponível reserva a Rara Foil sem sortear Reverse Holo incompatível", () => {
  const rare = {rarityWeights: {Rara: 1}, treatmentWeights: {foil: 1, "reverse-holo": 1}};
  const config = {availableOnly: true, slots: [...catalogOptions.config.slots, rare]};
  const options = {...catalogOptions, config, random: () => 0.99};
  const batch = generateBoosters(options, 10, {random: options.random});
  for (const b of batch.boosters) {
    assert.equal(b.pulls[7].treatment, "foil");
    assert.equal(b.pulls[7].rarity, "Rara");
    assert.equal(b.pulls[7].slot, 8);
    assert.equal(new Set(b.pulls.map(p => p.cardId)).size, 8);
  }
  assert.equal(simulateBoosters(options, 10, {random: options.random}).totalCollectibleCards, 80);
  config.availableOnly = false;
  assert.throws(() => generateBooster(options), /slot 8/);
  config.availableOnly = true;
  config.disabledTreatments = ["foil"];
  assert.throws(() => generateBooster(options), /slot 8/);
});
