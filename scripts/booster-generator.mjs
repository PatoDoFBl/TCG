/**
 * Gerador reutilizável de boosters do TCG.
 * Não define probabilidades oficiais: elas são fornecidas na configuração.
 */

export const COLLECTIBLE_SLOTS = 7;
export const GUARANTEED_SPARKHA_SLOT = 1;
export const BOOSTER_SIZE = COLLECTIBLE_SLOTS + GUARANTEED_SPARKHA_SLOT;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function validateWeights(weights, label) {
  assert(weights && typeof weights === "object" && !Array.isArray(weights),
    `${label}: informe um objeto de pesos.`);
  const entries = Object.entries(weights);
  assert(entries.length > 0, `${label}: nenhum peso configurado.`);
  for (const [key, value] of entries) {
    assert(Number.isFinite(value) && value >= 0,
      `${label}: peso inválido para "${key}". Use números >= 0.`);
  }
  assert(entries.some(([, value]) => value > 0),
    `${label}: a soma dos pesos precisa ser maior que zero.`);
  return entries.filter(([, value]) => value > 0);
}

function validateRandom(random) {
  assert(typeof random === "function", "random precisa ser uma função.");
  const value = random();
  assert(Number.isFinite(value) && value >= 0 && value < 1,
    "random precisa retornar um número no intervalo [0, 1).");
  return value;
}

function weightedChoice(weights, random, label) {
  const entries = validateWeights(weights, label);
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  const point = validateRandom(random) * total;
  let cursor = 0;
  for (const [key, weight] of entries) {
    cursor += weight;
    if (point < cursor) return key;
  }
  return entries.at(-1)[0];
}

function pickOne(items, random) {
  return items[Math.floor(validateRandom(random) * items.length)];
}

const TREATMENT_LEVELS = ["none", "foil", "full-art", "alternate-art", "secret-art"];

function normalizeCard(card) {
  assert(card && typeof card === "object", "Cada carta precisa ser um objeto.");
  assert(typeof card.id === "string" && card.id.trim(),
    "Cada carta precisa ter um id único e não vazio.");
  assert(typeof card.name === "string" && card.name.trim(),
    `Carta "${card.id}" precisa ter um nome.`);
  assert(typeof card.rarity === "string" && card.rarity.trim(),
    `Carta "${card.id}" precisa ter raridade-base.`);
  const booster = card.booster ?? {};
  const legacyTreatments = Array.isArray(booster.treatments) ? booster.treatments : [];
  // Compatibilidade: maximum_treatment era o campo antigo; seu valor selecionado vira o novo piso.
  const minimumTreatment = booster.minimum_treatment ?? booster.maximum_treatment ?? TREATMENT_LEVELS.find(level => legacyTreatments.includes(level)) ?? "none";
  const minimumIndex = TREATMENT_LEVELS.indexOf(minimumTreatment);
  const derivedTreatments = minimumIndex < 0 ? [] : TREATMENT_LEVELS.slice(minimumIndex);
  if (legacyTreatments.includes("reverse-holo")) derivedTreatments.push("reverse-holo");
  // Registros legados preservam a lista explícita; o editor gera a lista a partir do mínimo ao salvar.
  const treatments = Array.isArray(booster.treatments) ? [...booster.treatments] : derivedTreatments;
  return {
    ...card,
    booster: {
      enabled: booster.enabled === true,
      collection: booster.collection ?? null,
      minimum_treatment: minimumTreatment,
      treatments
    }
  };
}

/**
 * @param {object} options
 * @param {object[]} options.cards Catálogo; cada carta usa booster.enabled,
 *   booster.collection e booster.treatments para controlar elegibilidade.
 * @param {object} options.config Configuração com exatamente sete slots colecionáveis.
 * @param {object} options.sparkha Registro da Fagulha garantida, fora do catálogo.
 * @param {string} [options.collection] Coleção a filtrar.
 * @param {() => number} [options.random] Fonte aleatória injetável para testes.
 */
