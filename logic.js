(function(root){
"use strict";
const initial=()=>({attendance:{},vouchers:[]});
const codeFor=id=>"CAMPUS-"+id.slice(0,3).toUpperCase();
const balance=s=>Object.values(s.attendance).reduce((sum,v)=>sum+v,0)-s.vouchers.reduce((sum,v)=>sum+v.cost,0);
function attend(s,event,code){
  if(Object.hasOwn(s.attendance,event.id))return {error:"Ya registraste esta actividad."};
  if(code.trim().toUpperCase()!==codeFor(event.id))return {error:"El código no coincide. Usa el código que muestra la demo."};
  return {state:{attendance:{...s.attendance,[event.id]:event.points},vouchers:s.vouchers}};
}
function redeem(s,reward,token){
  if(balance(s)<reward.cost)return {error:"Todavía no tienes puntos suficientes."};
  return {state:{attendance:s.attendance,vouchers:[{id:reward.id,name:reward.name,merchant:reward.merchant,cost:reward.cost,code:"DEMO-"+token},...s.vouchers]}};
}
const api={initial,codeFor,balance,attend,redeem};
if(typeof module!=="undefined")module.exports=api;else root.CampusLogic=api;
})(globalThis);