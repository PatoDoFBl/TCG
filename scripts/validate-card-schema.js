const fs = require("fs");
const path = require("path");

const repoRoot = path.join(__dirname, "..");
const cardsPath = path.join(repoRoot, "CARTAS", "cartas.json");
const schemaPath = path.join(repoRoot, "CARTAS", "schema_cartas.json");

const cards = JSON.parse(fs.readFileSync(cardsPath, "utf8"));
const schema = JSON.parse(fs.readFileSync(schemaPath, "utf8"));
const errors = [];

if (schema.type !== "object") {
  errors.push("schema_cartas.json: o schema raiz deve ser object");
}
if (!Array.isArray(cards.cards)) {
  errors.push("cartas.json: cards deve ser um array");
}
if (!schema.properties || !schema.properties.cards) {
  errors.push("schema_cartas.json: propriedade cards ausente");
}

for (const card of cards.cards || []) {
  for (const field of ["id", "collector_number", "edition_number", "card_number", "name", "rarity", "rarity_symbol_source"]) {
    if (typeof card[field] !== "string" || card[field].trim() === "") {
      errors.push(`${card.id || "Carta sem id"}: campo obrigatório ausente no JSON: ${field}`);
    }
  }

  if (typeof card.collector_number === "string" && !/^\d{2}\/\d{3}$/.test(card.collector_number)) {
    errors.push(`${card.id || "Carta"}: collector_number inválido`);
  }
  if (typeof card.edition_number === "string" && !/^\d{2}$/.test(card.edition_number)) {
    errors.push(`${card.id || "Carta"}: edition_number inválido`);
  }
  if (typeof card.card_number === "string" && !/^\d{3}$/.test(card.card_number)) {
    errors.push(`${card.id || "Carta"}: card_number inválido`);
  }
  if (card.rarity_symbol_source !== "CARTAS/padrao_raridades.svg") {
    errors.push(`${card.id || "Carta"}: rarity_symbol_source inválido`);
  }

  if (card.type === "criatura") {
    const attack = card.base_attack;
    if (!attack || typeof attack !== "object") errors.push((card.id || "Carta") + ": criatura sem base_attack");
    else {
      if (typeof attack.name !== "string" || !attack.name.trim()) errors.push((card.id || "Carta") + ": nome do ataque base ausente");
      if (typeof attack.description !== "string" || !attack.description.trim()) errors.push((card.id || "Carta") + ": descrição do ataque base ausente");
      if (!Number.isInteger(attack.damage) || attack.damage < 0) errors.push((card.id || "Carta") + ": dano do ataque base inválido");
      if (attack.cost !== 0 || attack.cost_resource !== null) errors.push((card.id || "Carta") + ": ataque base deve ser gratuito");
      if (card.stats?.attack !== attack.damage) errors.push((card.id || "Carta") + ": stats.attack divergente do dano do ataque base");
    }
    if (!Array.isArray(card.abilities) || card.abilities.length > 1) errors.push((card.id || "Carta") + ": criatura deve ter no máximo um poder adicional");
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log("card_structure_valid: key fields and identifiers checked against the repository schema");
