import {cases,projects,confidenceLabels,rubric,worldChanges} from '../public/studio-data.mjs';
import {worlds} from '../public/worlds.mjs';
import {islandCleared} from '../public/learning-rules.mjs';
import {GameError} from './errors.mjs';
export const studioActions=new Set(['case-start','case-choice','project-save','publication']);
const fail=message=>{throw new GameError(message);};
export function validateReflection(value){
 if(!value||typeof value!=='object'||!Object.hasOwn(confidenceLabels,value.confidence)||typeof value.reason!=='string'||value.reason.trim().length<12||value.reason.length>350)fail('Eminliğini seç ve kararının nedenini 12–350 karakterle açıkla.');
 return {confidence:value.confidence,reason:value.reason.trim()};
}
export function saveReflection(d,action,correct){
 if(action.reflection===undefined)return; // Older clients can finish already-open sessions.
 const value=validateReflection(action.reflection);d.studio||={};d.studio.reflections||={};
 d.studio.reflections[action.mission]={...value,step:action.step,choice:action.option,correct,at:Date.now()};
}
export function studioView(d){const s=d.studio||{};return {
 cases:cases.map(c=>({id:c.id,open:islandCleared(d,c.skill),run:s.cases?.[c.id]||null})),
 projects:projects.map(p=>({id:p.id,open:islandCleared(d,p.skill),work:s.projects?.[p.id]||null})),
 reflections:s.reflections||{},
 world:worlds.map(w=>({id:w.id,restored:islandCleared(d,w.id),...worldChanges[w.id]})),
 };}
export function studioTransition(document,action){const d=structuredClone(document);d.studio||={};const s=d.studio;s.cases||={};s.projects||={};
 if(action.type==='publication'){
  const w=s.projects[action.item];
  if(!projects.some(p=>p.id===action.item)||!w||w.revision!==action.revision)fail('Çalışma değişti. Sayfayı yenile.');
  if(action.mode==='hide')delete w.publishedAt;
  else if(action.mode==='publish'&&w.status==='submitted'){
   if(w.fields.some(t=>/@|https?:|www\.|(?:\d[\s().+-]*){7}/i.test(t)))fail('Bağlantı, telefon veya e-posta bilgilerini kaldırıp çalışmanı yeniden gönder.');
   w.publishedAt ||= Date.now();
  }else fail('Önce çalışmanı tamamlayıp öğretmenine gönder.');
 }else if(action.type==='case-start'){
  const c=cases.find(c=>c.id===action.item);if(!c)fail('Olay dosyası bulunamadı.');if(!islandCleared(d,c.skill))fail('Olay için önce ilgili adayı tamamla.');
  const old=s.cases[c.id];if(old&&!old.complete&&action.mode!=='restart')return {document:d};
  if(typeof action.runId!=='string'||!action.runId)fail('Olay oturumu oluşturulamadı.');
  s.cases[c.id]={id:action.runId,node:'start',history:[],complete:false,previousReport:old?.complete?{history:old.history,finishedAt:old.finishedAt}:old?.previousReport||null};
 }else if(action.type==='case-choice'){
  const c=cases.find(c=>c.id===action.item),r=s.cases[action.item];if(!c||!r||r.id!==action.runId)fail('Olay dosyasını yeniden aç.');
  if(r.history.some(h=>h.node===action.node))return {document:d,replayed:true};
  if(r.complete||r.node!==action.node)fail('Önce olayın sıradaki kararını tamamla.');
  const node=c.nodes[r.node],answer=node.choices?.find(o=>o.id===action.option);if(!answer)fail('Geçerli bir olay kararı seç.');
  if(r.history.length>=12)fail('Olayın karar sınırına ulaşıldı.');
  r.history.push({node:r.node,choice:answer.id,label:answer.label,outcome:answer.outcome,principle:answer.principle});r.node=answer.next;r.complete=!c.nodes[r.node].choices;
  if(r.complete)r.finishedAt=Date.now();
 }else if(action.type==='project-save'){
  const p=projects.find(p=>p.id===action.item);if(!p)fail('Atölye çalışması bulunamadı.');if(!islandCleared(d,p.skill))fail('Atölye için önce ilgili adayı tamamla.');
  if(!Array.isArray(action.fields)||action.fields.length!==3||action.fields.some(v=>typeof v!=='string'||v.length>450))fail('Üç çalışma alanı en fazla 450 karakter olmalı.');
  if(!['draft','submitted'].includes(action.mode))fail('Geçerli bir kayıt türü seç.');
  const fields=action.fields.map(v=>v.trim());if(action.mode==='submitted'&&fields.some(v=>v.length<12))fail('Göndermeden önce her alanı en az 12 karakterle tamamla.');
  const old=s.projects[p.id];if(old?.status==='submitted'&&action.mode==='submitted'&&JSON.stringify(old.fields)===JSON.stringify(fields))return {document:d,replayed:true};
  const changed=!old||JSON.stringify(old.fields)!==JSON.stringify(fields);
  s.projects[p.id]={fields,status:action.mode,revision:(old?.revision||0)+(changed?1:0),updatedAt:Date.now(),assessment:old?.assessment||null};
 }else fail('İşlem bulunamadı.');
 return {document:d,delta:0};
}
export function assessProject(d,{item,revision,scores,note}){
 const p=d.studio?.projects?.[item];if(!projects.some(x=>x.id===item)||!p||p.status!=='submitted')fail('Önce gönderilmiş bir çalışma seç.');
 if(p.revision!==revision)fail('Çalışma değişti. Listeyi yenileyip yeni sürümü değerlendir.');
 if(!scores||Object.keys(scores).length!==3||rubric.some(r=>!Number.isInteger(scores[r.id])||scores[r.id]<0||scores[r.id]>2))fail('Üç ölçüt için 0, 1 veya 2 seç.');
 if(typeof note!=='string'||note.trim().length<5||note.length>500)fail('Geri bildirim 5–500 karakter olmalı.');
 p.assessment={revision,scores:Object.fromEntries(rubric.map(r=>[r.id,scores[r.id]])),note:note.trim(),at:Date.now()};
}

export function assessReflection(d,{item,revision,score,note}){
 const r=d.studio?.reflections?.[item];if(!r||!worlds.some(w=>w.id===item))fail('Karar gerekçesi bulunamadı.');
 if(r.at!==revision)fail('Gerekçe değişti. Listeyi yenileyip güncel gerekçeyi değerlendir.');
 if(!Number.isInteger(score)||score<0||score>2||typeof note!=='string'||note.trim().length<5||note.length>500)fail('0–2 arasında düzey ve 5–500 karakter geri bildirim gir.');
 r.assessment={score,note:note.trim(),at:Date.now()};
}
