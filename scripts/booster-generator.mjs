/**
 * Gerador reutilizável de boosters do TCG.
 * Não define probabilidades oficiais: elas são fornecidas na configuração.
 */

export const COLLECTIBLE_SLOTS = 8;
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
const SUPPORTED_TREATMENTS = new Set([...TREATMENT_LEVELS, "reverse-holo"]);
const RARITY_TREATMENT_CEILINGS = {"Comum":"foil","Incomum":"foil","Rara":"full-art","Épica":"alternate-art","Lendária":"secret-art"};

// PROMO-001 reserva somente as Artes Secretas destas duas cartas.
export function hasPromoSecret(card) {
  return ["01/001", "01/002"].includes(String(card?.collector_number ?? "").trim());
}

export function isBoosterEnabled(card) {
  return card?.booster?.enabled === true;
}

function normalizeCard(card) {
  assert(card && typeof card === "object", "Cada carta precisa ser um objeto.");
  assert(typeof card.id === "string" && card.id.trim(),
    "Cada carta precisa ter um id único e não vazio.");
  assert(typeof card.name === "string" && card.name.trim(),
    `Carta "${card.id}" precisa ter um nome.`);
  assert(typeof card.rarity === "string" && card.rarity.trim(),
    `Carta "${card.id}" precisa ter raridade-base.`);
  const booster = card.booster ?? {};
  const ceiling = RARITY_TREATMENT_CEILINGS[card.rarity] ?? "none";
  const ceilingIndex = TREATMENT_LEVELS.indexOf(ceiling);
  const declaredTreatments = booster.treatments ?? ["none"];
  assert(Array.isArray(declaredTreatments), `Carta "${card.id}" precisa informar treatments como array.`);
  for (const treatment of declaredTreatments) {
    assert(SUPPORTED_TREATMENTS.has(treatment),
      `Carta "${card.id}" declara tratamento desconhecido: "${treatment}".`);
  }
  // O editor grava "" quando o rascunho ainda não tem teto de tratamento.
  const enabled = isBoosterEnabled(card);
  const declaredMaximum = !enabled && booster.maximum_treatment === "" ? undefined : booster.maximum_treatment;
  const maximum = declaredMaximum ?? [...TREATMENT_LEVELS].reverse().find(level => declaredTreatments.includes(level)) ?? "none";
  assert(TREATMENT_LEVELS.includes(maximum),
    `Carta "${card.id}" declara maximum_treatment inválido: "${maximum}".`);
  const rarityMaximum = TREATMENT_LEVELS.indexOf(maximum) > ceilingIndex ? ceiling : maximum;
  const effectiveMaximum = hasPromoSecret(card) && rarityMaximum === "secret-art"
    ? "alternate-art" : rarityMaximum;
  const allowedTreatments = declaredTreatments
    .filter(treatment => treatment === "reverse-holo" || TREATMENT_LEVELS.indexOf(treatment) <= TREATMENT_LEVELS.indexOf(effectiveMaximum));
  return {
    ...card,
    booster: {
      enabled,
      collection: booster.collection ?? null,
      maximum_treatment: effectiveMaximum,
      treatments: allowedTreatments
    }
  };
}

/**
 * @param {object} options
 * @param {object[]} options.cards Catálogo; cada carta usa booster.enabled,
 *   booster.collection e booster.treatments para controlar elegibilidade.
 * @param {object} options.config Configuração com oito slots colecionáveis (sete em chamadas legadas).
 * @param {object} options.sparkha Registro da Fagulha garantida, fora do catálogo.
 * @param {string} [options.collection] Coleção a filtrar.
 * @param {() => number} [options.random] Fonte aleatória injetável para testes.
 */
