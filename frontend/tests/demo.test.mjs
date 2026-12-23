import test from 'node:test';import assert from 'node:assert/strict';import {newStore} from '../../docs/model.mjs';
test('synthetic patient and bill lifecycle; totals in cents',()=>{const s=newStore();const p=s.addPatient(),b=s.addBill(p.id,1.23);assert.equal(s.totals().pending,123);assert.throws(()=>s.removePatient(p.id));s.toggleBill(b.id);assert.equal(s.totals().paid,123);s.removeBill(b.id);s.removePatient(p.id);assert.equal(s.patients().length,0);});
test('reject invalid amounts, archived and nonexistent patients',()=>{const s=newStore();const p=s.addPatient();for(const n of [-1,0,NaN,Infinity,1.111,100001,'1'])assert.throws(()=>s.addBill(p.id,n));s.togglePatient(p.id);assert.throws(()=>s.addBill(p.id,1));assert.throws(()=>s.addBill('unknown',5));});

test('archiving blocks new bills but existing synthetic bills remain manageable',()=>{
  const s=newStore(),p=s.addPatient(),b=s.addBill(p.id,25);
  s.togglePatient(p.id);
  assert.throws(()=>s.addBill(p.id,5));
  assert.equal(s.totals().pending,2500);
  s.toggleBill(b.id);assert.equal(s.totals().paid,2500);
  s.togglePatient(p.id);s.addBill(p.id,1.23);
  assert.equal(s.totals().pending,123);
});