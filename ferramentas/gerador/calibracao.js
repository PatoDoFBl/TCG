import { PRINT_CARD_WIDTH_MM as scaledW, PRINT_CARD_HEIGHT_MM as scaledH } from "../../scripts/print-sheet-layout.mjs";

const centerKey = "tcg-duplex-mm-v1";
const layoutKey = "tcg-layout-v2";
let mode = "exact";
function geometry() {
  const compensated = mode === "center";
  const w = compensated ? scaledW : 63;
  const h = compensated ? scaledH : 88;
  const x = mode === "fixed" ? 10 : (210 - 3*w)/2;
  const y = mode === "fixed" ? 10 : (297 - 3*h)/2;
  return { x, y, w, h, mirror: 210 - 2*x - 3*w };
}
function layoutCss() {
  if (mode === "center") return "";
  const {x, y, w, h, mirror} = geometry();
  return `.sheet.sheet{box-sizing:border-box;gap:0;justify-content:start;align-content:start;
    padding:${y}mm 0 0 ${x}mm;grid-template-columns:repeat(3,${w}mm);grid-template-rows:repeat(3,${h}mm)}
    .sheet.back-sheet{padding-left:${x+mirror}mm}
    .sheet.sheet::before{top:3.5mm}
    .sheet :is(.print-card,.card),.sheet :is(.print-card,.card)>img{width:${w}mm;height:${h}mm}`;
}
const zero = { x: 0, y: 0 };
let applied = zero;
const feedLabel = "ESTE LADO PARA CIMA · Face em branco voltada para você";
const topGuide = "↑ TOPO · FRENTE     |     " + feedLabel;

export function feedGuideCss() {
  const front = ".sheet:not(.back-sheet)";
  if (applied.edge === "top") return layoutCss() + front + '::before{content:"' + topGuide + '"}';
  return layoutCss() + front + '::after{content:"' + feedLabel + '";position:absolute;left:0;bottom:4.2mm;width:100%;height:3mm;text-align:center;font:bold 8pt/3mm Arial,sans-serif;color:#111;white-space:nowrap}';
}

export function validOffset(p) {
  return [p?.x, p?.y].every(n => Number.isFinite(n) && Math.abs(n) <= 3 && Number(n.toFixed(1)) === n);
}

export function backShift() {
  return "translate(" + applied.x + "mm," + applied.y + "mm)";
}

export function alignmentHtml(p) {
  if (!validOffset(p)) throw new Error("Ajuste de verso inválido.");
  const {x, y, w, h, mirror} = geometry();
  const cx = x + 1.5*w, cy = y + 1.5*h;
  let grid = "";
  for (let i = 0; i <= 3; i++) {
    grid += `<path d="M${x+i*w} ${y}v${3*h} M${x} ${y+i*h}h${3*w}"/>`;
  }
  // Cruzes centrais são simétricas quando vistas contra a luz.
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      grid += `<path stroke-width=".25" transform="translate(${x+(col+.5)*w} ${y+(row+.5)*h})" d="M-4 0H4 M0 -4V4"/>`;
    }
  }
  let ticks = "";
  for (let i = -5; i <= 5; i++) {
    if (!i) continue;
    const r = Math.abs(i) === 5 ? 1 : .5;
    ticks += `M${i} ${-r}v${2*r} M${-r} ${i}h${2*r} `;
  }
  const ruler = `<path transform="translate(${cx} ${cy})" d="M-5 0H5 M0 -5V5 ${ticks}"/>`;
  const target = `<circle cx="${cx}" cy="${cy}" r="1.5" stroke-width=".22"/>`;
  const page = back => `<section><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297">
    <text x="105" y="6.2" font-size="3" font-weight="bold">${back ? "↑ TOPO · VERSO · CÍRCULO" : p.edge === "top" ? topGuide : "↑ TOPO · FRENTE"}</text>
    <g fill="none" stroke="black" stroke-width=".12" transform="translate(${back ? p.x + mirror : 0} ${back ? p.y : 0})">${grid}${back ? target : ruler}</g>
    <text x="105" y="292" font-size="2.9" font-weight="bold">${back ? (mode === "fixed" ? "Margem fixa 10 mm" : mode === "exact" ? "Centralizado 100%" : "Compensação 3%") + " · Verso em mm · X " + p.x + " · Y " + p.y : p.edge === "top" ? "Prova de registro · A4 · 100%" : feedLabel}</text>
  </svg></section>`;
  return `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>TCG · Prova de registro</title>
    <style>@page{size:A4 portrait;margin:0}body{margin:0;font:14px Arial}section,svg{display:block;width:210mm;height:297mm}
    text{text-anchor:middle;font-family:Arial,sans-serif}section{break-inside:avoid}section+section{break-before:page}
    @media screen{body{background:#ddd}section{background:white;margin:12px auto}nav{padding:12px}}
    @media print{nav{display:none}}</style><body><nav><button onclick="window.print()">Imprimir ou salvar PDF</button>
    A4, 100%, sem margens. No manual, imprima apenas a página 1 e depois a 2 na outra face.</nav>
    ${page(false)}${page(true)}</body></html>`;
}

