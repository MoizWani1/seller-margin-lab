import {calculate} from './model.js';
const $=id=>document.getElementById(id);
const keys=['price','cost','packing','shipping','fee','fixedFee','returns','recovery','returnShipping','overhead','orders','target'];
const rates=new Set(['fee','returns','recovery','target']);
const STORAGE='seller-margin-lab-v1';
let scenarios=[];
try { const loaded=JSON.parse(localStorage.getItem(STORAGE)||'[]'); if(Array.isArray(loaded))scenarios=loaded.filter(s=>s && typeof s.name==='string' && s.data && typeof s.currency==='string').slice(0,1000); } catch {}
let current=null,currentInput=null;
const currency=()=>$('currency').value;
const fmt=(v,c=currency())=>v===null||!Number.isFinite(v)?'Not achievable':(c==='Other'?'':c+' ')+v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const readable=(v,c)=>v===null?'Not achievable':fmt(v,c);
function parse(){
 if(!$('inputs').checkValidity())throw new Error('Check the highlighted fields for a valid price, quantity and percentage.');
 return Object.fromEntries(keys.map(k=>[k,Number($(k).value)/(rates.has(k)?100:1)]));
}
function render(){
 try{
 currentInput=parse();current=calculate(currentInput);$('error').textContent='';
 const r=current; for(const k of ['net','periodNet','revenue','consumedCost','fulfillment','commission','overheadShare','priceFloor','priceTarget'])$(k).textContent=readable(r[k]);
 $('netLedger').textContent=readable(Math.max(0,r.net));
 $('breakEvenOrders').textContent=r.breakEvenOrders===null?'Not achievable':r.breakEvenOrders.toLocaleString('en-US');
 $('margin').textContent=r.margin===null?'No retained revenue':(r.margin*100).toFixed(1)+'% expected net margin';
 $('status').textContent=r.net>=0?'PROFITABLE':'LOSS EXPECTED';$('net').closest('.summary-main').dataset.state=r.net>=0?'profit':'loss';
 const components=[[r.consumedCost,'cost'],[r.fulfillment,'shipping'],[r.commission,'commission'],[r.overheadShare,'overhead'],[Math.max(0,r.net),'profit']];
 const total=components.reduce((s,[v])=>s+v,0);
 $('bar').replaceChildren(...components.map(([v,c])=>{const span=document.createElement('span');span.className=c;span.style.width=(total?100*v/total:0)+'%';return span;}));
 $('applyTarget').disabled=r.priceTarget===null||r.priceTarget<=0||r.priceTarget>1e9;
 }catch(e){current=null;currentInput=null;$('error').textContent=e.message;for(const id of ['net','periodNet','revenue','consumedCost','fulfillment','commission','overheadShare','priceFloor','priceTarget','breakEvenOrders','margin','netLedger'])$(id).textContent='—';$('status').textContent='CHECK INPUTS';$('net').closest('.summary-main').dataset.state='invalid';$('applyTarget').disabled=true;$('bar').replaceChildren();}
}
function persist(){try{localStorage.setItem(STORAGE,JSON.stringify(scenarios));return true}catch{$('saveStatus').textContent='Storage unavailable. Your scenarios remain only until reload; export CSV now.';return false}}
function renderList(){const el=$('list');el.replaceChildren();
 if(!scenarios.length){const p=document.createElement('p');p.className='empty';p.textContent='No scenarios saved. Change your inputs, then save a scenario to compare prices.';el.append(p);$('export').disabled=true;return;}
 $('export').disabled=false;
 const wrapper=document.createElement('div');wrapper.className='table-wrap';const table=document.createElement('table');const head=document.createElement('thead');const hr=document.createElement('tr');for(const v of ['Scenario','Price','Net / order','Net / month','Actions']){const th=document.createElement('th');th.scope='col';th.textContent=v;hr.append(th)}head.append(hr);table.append(head);const body=document.createElement('tbody');
 for(const s of scenarios){let r;try{r=calculate(s.data)}catch{continue}const tr=document.createElement('tr');for(const v of [s.name,fmt(s.data.price,s.currency),fmt(r.net,s.currency),fmt(r.periodNet,s.currency)]){const td=document.createElement('td');td.textContent=v;tr.append(td)}const td=document.createElement('td');for(const [label,fn] of [['Load',()=>{for(const k of keys)$(k).value=s.data[k]*(rates.has(k)?100:1);$('name').value=s.name;$('currency').value=s.currency;render();$('name').focus()}],['Remove',()=>{scenarios=scenarios.filter(x=>x.id!==s.id);persist();renderList();$('saveStatus').textContent='Scenario removed.'}]]){const btn=document.createElement('button');btn.type='button';btn.className='action';btn.textContent=label;btn.setAttribute('aria-label',label+' '+s.name);btn.addEventListener('click',fn);td.append(btn)}tr.append(td);body.append(tr)}table.append(body);wrapper.append(table);el.append(wrapper)}
$('inputs').addEventListener('input',render);
$('inputs').addEventListener('submit',e=>{e.preventDefault();render();if(!current)return;if(scenarios.length>=1000){$('saveStatus').textContent='Export and remove older scenarios first.';return}scenarios.push({id:crypto.randomUUID(),name:$('name').value.trim()||'Untitled scenario',currency:currency(),data:currentInput});const ok=persist();renderList();if(ok)$('saveStatus').textContent='Scenario saved on this device.';});
$('reset').addEventListener('click',()=>{$('inputs').reset();render()});
$('applyTarget').addEventListener('click',()=>{if(current?.priceTarget>0){$('price').value=(Math.ceil(current.priceTarget*100)/100).toFixed(2);render();$('price').focus()}});
function csvCell(value){let s=String(value??'');if(/^[=+\-@\t\r]/.test(s)&&typeof value==='string')s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
$('export').addEventListener('click',()=>{const h=['scenario','currency',...keys.map(k=>rates.has(k)?k+'Percent':k),'netPerOrder','netPerMonth','netMarginPercent','breakEvenPrice','targetPrice','breakEvenOrders'];const rows=[h,...scenarios.map(s=>{const r=calculate(s.data);return [s.name,s.currency,...keys.map(k=>s.data[k]*(rates.has(k)?100:1)),r.net.toFixed(2),r.periodNet.toFixed(2),r.margin===null?'N/A':(r.margin*100).toFixed(2),r.priceFloor??'N/A',r.priceTarget??'N/A',r.breakEvenOrders??'N/A']})];const blob=new Blob([rows.map(r=>r.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='seller-margin-scenarios.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)});
render();renderList();