export function generateBooster({ cards, config, sparkha, collection, random = Math.random }) {
  assert(Array.isArray(cards), "cards precisa ser um array.");
  assert(config && Array.isArray(config.slots), "config.slots precisa ser um array.");
  assert(config.slots.length === COLLECTIBLE_SLOTS || config.slots.length === 7,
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

  // No protótipo, reserve primeiro os acabamentos escassos do fim do pacote.
  const compatible = config.availableOnly === true;
  const order = Array.from(config.slots.keys());
  if (compatible) order.reverse();
  for (const index of order) {
    const slotConfig = config.slots[index];
    const slotNumber = index + 1;
    assert(slotConfig && typeof slotConfig === "object",
      `Configuração inválida no slot ${slotNumber}.`);

    let rarityWeights = slotConfig.rarityWeights;
    const disabledTreatments = new Set(config.disabledTreatments ?? []);
    const rawTreatmentWeights = slotConfig.treatmentWeights ?? { none: 1 };
    let treatmentWeights = Object.fromEntries(Object.entries(rawTreatmentWeights).filter(([name]) => !disabledTreatments.has(name)));
    assert(Object.keys(treatmentWeights).length > 0,
      `Slot ${slotNumber} / tratamentos: nenhum tratamento ativo após as exclusões globais. Habilite ao menos um tratamento para continuar.`);
    for (const treatmentName of Object.keys(treatmentWeights)) {
      assert(SUPPORTED_TREATMENTS.has(treatmentName),
        `Slot ${slotNumber}: tratamento desconhecido "${treatmentName}".`);
    }
    let pool;
    if (compatible) {
      validateWeights(rarityWeights, "Raridades do slot " + slotNumber);
      validateWeights(treatmentWeights, "Tratamentos do slot " + slotNumber);
      pool = normalizedCards.filter(card => card.booster.enabled &&
        !selectedIds.has(card.id) &&
        (collection === undefined || card.booster.collection === collection) &&
        card.booster.treatments.some(t => treatmentWeights[t] > 0));
      const available = new Set(pool.map(card => card.rarity));
      rarityWeights = Object.fromEntries(Object.entries(rarityWeights)
        .filter(([rarity, weight]) => weight > 0 && available.has(rarity)));
      assert(Object.keys(rarityWeights).length,
        "Não há cartas elegíveis para o slot " + slotNumber +
        " com os pesos e tratamentos ativos. Confira a coleção e os acabamentos.");
    }
    const rarity = weightedChoice(rarityWeights, random, `Slot ${slotNumber} / raridades`);
    if (compatible) {
      const treatments = new Set(pool.filter(card => card.rarity === rarity)
        .flatMap(card => card.booster.treatments));
      treatmentWeights = Object.fromEntries(Object.entries(treatmentWeights)
        .filter(([key]) => treatments.has(key)));
    }
    const treatment = weightedChoice(
      treatmentWeights,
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

  if (compatible) pulls.reverse();
  const chance = config.replaceSparkPercent ?? 0;
  assert(Number.isFinite(chance) && chance >= 0 && chance <= 100,
    "A chance de substituir a Fagulha deve estar entre 0 e 100%.");
  assert(!chance || config.slots.length === 8, "A substituição exige oito slots colecionáveis.");
  const replace = chance > 0 && validateRandom(random) < chance / 100;
  if (replace) {
    const pool = normalizedCards.filter(card => card.booster.enabled &&
      !selectedIds.has(card.id) && card.booster.treatments.includes("none") &&
      (collection === undefined || card.booster.collection === collection));
    assert(!config.disabledTreatments?.includes("none") && pool.length,
      "Não há carta-base distinta elegível para o slot 9.");
    const card = pickOne(pool, random);
    pulls.push({ slot: 9, cardId: card.id, name: card.name, rarity: card.rarity,
      treatment: "none", collectorNumber: card.collector_number ?? null });
  }
  return {
    totalCards: config.slots.length + GUARANTEED_SPARKHA_SLOT,
    collectibleCards: pulls.length,
    guaranteedResourceCards: replace ? 0 : 1,
    collection: collection ?? null,
    pulls,
    guaranteed: replace ? null : {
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
    totalCards: amount * (options.config.slots.length + GUARANTEED_SPARKHA_SLOT),
    totalCollectibleCards: boosters.reduce((sum, b) => sum + b.pulls.length, 0),
    totalGuaranteedSparkhas: boosters.filter(b => b.guaranteed).length,
    boosters
  };
}

/** Simula lotes e agrega frequência por raridade, tratamento e carta. */
export function simulateBoosters(options, amount, { random = Math.random } = {}) {
  assert(Number.isInteger(amount) && amount > 0,
    "amount precisa ser um inteiro positivo.");
  let resources = 0;
  const rarityCounts = {};
  const treatmentCounts = {};
  const cardCounts = {};
  for (let index = 0; index < amount; index += 1) {
    const booster = generateBooster({ ...options, random });
    resources += booster.guaranteedResourceCards;
    for (const pull of booster.pulls) {
      rarityCounts[pull.rarity] = (rarityCounts[pull.rarity] ?? 0) + 1;
      treatmentCounts[pull.treatment] = (treatmentCounts[pull.treatment] ?? 0) + 1;
      cardCounts[pull.cardId] = (cardCounts[pull.cardId] ?? 0) + 1;
    }
  }
  return {
    boostersSimulated: amount,
    totalCollectibleCards: Object.values(cardCounts).reduce((sum, n) => sum + n, 0),
    totalGuaranteedSparkhas: resources,
    rarityCounts,
    treatmentCounts,
    cardCounts
  };
}

// Prova de corte opcional. Não altera a configuração de sorteio do usuário.
export function generatePrintProof(cards, sparkha) {
  const codes = ["01/004", "01/005", "01/010", "01/011", "01/012", "01/006", "01/007", "01/003"];
  const selected = codes.map(code => {
    const matches = cards.filter(card => card.collector_number === code && isBoosterEnabled(card));
    assert(matches.length === 1, "A prova precisa de uma única carta habilitada para " + code + ".");
    return matches[0];
  });
  const slots = ["Comum", "Comum", "Comum", "Comum", "Comum", "Incomum", "Incomum", "Rara"]
    .map(rarity => ({ rarityWeights: { [rarity]: 1 }, treatmentWeights: { none: 1 } }));
  const resource = sparkha?.id?.trim() && sparkha?.name?.trim()
    ? sparkha : { id: "prova-fagulha", name: "Fagulha" };
  return generateBoosters({ cards: selected, config: { slots }, sparkha: resource }, 1, { random: () => 0 });
}
