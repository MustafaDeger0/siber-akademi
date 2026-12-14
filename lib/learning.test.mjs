import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,transition,answers} from './game.mjs';
import {adaptation,ensureLearning,recordAttempt,learningView,learningTransition,markMastery} from './learning.mjs';
import {transferTasks,reviewQuestion} from '../public/learning-lab-data.mjs';
import {validResponse,answerText} from '../public/learning-rules.mjs';
import {openDatabase} from './database.mjs';
import {crewAction,crewView} from './crew.mjs';
const day='2026-11-25';
function cleared(){const d=fresh();d.done=Object.keys(answers);d.cleared=[...d.done];for(const id of d.done)for(let i=0;i<5;i++)d.claimed.push(id+':'+i);d.total=1200;return d;}
test('support follows recent mistakes and fades after independent success; hinted success is not independent',()=>{const d=fresh();ensureLearning(d,day);assert.equal(adaptation(d,'message').level,2);for(let i=0;i<2;i++)recordAttempt(d,'message',false,false,day);assert.equal(adaptation(d,'message').guided,true);for(let i=0;i<6;i++)recordAttempt(d,'message',true,true,day);assert.equal(adaptation(d,'message').level,2);for(let i=0;i<3;i++)recordAttempt(d,'message',true,false,day);assert.equal(adaptation(d,'message').level,3);});
test('new mastery schedules next day; spaced success advances 3,7,14 days and errors return tomorrow',()=>{let d=cleared();ensureLearning(d,day);delete d.learning.skills.message.nextReview;markMastery(d,'message',day);assert.equal(d.learning.skills.message.nextReview,'2026-11-26');assert.equal(learningView(d,day).due.some(x=>x.id==='message'),false);for(const [date,next,correct] of [['2026-11-26','2026-11-29',true],['2026-11-29','2026-12-06',true],['2026-12-06','2026-12-20',true],['2026-12-20','2026-12-21',false]]){d=learningTransition(d,{type:'review-start',mission:'message',runId:date},date).document;const q=reviewQuestion('message',d.learning.reviewRun.level);const option=correct?q.correct:(Array.isArray(q.correct)?[0,3]:(q.correct+1)%3);d=learningTransition(d,{type:'review-answer',runId:date,step:0,option},date).document;assert.equal(d.learning.skills.message.nextReview,next);assert.equal(d.total,1200);assert.equal(d.learning.reviewRun.results[0].correct,correct);}});
test('early practice and repeated receipts cannot advance recall intervals or farm XP',()=>{let d=cleared();ensureLearning(d,day);d.learning.skills.message.nextReview='2026-12-01';d=learningTransition(d,{type:'review-start',mission:'message',runId:'r'},day).document;const option=reviewQuestion('message',d.learning.reviewRun.level).correct;d=learningTransition(d,{type:'review-answer',runId:'r',step:0,option},day).document;const replay=learningTransition(d,{type:'review-answer',runId:'r',step:0,option},day);assert.deepEqual(replay.document,d);assert.equal(d.learning.skills.message.nextReview,'2026-12-01');assert.equal(d.total,1200);assert.throws(()=>learningTransition(d,{type:'review-answer',runId:'r',step:1,option},day));});
test('legacy mastery gets a truthful first diagnostic; locked skills stay locked',()=>{const d=cleared(),v=learningView(d,day);assert.equal(v.due[0].baseline,true);assert.equal(v.adaptive[0].attempts,0);assert.throws(()=>transition(fresh(),{type:'review-start',mission:'account',runId:'bad'},day));});
test('simulations require prerequisite mastery and valid field choices; success remains after later error without XP',()=>{assert.throws(()=>transition(fresh(),{type:'transfer-start',item:'settings-lab',runId:'s'},day));let d=cleared();for(const task of transferTasks){assert.ok(answerText(task));assert.equal(validResponse(task,task.correct),true);if(task.fields)assert.equal(validResponse(task,[1,2,1]),false);d=transition(d,{type:'transfer-start',item:task.id,runId:task.id},day).document;d=transition(d,{type:'transfer-answer',runId:task.id,step:0,option:task.correct},day).document;assert.equal(d.learning.transfers[task.id].complete,true);const receipt=transition(d,{type:'transfer-answer',runId:task.id,step:0,option:task.correct},day);assert.deepEqual(receipt.document,d);assert.equal(d.total,1200);}d=transition(d,{type:'transfer-start',item:'settings-lab',runId:'again'},day).document;d=transition(d,{type:'transfer-answer',runId:'again',step:0,option:[0,0,0]},day).document;assert.equal(d.learning.transfers['settings-lab'].complete,true);assert.equal(d.learning.transfers['settings-lab'].lastResult.correct,false);});
test('all six skills have valid graduated review formats',()=>{for(const skill of Object.keys(answers))for(const level of [1,2,3]){const q=reviewQuestion(skill,level);assert.ok(validResponse(q,q.correct),skill+level);assert.ok(answerText(q));}});
test('hinted recall is recorded as supported success and returns tomorrow rather than extending the interval',()=>{let d=cleared();ensureLearning(d,day);d.learning.skills.message.reviewStage=2;d=learningTransition(d,{type:'review-start',mission:'message',runId:'hint'},day).document;d=learningTransition(d,{type:'review-answer',runId:'hint',step:0,option:reviewQuestion('message',d.learning.reviewRun.level).correct,hintUsed:true},day).document;assert.equal(d.learning.reviewRun.results[0].correct,true);assert.equal(d.learning.skills.message.reviewStage,0);assert.equal(d.learning.skills.message.nextReview,'2026-11-26');});
test('shared solution requires complementary contributions and every approval, with private ids and no score reward',async()=>{process.env.SQLITE_PATH=':memory:';const db=await openDatabase('');try{for(const id of ['private-a','private-b','private-c'])await db.prepare('INSERT INTO players (id,username,username_key,avatar,xp,completed,document,version,created_at) VALUES (?,?,?,?,1200,6,?,0,?)').bind(id,id.replace('private','Kasif'),id,'fox',JSON.stringify(cleared()),Date.now()).run();await crewAction(db,'private-a',{type:'create'},day);let c=await crewView(db,'private-a');await assert.rejects(crewAction(db,'private-a',{type:'project-approve'},day));await crewAction(db,'private-b',{type:'join',code:c.code},day);await assert.rejects(crewAction(db,'private-a',{type:'project-approve'},day));for(const id of ['private-a','private-b']){c=await crewView(db,id);assert.equal(JSON.stringify(c).includes('private-'),false);await crewAction(db,id,{type:'project-contribute',option:c.project.mine.question.correct},day);}await crewAction(db,'private-a',{type:'project-approve'},day);assert.equal((await crewView(db,'private-a')).project.complete,false);await crewAction(db,'private-b',{type:'project-approve'},day);await crewAction(db,'private-b',{type:'project-approve'},day);assert.equal((await crewView(db,'private-a')).project.complete,true);for(const id of ['private-a','private-b']){const row=await db.prepare('SELECT document FROM players WHERE id=?').bind(id).first(),d=JSON.parse(row.document);assert.equal(d.total,1200);assert.equal(d.learning.teamProjectWon,true);}await crewAction(db,'private-c',{type:'join',code:c.code},day);assert.equal((await crewView(db,'private-a')).project.complete,false);}finally{await db.close();}});

