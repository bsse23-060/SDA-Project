export function newStore(){let patients=[],bills=[],p=0,b=0;return {
  patients:()=>patients.map(x=>({...x})),bills:()=>bills.map(x=>({...x})),
  addPatient(){const patient={id:`P-${String(++p).padStart(3,'0')}`,status:'active'};patients.push(patient);return {...patient}},
  togglePatient(id){const item=patients.find(x=>x.id===id);if(!item)throw Error('Patient not found.');item.status=item.status==='active'?'archived':'active';return {...item}},
  removePatient(id){if(bills.some(x=>x.patient===id))throw Error('Remove associated synthetic bills before removing a patient.');if(!patients.some(x=>x.id===id))throw Error('Patient not found.');patients=patients.filter(x=>x.id!==id)},
  addBill(id,amount){const patient=patients.find(x=>x.id===id);if(!patient||patient.status!=='active')throw Error('Select an active synthetic patient.');const cents=Math.round(amount*100);if(typeof amount!=='number'||!Number.isFinite(amount)||Math.abs(cents-amount*100)>1e-6||cents<1||cents>10000000)throw Error('Enter a valid amount with up to two decimals.');const bill={id:`B-${String(++b).padStart(3,'0')}`,patient:id,cents,status:'pending'};bills.push(bill);return {...bill}},
  toggleBill(id){const item=bills.find(x=>x.id===id);if(!item)throw Error('Bill not found.');item.status=item.status==='pending'?'paid':'pending';return {...item}},
  removeBill(id){if(!bills.some(x=>x.id===id))throw Error('Bill not found.');bills=bills.filter(x=>x.id!==id)},
  totals:()=>Object.fromEntries(['pending','paid'].map(status=>[status,bills.filter(x=>x.status===status).reduce((n,x)=>n+x.cents,0)]))
}}
