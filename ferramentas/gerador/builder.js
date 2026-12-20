// Editor visual de catálogo e probabilidades. Mantém os dados locais no navegador.
const rarityOptions = ["Comum", "Incomum", "Rara", "Épica", "Lendária"];
const treatmentOptions = ["none", "foil", "reverse_holo", "full_art", "alternate_art", "secret_art"];
const editorCards = [];
const editorSlots = Array.from({length:7}, () => ({rarityWeights:{}, treatmentWeights:{none:1}}));
let editorSparkha = {id:"", name:""};

function el(tag, attrs={}, children=[]) {
  const node=document.createElement(tag);
  for (const [key,value] of Object.entries(attrs)) {
    if (key==="text") node.textContent=value;
    else if (key==="class") node.className=value;
    else node.setAttribute(key,value);
  }
  for (const child of children) node.append(child);
  return node;
}
function field(label, value, onChange, type="text") {
  const wrap=el("label",{class:"editor-field"});
  wrap.append(el("span",{text:label}));
  const input=el("input",{type,value:String(value??"")});
  input.addEventListener("input",()=>onChange(input.value));
  wrap.append(input);
  return wrap;
}
function renderCardEditor() {
  const root=document.getElementById("cardEditorRows"); root.replaceChildren();
  editorCards.forEach((card,index)=>{
    const row=el("div",{class:"editor-card"});
    row.append(field("ID",card.id,v=>card.id=v));
    row.append(field("Nome",card.name,v=>card.name=v));
    row.append(field("Nº colecionador",card.collector_number,v=>card.collector_number=v));
    const rarity=el("label",{class:"editor-field"}); rarity.append(el("span",{text:"Raridade"}));
    const select=el("select"); rarityOptions.forEach(r=>select.append(el("option",{value:r,text:r}))); select.value=card.rarity;
    select.addEventListener("change",()=>card.rarity=select.value); rarity.append(select); row.append(rarity);
    row.append(field("Coleção",card.booster.collection,v=>card.booster.collection=v));
    const enabled=el("label",{class:"editor-check"}); const check=el("input",{type:"checkbox"}); check.checked=card.booster.enabled; check.addEventListener("change",()=>card.booster.enabled=check.checked); enabled.append(check,el("span",{text:"Elegível para booster"})); row.append(enabled);
    const treatments=el("label",{class:"editor-field wide"}); treatments.append(el("span",{text:"Tratamentos permitidos (separados por vírgula)"}));
    const ti=el("input",{type:"text",value:card.booster.treatments.join(", ")}); ti.addEventListener("input",()=>card.booster.treatments=ti.value.split(",").map(x=>x.trim()).filter(Boolean)); treatments.append(ti); row.append(treatments);
    const remove=el("button",{type:"button",class:"secondary",text:"Remover"}); remove.addEventListener("click",()=>{editorCards.splice(index,1);renderCardEditor();}); row.append(remove);
    root.append(row);
  });
}
function renderSlotEditor() {
  const root=document.getElementById("slotEditorRows"); root.replaceChildren();
  editorSlots.forEach((slot,index)=>{
    const panel=el("div",{class:"slot-editor"});
    panel.append(el("h3",{text:"Slot "+(index+1)}));
    const rarities=el("div",{class:"weight-grid"});
    rarityOptions.forEach(r=>{
      const input=el("input",{type:"number",min:"0",step:"any",placeholder:"0",value:slot.rarityWeights[r]??0});
      input.addEventListener("input",()=>slot.rarityWeights[r]=Number(input.value));
      const wrap=el("label",{class:"editor-field"});wrap.append(el("span",{text:r}),input);rarities.append(wrap);
    });
    panel.append(el("strong",{text:"Pesos de raridade"}),rarities);
    const treatments=el("div",{class:"weight-grid"});
    treatmentOptions.forEach(t=>{
      const input=el("input",{type:"number",min:"0",step:"any",placeholder:"0",value:slot.treatmentWeights[t]??0});
      input.addEventListener("input",()=>slot.treatmentWeights[t]=Number(input.value));
      const wrap=el("label",{class:"editor-field"});wrap.append(el("span",{text:t}),input);treatments.append(wrap);
    });
    panel.append(el("strong",{text:"Pesos de tratamento"}),treatments);root.append(panel);
  });
}
function downloadEditorJson(data,name) {
  const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);const a=el("a",{href:url,download:name});a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
document.getElementById("addCardBtn").addEventListener("click",()=>{
  editorCards.push({id:"",name:"",rarity:"Comum",collector_number:"",booster:{enabled:true,collection:"",treatments:["none"]}});
  renderCardEditor();
});
document.getElementById("sparkId").addEventListener("input",e=>editorSparkha.id=e.target.value.trim());
document.getElementById("sparkName").addEventListener("input",e=>editorSparkha.name=e.target.value.trim());
document.getElementById("exportCatalogBtn").addEventListener("click",()=>{
  if(!editorCards.length) return alert("Adicione ao menos uma carta.");
  if(editorCards.some(c=>!c.id.trim()||!c.name.trim())) return alert("Todas as cartas precisam de ID e nome.");
  const ids=editorCards.map(c=>c.id);if(new Set(ids).size!==ids.length)return alert("Há IDs duplicados.");
  downloadEditorJson({cards:editorCards},"catalogo-cartas.json");
});
document.getElementById("exportConfigBtn").addEventListener("click",()=>{
  if(editorSlots.some(s=>!Object.values(s.rarityWeights).some(v=>v>0)||!Object.values(s.treatmentWeights).some(v=>v>0))) return alert("Cada slot precisa ter ao menos um peso positivo em raridade e tratamento.");
  downloadEditorJson({status:"PROPOSTA / configurar e aprovar odds",slots:editorSlots},"configuracao-booster-7-slots.json");
});
document.getElementById("exportSparkBtn").addEventListener("click",()=>{
  if(!editorSparkha.id||!editorSparkha.name)return alert("Preencha ID e nome da Fagulha.");
  downloadEditorJson(editorSparkha,"fagulha.json");
});
document.getElementById("useEditorDataBtn").addEventListener("click",()=>{
  if(!editorCards.length||editorCards.some(c=>!c.id.trim()||!c.name.trim()))return alert("Cadastre cartas com ID e nome antes de usar.");
  if(!editorSparkha.id||!editorSparkha.name)return alert("Preencha ID e nome da Fagulha.");
  if(editorSlots.some(s=>!Object.values(s.rarityWeights).some(v=>v>0)||!Object.values(s.treatmentWeights).some(v=>v>0)))return alert("Configure pesos positivos para os sete slots.");
  document.dispatchEvent(new CustomEvent("booster-editor-data",{detail:{cards:editorCards.map(c=>({...c,booster:{...c.booster,treatments:[...c.booster.treatments]}})),config:{status:"PROPOSTA",slots:editorSlots.map(s=>({rarityWeights:{...s.rarityWeights},treatmentWeights:{...s.treatmentWeights}}))},sparkha:{...editorSparkha}}}));
});
renderCardEditor();renderSlotEditor();