export function setupCalibration() {
  const el = id => document.getElementById(id);
  const side = el("viewSide");
  function explain() {
    el("viewHelp").textContent = side.value === "front"
      ? "Pela frente, aumentar X move o dorso à esquerda. Diminuir X move à direita. Aumentar Y move para baixo e diminuir Y move para cima."
      : "Pelo verso, aumentar X move o dorso à direita. Diminuir X move à esquerda. Aumentar Y move para baixo e diminuir Y move para cima.";
  }
  side.onchange = explain;
  explain();
  const x = el("backX"), y = el("backY"), msg = el("duplexStatus");
  function show(p, status) {
    applied = p;
    el("feedEdge").value = p.edge === "top" ? "top" : "bottom";
    el("feedGuideStyle").textContent = feedGuideCss();
    x.value = p.x;
    y.value = p.y;
    document.documentElement.style.setProperty("--back-shift", backShift());
    msg.textContent = status + " · X " + p.x + " mm · Y " + p.y + " mm";
  }
  const layout = el("sheetOrigin");
  let key = centerKey;
  function switchLayout() {
    mode = layout.value;
    key = mode === "fixed" ? "tcg-fixed10-mm-v1" : mode === "exact" ? "tcg-exact-mm-v1" : centerKey;
    try {
      const stored = JSON.parse(localStorage.getItem(key));
      const original = JSON.parse(localStorage.getItem(centerKey));
      show(validOffset(stored) ? stored : { ...zero, edge: original?.edge }, "Perfil ativo");
      localStorage.setItem(layoutKey, layout.value);
    } catch { show(zero, "Perfil local indisponível"); }
  }
  try { const preferred = localStorage.getItem(layoutKey); layout.value = ["fixed","center"].includes(preferred) ? preferred : "exact"; }
  catch { layout.value = "exact"; }
  layout.onchange = switchLayout;
  switchLayout();
  function save(reset) {
    const p = reset ? zero : { x: x.valueAsNumber, y: y.valueAsNumber, edge: el("feedEdge").value };
    if (!validOffset(p)) {
      msg.textContent = "Informe X e Y de −3 a +3 mm com até uma casa decimal. O perfil anterior continua ativo.";
      return false;
    }
    try {
      if (reset) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(p));
      show(p, reset ? "Perfil zerado" : "Perfil salvo neste navegador");
    } catch { show(p, "Aplicado apenas nesta aba. Armazenamento indisponível"); }
    return true;
  }
  for (const input of [x,y,el("feedEdge")]) input.addEventListener("input", () => {
    msg.textContent = "Alteração pendente. Salve para aplicar aos lotes.";
  });
  el("saveOffset").onclick = () => save(false);
  el("resetOffset").onclick = () => save(true);
  el("alignmentProof").onclick = () => {
    if (!save(false)) return;
    const popup = window.open("", "_blank");
    if (!popup) { msg.textContent = "Permita pop-ups para abrir a prova."; return; }
    popup.document.open();
    popup.document.write(alignmentHtml(applied));
    popup.document.close();
  };
}
