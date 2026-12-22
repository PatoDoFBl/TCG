const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const catalogPath = path.join(root, "CARTAS", "cartas.json");
const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
const cards = Array.isArray(catalog.cards) ? catalog.cards : [];
const warnings = [];
const errors = [];

const treatmentOrder = ["none", "foil", "full-art", "alternate-art", "secret-art"];
const rarityCeilings = {
  Comum: "foil",
  Incomum: "foil",
  Rara: "full-art",
  Épica: "alternate-art",
  Lendária: "secret-art"
};
const approved = value => value === "aprovado" || value === "APROVADO";

function hasUsableAsset(value) {
  if (typeof value !== "string" || !value.trim()) return false;
  if (/^(https?:|data:|blob:)/i.test(value)) return true;
  const absolute = path.resolve(root, value.replace(/\\/g, "/"));
  const relative = path.relative(root, absolute);
  if (relative === ".." || relative.startsWith(".." + path.sep) || path.isAbsolute(relative)) return false;
  return fs.existsSync(absolute) && fs.statSync(absolute).isFile();
}

function hasBaseArtwork(card) {
  if (hasUsableAsset(card.asset) || hasUsableAsset(card.image_url)) return true;
  return (card.visual_variants || []).some(variant =>
    variant && (variant.treatment === "none" || variant.treatment === "base") &&
    (hasUsableAsset(variant.asset) || hasUsableAsset(variant.image_url))
  );
}

const enabled = cards.filter(card => card.booster && card.booster.enabled === true);
const withArtwork = enabled.filter(hasBaseArtwork);
const withoutArtwork = enabled.filter(card => !hasBaseArtwork(card));
const rarityApproved = enabled.filter(card => approved(card.rarity_status));
const numberApproved = enabled.filter(card => approved(card.collector_number_status));

for (const card of enabled) {
  const label = (card.collector_number || card.id || "Carta sem identificação") + " — " + (card.name || "sem nome");
  const booster = card.booster || {};
  if (!hasBaseArtwork(card)) warnings.push(label + ": habilitada para booster, mas sem arte-base disponível.");
  if (!approved(card.rarity_status)) warnings.push(label + ": raridade não aprovada (" + (card.rarity_status || "status ausente") + ").");
  if (!approved(card.collector_number_status)) warnings.push(label + ": numeração não aprovada (" + (card.collector_number_status || "status ausente") + ").");
  if (!Array.isArray(booster.treatments) || booster.treatments.length === 0) {
    errors.push(label + ": carta habilitada sem tratamentos configurados.");
    continue;
  }
  for (const treatment of booster.treatments) {
    if (![...treatmentOrder, "reverse-holo"].includes(treatment)) errors.push(label + ': tratamento desconhecido "' + treatment + '".');
  }
  const ceiling = rarityCeilings[card.rarity];
  if (!ceiling) {
    warnings.push(label + ": raridade sem teto visual reconhecido (" + (card.rarity || "ausente") + ").");
    continue;
  }
  const maxAllowed = treatmentOrder.indexOf(ceiling);
  for (const treatment of booster.treatments) {
    if (treatment !== "reverse-holo" && treatmentOrder.includes(treatment) && treatmentOrder.indexOf(treatment) > maxAllowed) {
      warnings.push(label + ': tratamento "' + treatment + '" excede o teto VIS-001 para ' + card.rarity + ".");
    }
  }
  const declaredMaximum = booster.maximum_treatment;
  if (declaredMaximum && treatmentOrder.includes(declaredMaximum) && treatmentOrder.indexOf(declaredMaximum) > maxAllowed) {
    warnings.push(label + ': maximum_treatment "' + declaredMaximum + '" excede o teto VIS-001 para ' + card.rarity + ".");
  }
}

console.log("AUDITORIA DE PRONTIDÃO DOS BOOSTERS");
console.log("Cartas no catálogo: " + cards.length);
console.log("Habilitadas para booster: " + enabled.length);
console.log("Habilitadas com arte-base: " + withArtwork.length);
console.log("Habilitadas sem arte-base: " + withoutArtwork.length);
console.log("Com raridade aprovada: " + rarityApproved.length + "/" + enabled.length);
console.log("Com numeração aprovada: " + numberApproved.length + "/" + enabled.length);
console.log("Avisos: " + warnings.length + " | Erros de configuração: " + errors.length);
for (const warning of warnings) console.warn("AVISO: " + warning);
for (const error of errors) console.error("ERRO: " + error);
if (errors.length) process.exitCode = 1;
else console.log("Auditoria concluída. Avisos não alteram elegibilidade nem dados do catálogo.");
