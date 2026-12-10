const {test}=require('node:test');const assert=require('node:assert/strict');const L=require('../logic.js');
const ev={id:'foto',points:30,modality:'Virtual'};const reward={id:'impresiones',name:'5 impresiones',merchant:'Papelería',cost:30};const t=100;
const ready=()=>L.attend(L.issueCode(L.initial(),ev.id,'ABC',t),ev,' cc-abc ',t+1).state;
test('saved activities never add points',()=>{
const s=L.toggleSaved(L.initial(),ev.id);assert.deepEqual(s.saved,['foto']);assert.equal(L.balance(s),0);assert.deepEqual(L.toggleSaved(s,ev.id).saved,[]);
});
test('virtual attendance requires an active code and rejects replay',()=>{
const fresh=L.initial();assert.ok(L.attend(fresh,ev,'CC-ABC',t).error);
const s=L.issueCode(fresh,ev.id,'ABC',t);
assert.ok(L.attend(s,ev,'XX',t+1).error);assert.ok(L.attend(s,ev,'CC-ABC',t+L.codeTtl).error);
assert.equal(L.balance(ready()),30);assert.ok(L.attend(ready(),ev,'CC-ABC',t+2).error);
});
test('voucher debits balance and can only be used once at the right shop',()=>{
assert.ok(L.redeem(L.initial(),reward,'123').error);
const state=L.redeem(ready(),reward,'123').state;
assert.equal(L.balance(state),0);assert.ok(L.redeem(state,reward,'456').error);
assert.ok(L.verifyVoucher(state,'Otra','DEMO-123',t+3).error);
const used=L.verifyVoucher(state,reward.merchant,' demo-123 ',t+3).state;
assert.equal(used.vouchers[0].usedAt,t+3);assert.ok(L.verifyVoucher(used,reward.merchant,'DEMO-123',t+4).error);
});
test('storage from first release survives extension',()=>{
const s=L.restore({attendance:{robotica:40},vouchers:[]});assert.equal(L.balance(s),40);assert.deepEqual(s.codes,{});assert.deepEqual(s.saved,[]);
});