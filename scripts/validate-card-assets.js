const fs = require("fs");
const path = require("path");

const repoRoot = path.join(__dirname, "..");
const cardsPath = path.join(repoRoot, "CARTAS", "cartas.json");
const data = JSON.parse(fs.readFileSync(cardsPath, "utf8"));
const errors = [];

function exists(relativePath) {
  return fs.existsSync(path.join(repoRoot, relativePath.replace(/\//g, path.sep)));
}

const rarityStandard = "CARTAS/padrao_raridades.svg";
if (!exists(rarityStandard)) {
  errors.push(`${rarityStandard}: arquivo obrigatório não encontrado`);
}

for (const card of data.cards || []) {
  for (const variant of card.visual_variants || []) {
    if (variant.asset !== null && typeof variant.asset === "string") {
      if (!exists(variant.asset)) {
        errors.push(`${card.collector_number || card.id}: asset inexistente: ${variant.asset}`);
      }
    }
  }
}

const cardsDir = path.join(repoRoot, "CARTAS");
for (const name of fs.readdirSync(cardsDir)) {
  if (!name.toLowerCase().endsWith(".svg")) continue;

  const filePath = path.join(cardsDir, name);
  const text = fs.readFileSync(filePath, "utf8");

  if (!text.includes("<svg")) {
    errors.push(`CARTAS/${name}: raiz SVG não encontrada`);
  }
  if (!text.includes("viewBox=")) {
    errors.push(`CARTAS/${name}: viewBox ausente`);
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log("card_assets_valid");
