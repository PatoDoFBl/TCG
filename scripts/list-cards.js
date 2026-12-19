const fs = require("fs");
const path = require("path");

const cardsPath = path.join(__dirname, "..", "CARTAS", "cartas.json");
const data = JSON.parse(fs.readFileSync(cardsPath, "utf8"));

for (const card of data.cards || []) {
  console.log([
    card.collector_number || "-",
    card.name || "-",
    card.rarity || "-",
    card.element || "-",
    card.design_status || "-",
    card.gameplay_status || "-"
  ].join(" | "));
}
