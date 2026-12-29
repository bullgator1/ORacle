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