test('review and workshop tasks use scenarios distinct from the islands',async()=>{
 const {worlds}=await import('../public/worlds.mjs');
 const story=q=>q.text.trim().toLocaleLowerCase('tr');
 const seen=new Set(worlds.flatMap(w=>w.questions.map(story)));
 const reviews=worlds.flatMap(w=>[1,2,3].map(level=>reviewQuestion(w.id,level)));
 for(const q of [...reviews,...transferTasks]){
  assert.ok(!seen.has(story(q)),q.id);
  seen.add(story(q));
  assert.ok(q.hint && q.why && validResponse(q,q.correct),q.id);
 }
});

test('special missions require island mastery, save each step, and never replace a badge or grant extra XP',async()=>{
 const {expeditions,missionBadges}=await import('../public/expeditions.mjs');
 let d=cleared();
 const start=(doc,item)=>transition(doc,{type:'transfer-start',item,runId:item},day).document;
 const answer=(doc,q,option)=>transition(doc,{type:'transfer-answer',step:0,runId:q.id,option},day).document;
 const badges=()=>missionBadges({learning:learningView(d,day),studio:{cases:[]}}).filter(m=>m.earned);
 for(const [i,c] of expeditions.entries()){
  const first=c.tasks[0];
  assert.throws(()=>start(fresh(),first.id));
  assert.throws(()=>start(d,c.tasks[1].id));
  for(const q of c.tasks){
   assert.ok(validResponse(q,q.correct)&&answerText(q)&&q.hint&&q.why);
   assert.ok(!transferTasks.some(t=>t.id===q.id||t.text===q.text));
   d=answer(start(d,q.id),q,q.correct);
   assert.equal(d.learning.transfers[q.id].complete,true);
  }
  assert.equal(badges().filter(b=>b.id.startsWith('quest-')).length,i+1);
 }
 const q=expeditions[0].tasks[0];
 d=answer(start(d,q.id),q,[0,3]);
 assert.equal(d.total,1200);
 assert.equal(badges().length,7);
 assert.equal(learningView(d,day).transfers.length,8);
});

test('daily life workshops are open from day one and save independent decisions',async()=>{
 const {workshops,workshopTasks}=await import('../public/expeditions.mjs');
 let d=fresh();
 for(const group of workshops){
  const tasks=workshopTasks.filter(t=>t.group===group.id);
  assert.equal(tasks.length,4);
  for(const q of tasks){
   assert.ok(answerText(q)&&validResponse(q,q.correct));
   d=transition(d,{type:'transfer-start',item:q.id,runId:q.id},day).document;
   d=transition(d,{type:'transfer-answer',step:0,runId:q.id,option:q.correct},day).document;
  }
 }
 const l=learningView(d,day);
 assert.equal(l.workshops.filter(t=>t.complete).length,12);
 assert.equal(l.transfers.some(t=>t.complete),false);
 assert.equal(l.quests.some(t=>t.open),false);
 assert.equal(d.total,0);
});
