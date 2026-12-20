// Editor visual do catálogo e das configurações. Os dados permanecem locais até exportação.
const rarityOptions = ["Comum", "Incomum", "Rara", "Épica", "Lendária"];
const editorCards = [];
const editorSlots = Array.from({length:7}, () => ({rarityWeights:{}, treatmentWeights:{}}));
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
    const treatments=el("label",{class:"editor-field wide"}); treatments.append(el("span",{text:"Tratamentos permitidos (nomes separados por vírgula; use none para versão sem tratamento)"}));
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
    panel.append(el("strong",{text:"Pesos de tratamento"}));
    panel.append(el("p",{class:"note",text:"Cadastre apenas os nomes de tratamento usados nas cartas. Os nomes precisam corresponder exatamente aos tratamentos permitidos no catálogo."}));
    const treatments=el("div",{class:"treatment-rows"});
    Object.entries(slot.treatmentWeights).forEach(([name,weight])=>{
      const treatmentRow=el("div",{class:"treatment-row"});
      const treatmentName=el("div",{class:"editor-field"});treatmentName.append(el("span",{text:"Tratamento"}),el("strong",{text:name}));
      treatmentRow.append(treatmentName);
      treatmentRow.append(field("Peso",weight,v=>slot.treatmentWeights[name]=Number(v),"number"));
      const remove=el("button",{type:"button",class:"secondary",text:"Remover"});
      remove.addEventListener("click",()=>{delete slot.treatmentWeights[name];renderSlotEditor();});
      treatmentRow.append(remove); treatments.append(treatmentRow);
    });
    panel.append(treatments);
    const add=el("button",{type:"button",class:"secondary",text:"Adicionar tratamento"});
    add.addEventListener("click",()=>{
      const name=prompt("Nome exato do tratamento (ex.: none):");
      if(!name||!name.trim())return;
      const key=name.trim();
      if(Object.hasOwn(slot.treatmentWeights,key))return alert("Esse tratamento já existe neste slot.");
      slot.treatmentWeights[key]=0;renderSlotEditor();
    });
    panel.append(add);root.append(panel);
  });
}
function downloadEditorJson(data,name) {
  const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);const a=el("a",{href:url,download:name});a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function validateEditor() {
  if(!editorCards.length)throw new Error("Adicione ao menos uma carta.");
  if(editorCards.some(c=>!c.id.trim()||!c.name.trim()))throw new Error("Todas as cartas precisam de ID e nome.");
  if(new Set(editorCards.map(c=>c.id.trim())).size!==editorCards.length)throw new Error("Há IDs duplicados no catálogo.");
  if(editorCards.some(c=>!c.rarity||!c.booster.treatments.length))throw new Error("Cada carta precisa de raridade e ao menos um tratamento permitido.");
  if(!editorSparkha.id||!editorSparkha.name)throw new Error("Preencha ID e nome da Fagulha.");
  editorSlots.forEach((slot,i)=>{
    if(!Object.values(slot.rarityWeights).some(v=>Number.isFinite(v)&&v>0))throw new Error("Configure ao menos um peso de raridade positivo no slot "+(i+1)+".");
    if(!Object.values(slot.treatmentWeights).some(v=>Number.isFinite(v)&&v>0))throw new Error("Configure ao menos um peso de tratamento positivo no slot "+(i+1)+".");
    if(Object.entries(slot.rarityWeights).some(([,v])=>!Number.isFinite(v)||v<0)||Object.entries(slot.treatmentWeights).some(([,v])=>!Number.isFinite(v)||v<0))throw new Error("Os pesos precisam ser números maiores ou iguais a zero.");
  });
}
document.getElementById("addCardBtn").addEventListener("click",()=>{
  editorCards.push({id:"",name:"",rarity:"Comum",collector_number:"",booster:{enabled:true,collection:"",treatments:["none"]}});
  renderCardEditor();
});
document.getElementById("sparkId").addEventListener("input",e=>editorSparkha.id=e.target.value.trim());
document.getElementById("sparkName").addEventListener("input",e=>editorSparkha.name=e.target.value.trim());
document.getElementById("exportCatalogBtn").addEventListener("click",()=>{
  try { if(!editorCards.length)throw new Error("Adicione ao menos uma carta."); if(editorCards.some(c=>!c.id.trim()||!c.name.trim()))throw new Error("Todas as cartas precisam de ID e nome."); if(new Set(editorCards.map(c=>c.id.trim())).size!==editorCards.length)throw new Error("Há IDs duplicados."); downloadEditorJson({cards:editorCards},"catalogo-cartas.json"); } catch(e){alert(e.message);}
});
document.getElementById("exportConfigBtn").addEventListener("click",()=>{
  try { editorSlots.forEach((s,i)=>{if(!Object.values(s.rarityWeights).some(v=>v>0)||!Object.values(s.treatmentWeights).some(v=>v>0))throw new Error("Configure pesos positivos de raridade e tratamento no slot "+(i+1)+".");}); downloadEditorJson({status:"PROPOSTA / configurar e aprovar odds",slots:editorSlots},"configuracao-booster-7-slots.json"); } catch(e){alert(e.message);}
});
document.getElementById("exportSparkBtn").addEventListener("click",()=>{
  if(!editorSparkha.id||!editorSparkha.name)return alert("Preencha ID e nome da Fagulha.");
  downloadEditorJson(editorSparkha,"fagulha.json");
});
document.getElementById("useEditorDataBtn").addEventListener("click",()=>{
  try {
    validateEditor();
    document.dispatchEvent(new CustomEvent("booster-editor-data",{detail:{cards:editorCards.map(c=>({...c,booster:{...c.booster,treatments:[...c.booster.treatments]}})),config:{status:"PROPOSTA",slots:editorSlots.map(s=>({rarityWeights:{...s.rarityWeights},treatmentWeights:{...s.treatmentWeights}}))},sparkha:{...editorSparkha}}}));
  } catch(error){alert(error.message);}
});
renderCardEditor();renderSlotEditor();
