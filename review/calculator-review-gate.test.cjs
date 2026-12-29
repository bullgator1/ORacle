'use strict';
const assert = require('node:assert/strict');
const {assess} = require('./calculator-review-gate.cjs');
const base = {calculatorId:'ondansetron-iv-ponv', setting:'routine', ageYears:5, weight:20,
 weightUnit:'kg',weightSource:'measured',output:'mass',route:'IV',patientContextId:'synthetic-A',
 inputRevision:'revision-A',reviewedRevision:'revision-A'};
let checks=0;
function check(value, expectedScope, reason) {
 const r=assess(value);assert.equal(r.scopePassed, expectedScope);assert.equal(r.enabled,false);
 assert.equal(r.amount,null);assert.equal(r.volume,null);
 if(reason)assert.ok(r.reasons.includes(reason));checks++;
}
check(base,true);
check({...base,calculatorId:'acetaminophen-iv-pain',schedule:'q6h'},true);
check({...base,calculatorId:'acetaminophen-iv-pain'},false,'acetaminophen_schedule_required');
check({...base,ageYears:2},true);
for(const ageYears of [null,undefined,'5',NaN,Infinity,-1,0,1.99])check({...base,ageYears},false);
for(const weight of [null,undefined,'20',NaN,Infinity,-1,0])check({...base,weight},false);
for(const weightSource of [null,'estimated','age-estimate'])check({...base,weightSource},false);
check({...base,weightUnit:'lb'},false);check({...base,output:'volume'},false);
check({...base,setting:'emergency'},false);check({...base,route:'oral'},false);
check({...base,calculatorId:'sugammadex'},false);
check({...base,inputRevision:'revision-B'},false,'current_patient_input_review_required');
check({...base,patientContextId:null},false);
for(const value of [undefined,null,[],{},'bad'])check(value,false);
assert.equal(assess(base).status,'pending_clinical_and_numerical_validation');
console.log(`${checks} non-arithmetic scope tests passed. No clinical/numerical dose validation performed.`);

 
// Structural registry regression only: never execute medication arithmetic.
{
 const fs=require('node:fs'),vm=require('node:vm');
 const html=fs.readFileSync('peds/index.html','utf8');
 const start=html.indexOf('  // ============ SHARED ROUTINE MEDICATION RULES');
 const end=html.indexOf('  // ============ END SHARED ROUTINE MEDICATION RULES');
 assert(start>=0&&end>start,'shared registry markers');
 const concStart=html.indexOf('  const CONC = {');
 const concEnd=html.indexOf('  // Local pediatric emergency concentrations',concStart);
 assert(concStart>=0&&concEnd>concStart,'concentration registry markers');
 const context={currentAge:null,drug:d=>d,PEDS_DOSE_ENGINE:{isReleased:()=>false}}; // reference-only path; released doses are tested in peds-dose-*.test.cjs
 context.ageMonths=()=>context.currentAge;
 vm.createContext(context);
 vm.runInContext(html.slice(concStart,concEnd)+html.slice(start,end)+';globalThis.registry=ROUTINE_MEDICATION_RULES;globalThis.renderRule=drugRule;globalThis.validateDefinition=validateRoutineMedicationDefinition;',context);

 // Schema fixtures contain synthetic numbers only; no medication arithmetic.
 const fixture={name:'Schema fixture',dose:'Not a medication recommendation',perKg:1};
 assert.equal(context.validateDefinition(fixture),fixture);
 for(const invalid of [null,[],{}, {...fixture,name:''},{...fixture,dose:''},
  {...fixture,perKg:0},{...fixture,perKg:-1},{...fixture,perKg:NaN},
  {...fixture,perKg:Infinity},{...fixture,perKg:'1'},
  {...fixture,perKgLow:1,perKgHigh:2},
  {name:'x',dose:'x',perKgLow:1},{name:'x',dose:'x',perKgHigh:2},
  {name:'x',dose:'x',perKgLow:2,perKgHigh:1},
  {...fixture,min:2,cap:1},{...fixture,unit:'mL'},
  {...fixture,conc:'__proto__'},{name:'x',dose:'x'}]){
  assert.throws(()=>context.validateDefinition(invalid));
 }
 assert.doesNotThrow(()=>context.validateDefinition({name:'x',dose:'x',custom:'Reference'}));
 assert(Object.isFrozen(context.registry));
 assert.equal(Object.keys(context.registry).length,7);
 for(const id of Object.keys(context.registry)){
  assert(Object.isFrozen(context.registry[id]()));
  const rule=context.renderRule(id,{sub:'presentation only'});
  assert.equal(rule.sub,'presentation only');
  for(const key of ['perKg','perKgLow','perKgHigh','cap','conc','dose','name','route','unit','custom','__proto__']){
   const override=Object.create(null);override[key]='blocked';
   assert.throws(()=>context.renderRule(id,override),/Clinical override is not permitted/);
  }
 }
 assert.throws(()=>context.renderRule('not-a-rule'),/Unknown medication rule/);
 assert.throws(()=>context.renderRule('toString'),/Unknown medication rule/);
 const ondansetron=context.registry.ondansetron_ponv_iv;
 assert.equal(ondansetron().perKg,null);
 context.currentAge=0;assert.equal(ondansetron().perKg,null);
 context.currentAge=1;assert.notEqual(ondansetron().perKg,null);
 context.currentAge=null;assert.equal(ondansetron().perKg,null);
 const calls=Array.from(html.matchAll(/drugRule\('([^']+)'/g),m=>m[1]);
 assert.equal(calls.length,15);
 for(const id of calls)assert(Object.hasOwn(context.registry,id),id);
 console.log('Shared medication registry: frozen definitions, 15 call sites, age refresh, unknown IDs and clinical override rejection passed. No dose arithmetic evaluated.');
}
