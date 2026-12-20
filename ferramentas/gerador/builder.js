// Editor visual do catálogo e das configurações. Rascunho salvo somente neste navegador.
const rarityOptions = ["Comum", "Incomum", "Rara", "Épica", "Lendária"];
const STORAGE_KEY = "tcg-booster-editor-draft-v1";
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
function saveDraft() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({cards:editorCards,slots:editorSlots,sparkha:editorSparkha})); }
  catch { setEditorStatus("Não foi possível salvar o rascunho neste navegador. Exporte os JSONs para não perder os dados.", true); }
}
function setEditorStatus(message, error=false) {
  const node=document.getElementById("editorStatus");
  if(node){node.textContent=message;node.className="status"+(error?" error":" ok");}
}
function restoreDraft() {
  try {
    const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||"null");
    if(!saved)return;
    if(Array.isArray(saved.cards)) editorCards.push(...saved.cards);
    if(Array.isArray(saved.slots)&&saved.slots.length===7) saved.slots.forEach((s,i)=>Object.assign(editorSlots[i],s));
    if(saved.sparkha&&typeof saved.sparkha==="object") editorSparkha={id:String(saved.sparkha.id||""),name:String(saved.sparkha.name||"")};
  } catch { localStorage.removeItem(STORAGE_KEY); }
}
function field(label, value, onChange, type="text") {
  const wrap=el("label",{class:"editor-field"});
  wrap.append(el("span",{text:label}));
  const input=el("input",{type,value:String(value??"")});
  input.addEventListener("input",()=>{onChange(input.value);saveDraft();});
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
    select.addEventListener("change",()=>{card.rarity=select.value;saveDraft();}); rarity.append(select); row.append(rarity);
    row.append(field("Coleção",card.booster.collection,v=>card.booster.collection=v));
    const enabled=el("label",{class:"editor-check"}); const check=el("input",{type:"checkbox"}); check.checked=card.booster.enabled;
    check.addEventListener("change",()=>{card.booster.enabled=check.checked;saveDraft();});
    enabled.append(check,el("span",{text:"Elegível para booster"})); row.append(enabled);
    const treatments=el("label",{class:"editor-field wide"});
    treatments.append(el("span",{text:"Tratamentos permitidos (separados por vírgula; use none para versão sem tratamento)"}));
    const ti=el("input",{type:"text",value:card.booster.treatments.join(", ")});
    ti.addEventListener("input",()=>{card.booster.treatments=ti.value.split(",").map(x=>x.trim()).filter(Boolean);saveDraft();});
    treatments.append(ti); row.append(treatments);
    const remove=el("button",{type:"button",class:"secondary",text:"Remover"});
    remove.addEventListener("click",()=>{editorCards.splice(index,1);saveDraft();renderCardEditor();}); row.append(remove);
    root.append(row);
  });
}
function renderSlotEditor() {
  const root=document.getElementById("slotEditorRows"); root.replaceChildren();
  editorSlots.forEach((slot,index)=>{
    const panel=el("div",{class:"slot-editor"}); panel.append(el("h3",{text:"Slot "+(index+1)}));
    const rarities=el("div",{class:"weight-grid"});
    rarityOptions.forEach(r=>{
      const input=el("input",{type:"number",min:"0",step:"any",placeholder:"0",value:slot.rarityWeights[r]??0});
      input.addEventListener("input",()=>{slot.rarityWeights[r]=Number(input.value);saveDraft();});
      const wrap=el("label",{class:"editor-field"});wrap.append(el("span",{text:r}),input);rarities.append(wrap);
    });
    panel.append(el("strong",{text:"Pesos de raridade"}),rarities);
    panel.append(el("strong",{text:"Pesos de tratamento"}));
    panel.append(el("p",{class:"note",text:"Os nomes precisam corresponder exatamente aos tratamentos permitidos nas cartas. Pesos são relativos; não são odds aprovadas."}));
    const treatments=el("div",{class:"treatment-rows"});
    Object.entries(slot.treatmentWeights).forEach(([name,weight])=>{
      const treatmentRow=el("div",{class:"treatment-row"});
      const treatmentName=el("div",{class:"editor-field"});treatmentName.append(el("span",{text:"Tratamento"}),el("strong",{text:name}));
      treatmentRow.append(treatmentName);
      treatmentRow.append(field("Peso",weight,v=>slot.treatmentWeights[name]=Number(v),"number"));
      const remove=el("button",{type:"button",class:"secondary",text:"Remover"});
      remove.addEventListener("click",()=>{delete slot.treatmentWeights[name];saveDraft();renderSlotEditor();});
      treatmentRow.append(remove); treatments.append(treatmentRow);
    });
    panel.append(treatments);
    const add=el("button",{type:"button",class:"secondary",text:"Adicionar tratamento"});
    add.addEventListener("click",()=>{
      const name=prompt("Nome exato do tratamento (ex.: none):");
      if(!name||!name.trim())return;
      const key=name.trim();
      if(Object.hasOwn(slot.treatmentWeights,key))return alert("Esse tratamento já existe neste slot.");
      slot.treatmentWeights[key]=0;saveDraft();renderSlotEditor();
    });
    panel.append(add);root.append(panel);
  });
}
function downloadEditorJson(data,name) {
  const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);const a=el("a",{href:url,download:name});a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function validateEditor() {
  if(!editorCards.length)throw new Error("Adicione ou importe ao menos uma carta.");
  if(editorCards.some(c=>!String(c.id||"").trim()||!String(c.name||"").trim()))throw new Error("Todas as cartas precisam de ID e nome.");
  const ids=editorCards.map(c=>String(c.id).trim());
  if(new Set(ids).size!==ids.length)throw new Error("Há IDs duplicados no catálogo.");
  if(editorCards.some(c=>!rarityOptions.includes(c.rarity)||!Array.isArray(c.booster?.treatments)||!c.booster.treatments.length))throw new Error("Cada carta precisa de raridade válida e ao menos um tratamento permitido.");
  if(!editorSparkha.id.trim()||!editorSparkha.name.trim())throw new Error("Preencha ID e nome da Fagulha.");
  editorSlots.forEach((slot,i)=>{
    for(const [label,weights] of [["raridade",slot.rarityWeights],["tratamento",slot.treatmentWeights]]){
      const values=Object.values(weights||{});
      if(!values.some(v=>Number.isFinite(v)&&v>0))throw new Error("Configure ao menos um peso positivo de "+label+" no slot "+(i+1)+".");
      if(values.some(v=>!Number.isFinite(v)||v<0))throw new Error("Peso inválido no slot "+(i+1)+". Use números maiores ou iguais a zero.");
    }
  });
}
async function importJson(file,kind) {
  if(!file)return;
  try {
    const data=JSON.parse(await file.text());
    if(kind==="cards"){
      const cards=Array.isArray(data)?data:data.cards;
      if(!Array.isArray(cards))throw new Error("O catálogo precisa ser um array ou conter cards.");
      editorCards.splice(0,editorCards.length,...cards.map(c=>({...c,booster:{enabled:c.booster?.enabled===true,collection:c.booster?.collection??c.collection??"",treatments:Array.isArray(c.booster?.treatments)?c.booster.treatments:["none"]}})));
      renderCardEditor();
    } else if(kind==="config"){
      if(!Array.isArray(data.slots)||data.slots.length!==7)throw new Error("A configuração precisa ter exatamente sete slots.");
      data.slots.forEach((s,i)=>{editorSlots[i].rarityWeights=Object.fromEntries(Object.entries(s.rarityWeights||{}).map(([k,v])=>[k,Number(v)]));editorSlots[i].treatmentWeights=Object.fromEntries(Object.entries(s.treatmentWeights||{}).map(([k,v])=>[k,Number(v)]));});
      renderSlotEditor();
    } else {
      if(!data||typeof data.id!=="string"||typeof data.name!=="string")throw new Error("A Fagulha precisa ter id e name como texto.");
      editorSparkha={id:data.id,name:data.name};
      document.getElementById("sparkId").value=data.id;document.getElementById("sparkName").value=data.name;
    }
    saveDraft();setEditorStatus("Importação concluída. Confira os dados antes de usar no gerador.");
  } catch(error){setEditorStatus(error.message,true);}
}
document.getElementById("addCardBtn").addEventListener("click",()=>{
  editorCards.push({id:"",name:"",rarity:"Comum",collector_number:"",booster:{enabled:true,collection:"",treatments:["none"]}});
  saveDraft();renderCardEditor();
});
document.getElementById("sparkId").addEventListener("input",e=>{editorSparkha.id=e.target.value.trim();saveDraft();});
document.getElementById("sparkName").addEventListener("input",e=>{editorSparkha.name=e.target.value.trim();saveDraft();});
document.getElementById("exportCatalogBtn").addEventListener("click",()=>{
  try {if(!editorCards.length||editorCards.some(c=>!String(c.id||"").trim()||!String(c.name||"").trim()))throw new Error("Todas as cartas precisam de ID e nome.");
    const ids=editorCards.map(c=>String(c.id).trim());if(new Set(ids).size!==ids.length)throw new Error("Há IDs duplicados.");
    if(editorCards.some(c=>!rarityOptions.includes(c.rarity)||!Array.isArray(c.booster?.treatments)||!c.booster.treatments.length))throw new Error("Cada carta precisa de raridade válida e ao menos um tratamento permitido.");
    downloadEditorJson({cards:editorCards},"catalogo-cartas.json");
  } catch(e){setEditorStatus(e.message,true);}
});
document.getElementById("exportConfigBtn").addEventListener("click",()=>{
  try {editorSlots.forEach((s,i)=>{if(!Object.values(s.rarityWeights).some(v=>v>0)||!Object.values(s.treatmentWeights).some(v=>v>0))throw new Error("Configure pesos positivos de raridade e tratamento no slot "+(i+1)+".");});
    downloadEditorJson({status:"PROPOSTA / configurar e aprovar odds",slots:editorSlots},"configuracao-booster-7-slots.json");
  } catch(e){setEditorStatus(e.message,true);}
});
document.getElementById("exportSparkBtn").addEventListener("click",()=>{
  if(!editorSparkha.id.trim()||!editorSparkha.name.trim())return setEditorStatus("Preencha ID e nome da Fagulha.",true);
  downloadEditorJson(editorSparkha,"fagulha.json");
});
document.getElementById("useEditorDataBtn").addEventListener("click",()=>{
  try {
    validateEditor();
    document.dispatchEvent(new CustomEvent("booster-editor-data",{detail:{
      cards:editorCards.map(c=>({...c,id:c.id.trim(),name:c.name.trim(),booster:{...c.booster,treatments:[...c.booster.treatments]}})),
      config:{status:"PROPOSTA / odds configuráveis",slots:editorSlots.map(s=>({rarityWeights:{...s.rarityWeights},treatmentWeights:{...s.treatmentWeights}}))},
      sparkha:{...editorSparkha}
    }}));
    setEditorStatus("Dados enviados ao gerador. As probabilidades continuam sendo configuração, não decisão oficial.");
  } catch(error){setEditorStatus(error.message,true);}
});
document.getElementById("importCatalogEditor").addEventListener("change",e=>importJson(e.target.files[0],"cards"));
document.getElementById("importConfigEditor").addEventListener("change",e=>importJson(e.target.files[0],"config"));
document.getElementById("importSparkEditor").addEventListener("change",e=>importJson(e.target.files[0],"spark"));
restoreDraft();
document.getElementById("sparkId").value=editorSparkha.id;
document.getElementById("sparkName").value=editorSparkha.name;
renderCardEditor();renderSlotEditor();
setEditorStatus(editorCards.length?"Rascunho local recuperado automaticamente.":"Rascunho local ativo. Os dados ainda não foram preenchidos.");
