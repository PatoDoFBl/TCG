const fs = require("fs");
const path = require("path");

const repoRoot = path.join(__dirname, "..");
const cardsPath = path.join(repoRoot, "CARTAS", "cartas.json");
const data = JSON.parse(fs.readFileSync(cardsPath, "utf8"));
const errors = [];

function validateAssetReference(card, field, source) {
  const label = card.collector_number || card.id || "Carta sem identificação";
  if (source === null || source === undefined) return;
  if (typeof source !== "string" || source.trim() === "") {
    errors.push(`${label}: ${field} deve ser um caminho, URL ou null`);
    return;
  }

  // URLs e imagens incorporadas não representam arquivos locais do repositório.
  if (/^(https?:|data:|blob:)/i.test(source)) return;

  const normalized = source.replace(/\\/g, "/");
  const absolutePath = path.resolve(repoRoot, normalized);
  const relativePath = path.relative(repoRoot, absolutePath);
  if (relativePath === ".." || relativePath.startsWith(".." + path.sep) || path.isAbsolute(relativePath)) {
    errors.push(`${label}: ${field} aponta para fora do repositório: ${source}`);
    return;
  }

  if (!fs.existsSync(absolutePath) || !fs.statSync(absolutePath).isFile()) {
    errors.push(`${label}: ${field} inexistente ou não é arquivo: ${source}`);
    return;
  }

  // Também bloqueia symlinks que resolvam para fora da árvore do repositório.
  const realRoot = fs.realpathSync(repoRoot);
  const realAsset = fs.realpathSync(absolutePath);
  const realRelative = path.relative(realRoot, realAsset);
  if (realRelative === ".." || realRelative.startsWith(".." + path.sep) || path.isAbsolute(realRelative)) {
    errors.push(`${label}: ${field} resolve para fora do repositório: ${source}`);
  }
}

const rarityStandard = "CARTAS/padrao_raridades.svg";
if (!fs.existsSync(path.join(repoRoot, rarityStandard))) {
  errors.push(`${rarityStandard}: arquivo obrigatório não encontrado`);
}

if (!Array.isArray(data.cards)) {
  errors.push("cartas.json: cards deve ser um array");
} else {
  for (const card of data.cards) {
    // A arte principal também é consumida pelo editor e pelo gerador.
    validateAssetReference(card, "asset", card.asset);
    validateAssetReference(card, "image_url", card.image_url);

    for (const [index, variant] of (card.visual_variants || []).entries()) {
      if (!variant || typeof variant !== "object" || Array.isArray(variant)) {
        errors.push(`${card.collector_number || card.id}: visual_variants[${index}] deve ser um objeto`);
        continue;
      }
      validateAssetReference(card, `visual_variants[${index}].asset`, variant.asset);
      validateAssetReference(card, `visual_variants[${index}].image_url`, variant.image_url);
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
