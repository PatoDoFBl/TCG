const fs = require("fs");
const path = require("path");

const decisionsPath = path.join(__dirname, "..", "DECISOES.md");
const text = fs.readFileSync(decisionsPath, "utf8");
const errors = [];
const ids = new Set();

const headings = [...text.matchAll(/^###\s+([A-Z][A-Z0-9-]+)\b.*$/gm)]
  .map((match) => match[1]);

for (const id of headings) {
  if (ids.has(id)) {
    errors.push(`ID duplicado em DECISOES.md: ${id}`);
  }
  ids.add(id);
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`decisions_valid: ${ids.size} id(s)`);
