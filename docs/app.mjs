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
function render(){
  $('undo').disabled=!store.canUndo();
  const prior=$('patientId').value,p=store.patients(),b=store.bills(),totals=store.totals();
  $('patientsCount').textContent=p.length;$('pending').textContent=dollars(totals.pending);$('paid').textContent=dollars(totals.paid);
  $('patients').replaceChildren();$('bills').replaceChildren();$('patientId').replaceChildren();
  for(const x of p){
    const li=document.createElement('li');
    li.append(document.createTextNode(x.id+' - '+x.status),
      button(x.status==='active'?'Archive':'Restore',x.id,'status',()=>store.togglePatient(x.id),'newPatient'),
      button('Remove',x.id,'remove',()=>store.removePatient(x.id),'newPatient'));
    $('patients').append(li);
    if(x.status==='active')$('patientId').append(new Option(x.id,x.id));
  }
  if(!p.length)$('patients').append(Object.assign(document.createElement('li'),{textContent:'No fictional patients yet.'}));
  if([...$('patientId').options].some(o=>o.value===prior))$('patientId').value=prior;
  for(const x of b){
    const li=document.createElement('li');
    li.append(document.createTextNode(x.id+' - '+x.patient+' - '+dollars(x.cents)+' - '+x.status),
      button(x.status==='pending'?'Mark paid':'Mark pending',x.id,'status',()=>store.toggleBill(x.id),'addBill'),
      button('Remove',x.id,'remove',()=>store.removeBill(x.id),'addBill'));
    $('bills').append(li);
  }
  if(!b.length)$('bills').append(Object.assign(document.createElement('li'),{textContent:'No demo bills yet.'}));
  const noPatient=!$('patientId').options.length;
  if(noPatient)$('patientId').append(new Option('No active synthetic patients',''));
  $('patientId').disabled=noPatient;$('amount').disabled=noPatient;$('addBill').disabled=noPatient;
}
$('newPatient').addEventListener('click',()=>action(()=>store.addPatient()));
$('reset').addEventListener('click',()=>action(()=>{store.reset();$('amount').value='25';}));
$('sample').addEventListener('click',()=>action(()=>{store.loadExample();$('amount').value='25';}));
$('undo').addEventListener('click',()=>{action(()=>store.undo());$('newPatient').focus();});
$('bill').addEventListener('submit',e=>{e.preventDefault();action(()=>store.addBill($('patientId').value,Number($('amount').value)));});
store.addPatient(); // The initial welcome state is intentionally undoable.
render();