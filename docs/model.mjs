export function newStore(){let patients=[],bills=[],p=0,b=0,previous=null;
  const checkpoint=()=>{previous={patients:patients.map(x=>({...x})),bills:bills.map(x=>({...x})),p,b};};
  const undo=()=>{if(!previous)return false;({patients,bills,p,b}=previous);previous=null;return true;};
  return {
  canUndo:()=>Boolean(previous),undo,
  reset(){checkpoint();patients=[];bills=[];p=0;b=0;},
  loadExample(){
    checkpoint();
    patients=[{id:'P-001',status:'active'},{id:'P-002',status:'active'},{id:'P-003',status:'archived'}];p=3;
    bills=[{id:'B-001',patient:'P-001',cents:12500,status:'pending'},{id:'B-002',patient:'P-002',cents:3775,status:'paid'},{id:'B-003',patient:'P-003',cents:5000,status:'pending'}];b=3;
  },
  patients:()=>patients.map(x=>({...x})),bills:()=>bills.map(x=>({...x})),
  addPatient(){checkpoint();const patient={id:`P-${String(++p).padStart(3,'0')}`,status:'active'};patients.push(patient);return {...patient}},
  togglePatient(id){const item=patients.find(x=>x.id===id);if(!item)throw Error('Patient not found.');checkpoint();item.status=item.status==='active'?'archived':'active';return {...item}},
  removePatient(id){if(bills.some(x=>x.patient===id))throw Error('Remove associated synthetic bills before removing a patient.');if(!patients.some(x=>x.id===id))throw Error('Patient not found.');checkpoint();patients=patients.filter(x=>x.id!==id)},
  addBill(id,amount){const patient=patients.find(x=>x.id===id);if(!patient||patient.status!=='active')throw Error('Select an active synthetic patient.');const cents=Math.round(amount*100);if(typeof amount!=='number'||!Number.isFinite(amount)||Math.abs(cents-amount*100)>1e-6||cents<1||cents>10000000)throw Error('Enter a valid amount with up to two decimals.');checkpoint();const bill={id:`B-${String(++b).padStart(3,'0')}`,patient:id,cents,status:'pending'};bills.push(bill);return {...bill}},
  toggleBill(id){const item=bills.find(x=>x.id===id);if(!item)throw Error('Bill not found.');checkpoint();item.status=item.status==='pending'?'paid':'pending';return {...item}},
  removeBill(id){if(!bills.some(x=>x.id===id))throw Error('Bill not found.');checkpoint();bills=bills.filter(x=>x.id!==id)},
  totals:()=>Object.fromEntries(['pending','paid'].map(status=>[status,bills.filter(x=>x.status===status).reduce((n,x)=>n+x.cents,0)]))
}}
