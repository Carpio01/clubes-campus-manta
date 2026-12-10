"use strict";
const $=id=>document.getElementById(id);
const L=window.CampusLogic;
const KEY="clubes-campus-demo-v1";
let state=L.initial(), events=[], rewards=[], filter="Todas", onSubmit;
const modal=$("modal");
try{ const saved=JSON.parse(localStorage.getItem(KEY));if(saved && saved.attendance && Array.isArray(saved.vouchers))state=saved; }catch{}
const node=(tag,text="",style="")=>{const e=document.createElement(tag);if(text)e.textContent=text;if(style)e.className=style;return e;};
const action=(text,callback,style="button primary")=>{const b=node("button",text,style);b.type="button";b.addEventListener("click",callback);return b;};
function save(next){state=next;try{localStorage.setItem(KEY,JSON.stringify(state));}catch{}render();}
function notify(text,href,label){const box=$("notice");box.replaceChildren(document.createTextNode(text));if(href){const a=node("a",label);a.href=href;box.append(" ",a);}box.hidden=false;}
function dialog(title,description,confirm,handler,code){
  $("modalTitle").textContent=title;
  const content=$("modalContent");content.replaceChildren(node("p",description));
  if(code){
    const hint=node("p","Código de demostración: ");hint.append(node("strong",code,"voucher"));content.append(hint);
    const label=node("label","Código de asistencia");label.htmlFor="attendanceCode";
    const input=node("input");input.id="attendanceCode";input.name="code";input.type="text";input.required=true;input.autocomplete="off";input.autocapitalize="characters";input.spellcheck=false;input.placeholder="Escribe el código de arriba";input.maxLength=20;content.append(label,input);
  }
  $("formError").hidden=true;$("confirm").textContent=confirm;
  onSubmit=handler;modal.showModal();if(code)$("attendanceCode").focus();
}
function runAttendance(ev){
  dialog(ev.name,"En el uso real, el club comparte un código al terminar la actividad. Para probar aquí, usa el código de ejemplo.", "Confirmar y sumar "+ev.points+" puntos",()=>{
    const result=L.attend(state,ev,$("attendanceCode").value);
    if(result.error)return result.error;
    save(result.state);notify("Asistencia confirmada: +"+ev.points+" puntos. Tu saldo es de "+L.balance(state)+" puntos.","#recompensas","Ver recompensas");
    const status=$("notice");requestAnimationFrame(()=>status.scrollIntoView({block:"nearest"}));
  },L.codeFor(ev.id));
}
function runReward(reward){
  dialog("Canjear "+reward.name,"Usarás "+reward.cost+" puntos en "+reward.merchant+". El cupón es de prueba y no tiene validez comercial.","Confirmar canje",()=>{
    const bytes=new Uint8Array(5);crypto.getRandomValues(bytes);const token=Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("").toUpperCase();
    const result=L.redeem(state,reward,token);if(result.error)return result.error;
    save(result.state);notify("Canje listo. Cupón de prueba: "+result.state.vouchers[0].code+". Saldo: "+L.balance(state)+" puntos.","#mis-canjes","Ver mis canjes");
    requestAnimationFrame(()=>$("mis-canjes").scrollIntoView({block:"start"}));
  });
}
function cardBase(item,badge,meta){
  const article=node("article","","card");const top=node("div","","card-top");
  const icon=node("span",item.emoji,"tile");icon.setAttribute("aria-hidden","true");
  top.append(icon,node("span",badge,"badge"));
  article.append(top,node("h3",item.name),node("p",meta,"meta"),node("p",item.description,"desc"));
  return article;
}
function render(){
  const points=L.balance(state);$("balance").textContent=points;
  const f=$("filters");f.replaceChildren();
  if(events.length){for(const category of ["Todas",...new Set(events.map(e=>e.category))]){
    const b=action(category,()=>{filter=category;render();Array.from($("filters").children).find(c=>c.textContent===category)?.focus();},"filter");
    b.setAttribute("aria-pressed",String(filter===category));f.append(b);
  }}
  $("events").replaceChildren();
  for(const e of events.filter(e=>filter==="Todas" || filter===e.category)){
    const card=cardBase(e,e.category+" · +"+e.points+" pts",e.club);
    card.append(node("p",e.schedule+" · "+e.place,"slot"));
    if(Object.hasOwn(state.attendance,e.id)){
      const b=action("✓ Asistencia confirmada",()=>{});b.disabled=true;card.append(b);
    }else card.append(action("Probar asistencia",()=>runAttendance(e)));
    $("events").append(card);
  }
  $("rewards").replaceChildren();
  for(const r of rewards){
    const card=cardBase(r,r.cost+" puntos",r.merchant+" · Comercio simulado");
    const b=action(points>=r.cost?"Canjear":"Te faltan "+(r.cost-points)+" puntos",()=>runReward(r));
    b.disabled=points<r.cost;card.append(b);$("rewards").append(card);
  }
  const h=$("history");h.replaceChildren();
  if(!state.vouchers.length)h.append(node("p","Aún no tienes canjes. Al canjear un premio, tu cupón aparecerá aquí."));
  for(const v of state.vouchers){
    const row=node("div","","history-row");row.append(node("strong",v.name+" · "+v.merchant),node("span",v.code,"voucher"),node("span",v.cost+" puntos · Sin validez comercial"));h.append(row);
  }
}
$("modalForm").addEventListener("submit",e=>{e.preventDefault();const error=onSubmit?.();if(error){$("formError").textContent=error;$("formError").hidden=false;$("attendanceCode")?.focus();return;}modal.close();});
for(const id of ["closeModal","cancel"])$(id).addEventListener("click",()=>modal.close());
$("reset").addEventListener("click",()=>dialog("Reiniciar la demo","Se borrarán únicamente los puntos y canjes de prueba de este navegador.","Reiniciar",()=>{
  filter="Todas";save(L.initial());notify("Demo reiniciada. Puedes volver a probar una actividad.","#actividades","Explorar actividades");
}));
async function readCatalog(table,config){
  const url=new URL("/rest/v1/"+table,config.url);url.searchParams.set("select","*");url.searchParams.set("order","position.asc");
  const headers={apikey:config.key};if(config.key.startsWith("eyJ"))headers.Authorization="Bearer "+config.key;
  const response=await fetch(url,{headers,signal:AbortSignal.timeout(8000)});if(!response.ok)throw Error("Catálogo no disponible");
  return response.json();
}
async function start(){
  const box=$("loading");box.hidden=false;box.textContent="Cargando actividades…";box.classList.remove("error");
  try{
    const c=window.CAMPUS_CONFIG;
    if(c?.fixture){events=c.fixture.events;rewards=c.fixture.rewards;}
    else if(c?.url && c?.key){[events,rewards]=await Promise.all([readCatalog("campus_activities",c),readCatalog("campus_rewards",c)]);$("source").textContent="Catálogo conectado a Supabase";$("source").hidden=false;}
    else throw Error("Sin configuración");
    if(!events.length||!rewards.length)throw Error("Catálogo vacío");
    render();box.hidden=true;
  }catch{
    events=[];rewards=[];render();box.classList.add("error");box.replaceChildren("No se pudo cargar el catálogo. ",action("Reintentar",start,"quiet"));
  }
}
render();start();
