const fs = require("fs");
const path = require("path");

const repoRoot = path.join(__dirname, "..");
const errors = [];

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === ".git" || entry.name === "node_modules" || entry.name === ".copilot") {
      return [];
    }
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return walk(fullPath);
    return entry.isFile() && entry.name.toLowerCase().endsWith(".md") ? [fullPath] : [];
  });
}

for (const filePath of walk(repoRoot)) {
  const text = fs.readFileSync(filePath, "utf8");
  const links = [...text.matchAll(/\[[^\]]+\]\(([^)#]+)(?:#[^)]+)?\)/g)]
    .map((match) => match[1])
    .filter((target) => !/^(?:https?:|mailto:|#)/i.test(target));

  for (const target of links) {
    const decoded = decodeURIComponent(target.trim());
    const absoluteTarget = path.resolve(path.dirname(filePath), decoded);
    if (!fs.existsSync(absoluteTarget)) {
      const relativeFile = path.relative(repoRoot, filePath).replace(/\\/g, "/");
      errors.push(`${relativeFile}: link local inexistente: ${target}`);
    }
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log("local_markdown_links_valid");
