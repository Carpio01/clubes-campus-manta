(function(root){
"use strict";
const CODE_TTL=10*60*1000;
const initial=()=>({attendance:{},vouchers:[],saved:[],codes:{}});
const restore=s=>s && typeof s.attendance==="object" && s.attendance && Array.isArray(s.vouchers)
 ? {...initial(),...s,saved:Array.isArray(s.saved)?s.saved:[],codes:s.codes&&typeof s.codes==="object"?s.codes:{}} : initial();
const balance=s=>Object.values(s.attendance).reduce((sum,v)=>sum+v,0)-s.vouchers.reduce((sum,v)=>sum+v.cost,0);
function toggleSaved(s,id){
  return {...s,saved:s.saved.includes(id)?s.saved.filter(x=>x!==id):[...s.saved,id]};
}
function issueCode(s,id,token,now){
  return {...s,codes:{...s.codes,[id]:{code:"CC-"+token,expiresAt:now+CODE_TTL}}};
}
function attend(s,event,code,now){
  if(Object.hasOwn(s.attendance,event.id))return {error:"Ya registraste esta actividad."};
  const issued=s.codes[event.id];
  if(!issued)return {error:"El club todavía no ha generado un código para esta actividad."};
  if(now>=issued.expiresAt)return {error:"El código venció. Genera uno nuevo desde el panel del club."};
  if(code.trim().toUpperCase()!==issued.code)return {error:"El código no coincide. Revisa el que compartió el club."};
  return {state:{...s,attendance:{...s.attendance,[event.id]:event.points}}};
}
function redeem(s,reward,token){
  if(balance(s)<reward.cost)return {error:"Todavía no tienes puntos suficientes."};
  return {state:{...s,vouchers:[{id:reward.id,name:reward.name,merchant:reward.merchant,cost:reward.cost,code:"DEMO-"+token},...s.vouchers]}};
}
function verifyVoucher(s,merchant,code,now){
  const value=code.trim().toUpperCase();
  const entry=s.vouchers.find(x=>x.code===value && x.merchant===merchant);
  if(!entry)return {error:"No encontramos ese cupón para la tienda seleccionada."};
  if(entry.usedAt!=null)return {error:"Este cupón ya fue utilizado. No se puede usar otra vez."};
  return {state:{...s,vouchers:s.vouchers.map(x=>x===entry?{...x,usedAt:now}:x)},reward:entry.name};
}
const api={initial,restore,codeTtl:CODE_TTL,balance,toggleSaved,issueCode,attend,redeem,verifyVoucher};
if(typeof module!=="undefined")module.exports=api;else root.CampusLogic=api;
})(globalThis);