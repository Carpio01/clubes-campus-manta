const {test}=require('node:test');const assert=require('node:assert/strict');
const L=require('../logic.js');
const event={id:'robotica',points:40};const reward={id:'cafe',name:'Café',merchant:'Demo',cost:40};
test('invalid and repeated attendance are rejected',()=>{
const fresh=L.initial();assert.ok(L.attend(fresh,event,'incorrect').error);
const {state}=L.attend(fresh,event,' campus-rob ');assert.equal(L.balance(state),40);
assert.ok(L.attend(state,event,'CAMPUS-ROB').error);assert.equal(L.balance(fresh),0);
});
test('a voucher deducts points and prevents overspending',()=>{
assert.ok(L.redeem(L.initial(),reward,'123').error);
const {state}=L.attend(L.initial(),event,L.codeFor(event.id));
const result=L.redeem(state,reward,'123').state;assert.equal(L.balance(result),0);
assert.equal(result.vouchers[0].code,'DEMO-123');assert.ok(L.redeem(result,reward,'456').error);
});
