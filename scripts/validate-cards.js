const fs = require("fs");
const path = require("path");

const cardsPath = path.join(__dirname, "..", "CARTAS", "cartas.json");
const data = JSON.parse(fs.readFileSync(cardsPath, "utf8"));

const errors = [];
const ids = new Set();
const collectorNumbers = new Set();
const allowedRarities = new Set(["Comum", "Incomum", "Rara", "Épica", "Lendária"]);
let previousCollectorValue = null;

function requireText(card, field) {
  if (typeof card[field] !== "string" || card[field].trim() === "") {
    errors.push(`${card.id || "Carta sem id"}: campo obrigatório ausente ou vazio: ${field}`);
  }
}

if (!Array.isArray(data.cards)) {
  errors.push("cartas.json: cards deve ser um array");
} else {
  for (const card of data.cards) {
    requireText(card, "id");
    requireText(card, "name");
    requireText(card, "collector_number");
    requireText(card, "edition_number");
    requireText(card, "card_number");
    requireText(card, "rarity");

    if (typeof card.id === "string") {
      if (ids.has(card.id)) {
        errors.push(`${card.id}: id duplicado`);
      }
      ids.add(card.id);
    }

    if (typeof card.collector_number === "string") {
      if (collectorNumbers.has(card.collector_number)) {
        errors.push(`${card.collector_number}: collector_number duplicado`);
      }
      collectorNumbers.add(card.collector_number);

      const match = /^(\d{2})\/(\d{3})$/.exec(card.collector_number);
      if (!match) {
        errors.push(`${card.collector_number}: formato inválido; esperado EE/CCC`);
      } else {
        const collectorValue = Number(match[1]) * 1000 + Number(match[2]);
        if (previousCollectorValue !== null && collectorValue < previousCollectorValue) {
          errors.push(`${card.collector_number}: catálogo fora de ordem numérica; organize cards por collector_number crescente`);
        }
        previousCollectorValue = collectorValue;
        if (card.edition_number !== match[1]) {
          errors.push(`${card.collector_number}: edition_number deve ser ${match[1]}`);
        }
        if (card.card_number !== match[2]) {
          errors.push(`${card.collector_number}: card_number deve ser ${match[2]}`);
        }
      }
    }

    if (typeof card.rarity === "string" && !allowedRarities.has(card.rarity)) {
      errors.push(`${card.collector_number || card.id}: raridade inválida: ${card.rarity}`);
    }

    if (card.rarity_symbol_source !== "CARTAS/padrao_raridades.svg") {
      errors.push(`${card.collector_number || card.id}: rarity_symbol_source deve apontar para CARTAS/padrao_raridades.svg`);
    }

    if (typeof card.stats !== "object" || card.stats === null) {
      errors.push(`${card.collector_number || card.id}: stats deve ser um objeto`);
    }

    if (!Array.isArray(card.abilities)) {
      errors.push(`${card.collector_number || card.id}: abilities deve ser um array`);
    }

    if (!Array.isArray(card.visual_variants)) {
      errors.push(`${card.collector_number || card.id}: visual_variants deve ser um array`);
    }

    if (card.type === "criatura") {
      const attack = card.base_attack;
      if (!attack || typeof attack !== "object") {
        errors.push((card.collector_number || card.id) + ": criatura deve possuir base_attack");
      } else {
        for (const field of ["name", "description"]) {
          if (typeof attack[field] !== "string" || attack[field].trim() === "") errors.push((card.collector_number || card.id) + ": base_attack." + field + " deve ser preenchido");
        }
        if (!Number.isInteger(attack.damage) || attack.damage < 0) errors.push((card.collector_number || card.id) + ": base_attack.damage deve ser inteiro não negativo");
        if (attack.cost !== 0 || attack.cost_resource !== null) errors.push((card.collector_number || card.id) + ": ataque base deve ter custo 0 e cost_resource null");
        if (card.stats?.attack !== attack.damage) errors.push((card.collector_number || card.id) + ": stats.attack deve coincidir com base_attack.damage");
      }
      if (Array.isArray(card.abilities) && card.abilities.length > 1) errors.push((card.collector_number || card.id) + ": criatura pode ter no máximo um poder adicional");
    } else if ((card.type === "tática" || card.type === "item") && Object.prototype.hasOwnProperty.call(card, "base_attack")) {
      errors.push((card.collector_number || card.id) + ": táticas e itens não devem possuir base_attack");
    }
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`cartas_json_valid: ${data.cards.length} carta(s)`);
