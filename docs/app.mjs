import {newStore} from './model.mjs';
const $=id=>document.getElementById(id);
const store=newStore();
const dollars=cents=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
const button=(label,record,kind,func,fallback)=>{
  const b=document.createElement('button');
  b.className='secondary'; b.textContent=label;
  b.setAttribute('aria-label',label+' '+record);
  b.dataset.record=record;b.dataset.kind=kind;
  b.addEventListener('click',()=>action(func,{record,kind,fallback}));
  return b;
};
function action(fn,focus){
  try{fn();$('message').textContent='Demo updated.';}
  catch(e){$('message').textContent=e.message;}
  render();
  if(focus){
    const successor=[...document.querySelectorAll('button[data-record]')].find(b=>b.dataset.record===focus.record&&b.dataset.kind===focus.kind);
    const fallback=$(focus.fallback);
    (successor||(!fallback.disabled&&fallback)||$('newPatient')).focus();
  }
}
// The draft belongs to an explicitly selected record; never let <select>
// pick the next patient when its previous option disappears.
let draftPatient='';
function clearDraft(){
  draftPatient='';
  $('amount').value='';
}
function syncBillingControls(){
  $('amount').disabled=!draftPatient;
  $('addBill').disabled=!draftPatient;
}
function render(){
  $('undo').disabled=!store.canUndo();
  const p=store.patients(),b=store.bills(),totals=store.totals();
  const hasActive=p.some(x=>x.status==='active');
  if(draftPatient&&!p.some(x=>x.id===draftPatient&&x.status==='active')){
    clearDraft();
    $('message').textContent='Bill draft cleared: its patient is no longer active.';
  }
  $('patientsCount').textContent=p.length;$('pending').textContent=dollars(totals.pending);$('paid').textContent=dollars(totals.paid);
  $('patients').replaceChildren();$('bills').replaceChildren();$('patientId').replaceChildren();
  $('patientId').append(new Option(hasActive?'Choose a patient':'No active synthetic patients',''));
  for(const x of p){
    const li=document.createElement('li');
    li.append(document.createTextNode(x.id+' - '+x.status),
      button(x.status==='active'?'Archive':'Restore',x.id,'status',()=>store.togglePatient(x.id),'newPatient'),
      button('Remove',x.id,'remove',()=>store.removePatient(x.id),'newPatient'));
    $('patients').append(li);
    if(x.status==='active')$('patientId').append(new Option(x.id,x.id));
  }
  if(!p.length)$('patients').append(Object.assign(document.createElement('li'),{textContent:'No fictional patients yet.'}));
  $('patientId').value=draftPatient;
  for(const x of b){
    const li=document.createElement('li');
    li.append(document.createTextNode(x.id+' - '+x.patient+' - '+dollars(x.cents)+' - '+x.status),
      button(x.status==='pending'?'Mark paid':'Mark pending',x.id,'status',()=>store.toggleBill(x.id),'addBill'),
      button('Remove',x.id,'remove',()=>store.removeBill(x.id),'addBill'));
    $('bills').append(li);
  }
  if(!b.length)$('bills').append(Object.assign(document.createElement('li'),{textContent:'No demo bills yet.'}));
  $('patientId').disabled=!hasActive;
  syncBillingControls();
}
$('newPatient').addEventListener('click',()=>action(()=>store.addPatient()));
$('reset').addEventListener('click',()=>action(()=>{store.reset();clearDraft();}));
$('sample').addEventListener('click',()=>action(()=>{store.loadExample();clearDraft();}));
$('undo').addEventListener('click',()=>{action(()=>{store.undo();clearDraft();});$('newPatient').focus();});
$('patientId').addEventListener('change',()=>{
  clearDraft();
  draftPatient=$('patientId').value;
  syncBillingControls();
});
$('bill').addEventListener('submit',e=>{
  e.preventDefault();
  action(()=>{
    store.addBill(draftPatient,Number($('amount').value));
    $('amount').value='';
  });
});
store.addPatient(); // The initial welcome state is intentionally undoable.
render();
