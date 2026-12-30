export const stages=['To contact','Waiting','Replied','Closed'];
export const kinds=['Freelance','Ambassador','Other'];
export const today=()=>{let d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
export const dateValid=v=>v===''||(/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v);
export const keyOf=r=>[r.organization,r.title].map(v=>v.trim().toLowerCase().replace(/\s+/g,' ')).join('|');
export function validate(r){
 if(!r||typeof r!=='object'||Array.isArray(r))throw Error('Invalid record');
 let out={};for(const [k,max] of Object.entries({id:80,organization:100,title:100,contact:180,notes:1000,nextAction:120,due:10,lastContact:10,stage:30,kind:30})){
 if(typeof r[k]!=='string'||r[k].length>max)throw Error('Invalid '+k);out[k]=r[k].trim()}
 if(!out.id||!out.organization||!out.title||!stages.includes(out.stage)||!kinds.includes(out.kind)||!dateValid(out.due)||!dateValid(out.lastContact))throw Error('Check required fields and dates');
 return out;
}
export function parseBackup(raw){
 if(raw.length>2e6)throw Error('Backup exceeds 2 MB');
 let obj=JSON.parse(raw);if(!obj||obj.version!==1||!Array.isArray(obj.records)||obj.records.length>1000)throw Error('Unsupported backup or too many records');
 return merge([],obj.records).records;
}
export function merge(old, incoming){
 let all=old.map(validate), keys=new Set(all.map(keyOf)), ids=new Set(all.map(r=>r.id)), skipped=0;
 for(const x of incoming){let r=validate(x);if(keys.has(keyOf(r))||ids.has(r.id)){skipped++;continue} if(all.length>=1000)throw Error('1,000 record limit');all.push(r);keys.add(keyOf(r));ids.add(r.id)}
 return {records:all,skipped};
}
export function dueState(r,d=today()){return r.stage==='Closed'?'Closed':!r.due?'Unscheduled':r.due<d?'Overdue':r.due===d?'Today':'Upcoming'}
export const sorted=(a,d=today())=>[...a].sort((a,b)=>{const rank=r=>({'Overdue':0,'Today':1,'Upcoming':2,'Unscheduled':3,'Closed':4})[dueState(r,d)];return rank(a)-rank(b)||(a.due||'9999').localeCompare(b.due||'9999')||a.organization.localeCompare(b.organization)});
const csvCell=v=>'"'+String(v).replace(/^[\s]*[=+@\-]/,"'$&").replace(/"/g,'""')+'"';
export function csv(records,privateFields=false){let cols=['organization','title','kind','stage','lastContact','due','nextAction'];if(privateFields)cols.push('contact','notes');return [cols.join(','),...records.map(r=>cols.map(k=>csvCell(r[k])).join(','))].join('\r\n')}
const md=v=>String(v).replace(/[\\|\n\r<>]/g, x=>x==='\n'||x==='\r'?' ':x==='<'?'&lt;':x==='>'?'&gt;':'\\'+x);
export function markdown(records){return '# Follow-up handoff\n\nContact and private notes omitted.\n\n| Organization | Opportunity | Stage | Due | Next action |\n|---|---|---|---|---|\n'+records.map(r=>'| '+[r.organization,r.title,r.stage,r.due||'—',r.nextAction].map(md).join(' | ')+' |').join('\n')}
