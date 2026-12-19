const fs = require("fs");
const path = require("path");

const repoRoot = path.join(__dirname, "..");
const trackedFiles = [
  "README.md",
  "BIBLIA_DO_JOGO.md",
  "DECISOES.md",
  "REGRAS/README.md",
  "CARTAS/modelo_de_carta.md",
  "UNIVERSO/direcao_tematica.md",
  "BALANCEAMENTO/testes.md",
  "IDEIAS/backlog.md",
  "BETA/README.md"
];

const markers = [
  "PROPOSTA",
  "EM TESTE",
  "EM ABERTO",
  "APROVADO",
  "DESCARTADO",
  "Status:",
  "Estado atual",
  "Status geral"
];

const errors = [];

for (const relativePath of trackedFiles) {
  const absolutePath = path.join(repoRoot, relativePath.replace(/\//g, path.sep));
  if (!fs.existsSync(absolutePath)) {
    errors.push(`${relativePath}: arquivo não encontrado`);
    continue;
  }

  const text = fs.readFileSync(absolutePath, "utf8");
  if (!markers.some((marker) => text.includes(marker))) {
    errors.push(`${relativePath}: nenhum marcador de status encontrado`);
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log("status_markers_valid");
