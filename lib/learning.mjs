import {worlds} from '../public/worlds.mjs';
import {reviewQuestion,transferTasks} from '../public/learning-lab-data.mjs';
import {islandOpen,islandCleared,validResponse,responseCorrect} from '../public/learning-rules.mjs';
import {GameError} from './errors.mjs';
import {questTasks,workshopTasks} from '../public/expeditions.mjs';
const activities=[...transferTasks,...questTasks,...workshopTasks];
function available(d,t){
 if(!t||!islandCleared(d,t.unlock))return false;
 return !t.stage||questTasks.every(prev=>prev.skill!==t.skill||prev.stage>=t.stage||d.learning.transfers[prev.id]?.complete);
}
export const learningActions=new Set(['experience-settings','review-start','review-answer','transfer-start','transfer-answer']);
export function addDays(day,days){const date=new Date(day+'T12:00:00Z');date.setUTCDate(date.getUTCDate()+days);return date.toISOString().slice(0,10);}
export function ensureLearning(d,day){d.learning||={};d.learning.skills||={};d.learning.transfers||={};for(const w of worlds){if(!d.learning.skills[w.id])d.learning.skills[w.id]={attempts:0,correct:0,recent:[],reviewStage:0,...(islandCleared(d,w.id)?{nextReview:day,baseline:true}:{})};}return d.learning;}
export function adaptation(d,id){const s=d.learning?.skills?.[id]||{recent:[],attempts:0},recent=s.recent||[],failures=recent.filter(x=>!x.correct).length,independent=recent.filter(x=>x.correct&&!x.hintUsed).length;
 const level=failures>=2?1:independent>=3&&failures===0?3:2;
 return {id,level,guided:failures>=2,attempts:s.attempts||0,reason:failures>=2?'Bu beceride birkaç kez zorlandın; ipuçlu bir örnekle güçlenebilirsin.':level===3?'Son yanıtların güçlü; yeni bir durumu birden fazla koşulla çözebilirsin.':(s.attempts||0)===0?'Henüz yeterli yanıt verisi yok. İlk kontrolle sana uygun desteği belirleyeceğiz.':'Bir yeni örnekle becerini pekiştirebilirsin.'};
}
export function recordAttempt(d,id,correct,hintUsed,day,kind='core'){const learning=ensureLearning(d,day),s=learning.skills[id];learning.journal||={};learning.journal[day]||=[];const event=kind+':'+id;if(!learning.journal[day].includes(event))learning.journal[day].push(event);for(const old of Object.keys(learning.journal).sort().slice(0,-60))delete learning.journal[old];if(kind==='recall'&&correct&&!hintUsed)s.independentRecall=true;s.attempts++;if(correct)s.correct++;s.recent=[...(s.recent||[]),{correct:!!correct,hintUsed:!!hintUsed,day,kind}].slice(-6);}
export function markMastery(d,id,day){const s=ensureLearning(d,day).skills[id];if(!s.nextReview){s.nextReview=addDays(day,1);s.reviewStage=0;s.baseline=false;}}
export function learningView(document,day){const d=structuredClone(document),l=ensureLearning(d,day),open=worlds.filter(w=>islandOpen(d,w.id)),due=worlds.filter(w=>islandCleared(d,w.id)&&l.skills[w.id].nextReview&&l.skills[w.id].nextReview<=day).map(w=>({id:w.id,name:w.name,due:l.skills[w.id].nextReview,baseline:!!l.skills[w.id].baseline})).sort((a,b)=>a.due.localeCompare(b.due));
 const candidates=open.map(w=>adaptation(d,w.id)),recommended=candidates.find(s=>s.guided)||candidates.find(s=>due.some(x=>x.id===s.id))||candidates.find(s=>!islandCleared(d,s.id))||candidates[0];
 const dates=Array.from({length:7},(_,i)=>addDays(day,-6+i)),activeDays=dates.filter(date=>l.journal?.[date]?.length).length;
 return {experience:{goal:l.goal||3,activeDays,dates:dates.map(date=>({date,active:!!l.journal?.[date]?.length})),calm:!!l.calm},passport:worlds.map(w=>({id:w.id,name:w.name,learned:w.questions.filter((_,i)=>d.claimed.includes(w.id+':'+i)&&!d.review?.includes(w.id+':'+i)).length,applied:transferTasks.filter(t=>t.skill===w.id&&l.transfers[t.id]?.complete).length,recall:!!l.skills[w.id].independentRecall||l.skills[w.id].recent.some(a=>a.kind==='recall'&&a.correct&&!a.hintUsed)})),adaptive:candidates,recommended,due,schedules:worlds.filter(w=>islandCleared(d,w.id)).map(w=>({id:w.id,name:w.name,nextReview:l.skills[w.id].nextReview,checks:l.skills[w.id].reviewChecks||0,stage:l.skills[w.id].reviewStage||0})),reviewRun:l.reviewRun?{...l.reviewRun,question:reviewQuestion(l.reviewRun.skill,l.reviewRun.level)}:null,transferRun:l.transferRun?{...l.transferRun,question:activities.find(t=>t.id===l.transferRun.taskId)}:null,workshops:workshopTasks.map(t=>({id:t.id,group:t.group,complete:!!l.transfers[t.id]?.complete})),quests:questTasks.map(t=>({id:t.id,open:available(d,t),complete:!!l.transfers[t.id]?.complete})),transfers:transferTasks.map(t=>({id:t.id,title:t.title,type:t.type,skill:t.skill,unlockName:worlds.find(w=>w.id===t.unlock)?.name,open:islandCleared(d,t.unlock),complete:!!l.transfers[t.id]?.complete,lastResult:l.transfers[t.id]?.lastResult||null})),teacherNote:l.teacherNote||null,teamProjectWon:!!l.teamProjectWon};
}
export function learningTransition(document,action,day){const d=structuredClone(document),l=ensureLearning(d,day);let correct=null;
 if(action.type==='experience-settings'){if(['1','3','5'].includes(action.mode))l.goal=Number(action.mode);else if(['calm','lively'].includes(action.mode))l.calm=action.mode==='calm';else throw new GameError('Geçerli bir tercih seç.');return {document:d,correct:null,delta:0};}
 if(action.type==='review-start'){
  const view=learningView(d,day),id=action.mission||view.due[0]?.id||view.recommended?.id;if(!islandOpen(d,id))throw new GameError('Önce bu becerinin adasını aç.');
  const level=adaptation(d,id).level;l.reviewRun={id:action.runId,skill:id,level,step:0,results:[],complete:false,spaced:view.due.some(x=>x.id===id)};
 }else if(action.type==='transfer-start'){
  const task=activities.find(t=>t.id===action.item);if(task?.stage&&!available(d,task))throw new GameError('Önce ilgili adayı ve önceki aşamaları tamamla.');
  if(!task||(!task.group&&!islandCleared(d,task.unlock)))throw new GameError('Bu uygulama için ilgili adayı tamamla.');
  l.transferRun={id:action.runId,taskId:task.id,skill:task.skill,step:0,results:[],complete:false};
 }else{
  const review=action.type==='review-answer',r=review?l.reviewRun:l.transferRun;if(!r||r.id!==action.runId)throw new GameError('Öğrenme etkinliğini yeniden aç.');
  const question=review?reviewQuestion(r.skill,r.level):activities.find(t=>t.id===r.taskId);
  if(action.step!==0||!question||!validResponse(question,action.option))throw new GameError('Etkinlikteki seçimlerini tamamla.');
  if(r.complete)return {document:d,...r.results[0],delta:0,replayed:true};
  correct=responseCorrect(question,action.option);recordAttempt(d,r.skill,correct,action.hintUsed,day,review?'recall':'application');r.results=[{correct,delta:0,choice:action.option,penaltyReason:'learning'}];r.step=1;r.complete=true;
  if(review){const s=l.skills[r.skill];s.reviewChecks=(s.reviewChecks||0)+1;s.lastReview=day;s.lastRecallCorrect=correct;s.baseline=false;if(r.spaced){s.reviewStage=correct&&!action.hintUsed?Math.min(3,(s.reviewStage||0)+1):0;s.nextReview=addDays(day,[1,3,7,14][s.reviewStage]);}}
  else{const previous=l.transfers[r.taskId]||{};l.transfers[r.taskId]={complete:previous.complete||correct,attempts:(previous.attempts||0)+1,lastResult:{correct,day},completedAt:correct?(previous.completedAt||day):previous.completedAt||null};}
 }
 return {document:d,correct,delta:0};
}
