import { PRINT_CARD_WIDTH_MM as w, PRINT_CARD_HEIGHT_MM as h } from "../../scripts/print-sheet-layout.mjs";

const key = "tcg-duplex-mm-v1";
const zero = { x: 0, y: 0 };
let applied = zero;

export function validOffset(p) {
  return [p?.x, p?.y].every(n => Number.isFinite(n) && Math.abs(n) <= 3 && Number(n.toFixed(1)) === n);
}

export function backShift() {
  return "translate(" + applied.x + "mm," + applied.y + "mm)";
}

export function alignmentHtml(p) {
  if (!validOffset(p)) throw new Error("Ajuste de verso inválido.");
  const x = (210 - 3*w)/2, y = (297 - 3*h)/2;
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
  const page = back => `<section><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297">
    <text x="105" y="6.7" font-size="3" font-weight="bold">↑ TOPO · ${back ? "VERSO" : "FRENTE"}</text>
    <g fill="none" stroke="black" stroke-width=".12" transform="translate(${back ? p.x : 0} ${back ? p.y : 0})">${grid}</g>
    <text x="105" y="292" font-size="2.6">${back ? "Verso em mm · X " + p.x + " · Y " + p.y : "Prova de registro · A4 · 100% · sem ajuste à página"}</text>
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
  const x = el("backX"), y = el("backY"), msg = el("duplexStatus");
  function show(p, status) {
    applied = p;
    x.value = p.x;
    y.value = p.y;
    document.documentElement.style.setProperty("--back-shift", backShift());
    msg.textContent = status + " · X " + p.x + " mm · Y " + p.y + " mm";
  }
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    show(validOffset(stored) ? stored : zero, "Perfil ativo");
  } catch { show(zero, "Perfil local indisponível"); }
  function save(reset) {
    const p = reset ? zero : { x: x.valueAsNumber, y: y.valueAsNumber };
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
  for (const input of [x,y]) input.addEventListener("input", () => {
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