export function generateBooster({ cards, config, sparkha, collection, random = Math.random }) {
  assert(Array.isArray(cards), "cards precisa ser um array.");
  assert(config && Array.isArray(config.slots), "config.slots precisa ser um array.");
  assert(config.slots.length === COLLECTIBLE_SLOTS,
    `O booster precisa configurar exatamente ${COLLECTIBLE_SLOTS} slots colecionáveis.`);
  assert(sparkha && typeof sparkha === "object" && typeof sparkha.id === "string" && sparkha.id.trim(),
    "Informe o registro da Fagulha garantida com id não vazio.");
  assert(typeof random === "function", "random precisa ser uma função.");

  const normalizedCards = cards.map(normalizeCard);
  const ids = new Set();
  for (const card of normalizedCards) {
    assert(!ids.has(card.id), `ID duplicado no catálogo: "${card.id}".`);
    ids.add(card.id);
  }

  const selectedIds = new Set();
  const pulls = [];

  for (let index = 0; index < config.slots.length; index += 1) {
    const slotConfig = config.slots[index];
    const slotNumber = index + 1;
    assert(slotConfig && typeof slotConfig === "object",
      `Configuração inválida no slot ${slotNumber}.`);

    const rarity = weightedChoice(slotConfig.rarityWeights, random,
      `Slot ${slotNumber} / raridades`);
    const treatment = weightedChoice(
      slotConfig.treatmentWeights ?? { none: 1 },
      random,
      `Slot ${slotNumber} / tratamentos`
    );

    const eligible = normalizedCards.filter(card =>
      card.booster.enabled &&
      !selectedIds.has(card.id) &&
      card.rarity === rarity &&
      (collection === undefined || card.booster.collection === collection) &&
      card.booster.treatments.includes(treatment)
    );

    assert(eligible.length > 0,
      `Não há cartas elegíveis para o slot ${slotNumber} (raridade: ${rarity}; tratamento: ${treatment}${collection ? `; coleção: ${collection}` : ""}). O booster não foi completado e nenhuma raridade/tratamento alternativo foi escolhido.`);

    const card = pickOne(eligible, random);
    selectedIds.add(card.id);
    pulls.push({
      slot: slotNumber,
      cardId: card.id,
      name: card.name,
      rarity: card.rarity,
      treatment,
      collectorNumber: card.collector_number ?? null
    });
  }

  return {
    totalCards: BOOSTER_SIZE,
    collectibleCards: COLLECTIBLE_SLOTS,
    guaranteedResourceCards: GUARANTEED_SPARKHA_SLOT,
    collection: collection ?? null,
    pulls,
    guaranteed: {
      slot: "Fagulha",
      card: { ...sparkha },
      guaranteed: true
    }
  };
}

/**
 * Gera um lote completo. Não há duplicatas dentro de cada booster,
 * mas cartas podem repetir entre boosters diferentes.
 */
export function generateBoosters(options, amount, { random = Math.random } = {}) {
  assert(Number.isInteger(amount) && amount > 0,
    "amount precisa ser um inteiro positivo.");
  const boosters = [];
  for (let index = 0; index < amount; index += 1) {
    boosters.push(generateBooster({ ...options, random }));
  }
  return {
    boostersGenerated: amount,
    totalCards: amount * BOOSTER_SIZE,
    totalCollectibleCards: amount * COLLECTIBLE_SLOTS,
    totalGuaranteedSparkhas: amount * GUARANTEED_SPARKHA_SLOT,
    boosters
  };
}

/** Simula lotes e agrega frequência por raridade, tratamento e carta. */
export function simulateBoosters(options, amount, { random = Math.random } = {}) {
  assert(Number.isInteger(amount) && amount > 0,
    "amount precisa ser um inteiro positivo.");
  const rarityCounts = {};
  const treatmentCounts = {};
  const cardCounts = {};
  for (let index = 0; index < amount; index += 1) {
    const booster = generateBooster({ ...options, random });
    for (const pull of booster.pulls) {
      rarityCounts[pull.rarity] = (rarityCounts[pull.rarity] ?? 0) + 1;
      treatmentCounts[pull.treatment] = (treatmentCounts[pull.treatment] ?? 0) + 1;
      cardCounts[pull.cardId] = (cardCounts[pull.cardId] ?? 0) + 1;
    }
  }
  return {
    boostersSimulated: amount,
    totalCollectibleCards: amount * COLLECTIBLE_SLOTS,
    totalGuaranteedSparkhas: amount,
    rarityCounts,
    treatmentCounts,
    cardCounts
  };
}
