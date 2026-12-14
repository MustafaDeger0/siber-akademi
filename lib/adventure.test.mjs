import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,transition,answers} from './game.mjs';
import {adventureView} from './adventure.mjs';
import {finalQuestions,items} from '../public/adventure-data.mjs';
import {openDatabase} from './database.mjs';
import {api} from './api.mjs';
const apply=(d,a)=>transition(d,a,'2026-11-25').document;
function mastered(){const d=fresh();for(const [id,list] of Object.entries(answers)){d.done.push(id);for(let i=0;i<list.length;i++)d.claimed.push(id+':'+i);}d.total=1200;return d;}
test('existing achievements fund cosmetic collectibles without changing XP; locks and ownership are enforced',()=>{
 let d=mastered();const before=structuredClone(d);assert.equal(adventureView(d).balance,1200);
 d=apply(d,{type:'buy',item:'compass'});assert.equal(adventureView(d).balance,1050);assert.equal(d.total,1200);assert.deepEqual(d.claimed,before.claimed);
 assert.deepEqual(apply(d,{type:'buy',item:'compass'}),d);
 d=apply(d,{type:'equip',item:'compass'});assert.equal(adventureView(d).equipped,'compass');
 assert.throws(()=>apply(d,{type:'equip',item:'shield'}));
 assert.throws(()=>apply(fresh(),{type:'buy',item:'compass'}));
 const legacy=fresh();legacy.done=['message'];legacy.claimed=['message:0','message:1','message:2'];assert.throws(()=>apply(legacy,{type:'buy',item:'key'}));
 assert.throws(()=>apply(d,{type:'path',path:'social'}));assert.equal(adventureView({...d,adventure:{path:'social'}}).path,undefined);
});
test('practice is unscored and leaves a scored checkpoint, review, daily progress and rewards intact',()=>{
 let d=apply(fresh(),{type:'start',mission:'message',mode:'resume',runId:'real'});
 d=apply(d,{type:'answer',step:0,option:1,runId:'real'});const original=structuredClone(d);
 d=apply(d,{type:'start',mission:'message',mode:'practice',runId:'practice'});
 for(let step=0;step<5;step++)d=apply(d,{type:'answer',step,option:0,runId:'practice'});
 d=apply(d,{type:'complete',runId:'practice'});assert.equal(d.total,30);assert.deepEqual(d.claimed,original.claimed);assert.deepEqual(d.review,original.review);assert.deepEqual(d.daily,original.daily);assert.deepEqual(d.attempts,original.attempts);assert.deepEqual(d.runs.message,original.runs.message);
 d=apply(d,{type:'start',mission:'message',mode:'resume',runId:'unused'});assert.equal(d.run.id,'real');assert.equal(d.run.step,1);assert.equal(d.run.practice,undefined);
});
test('final requires current mastery, enforces ordered decisions and pays the passing bonus once',()=>{
 assert.throws(()=>apply(fresh(),{type:'final-start',runId:'f'}));let d=mastered();d.review=['message:0'];assert.throws(()=>apply(d,{type:'final-start',runId:'f'}));d.review=[];
 d=apply(d,{type:'final-start',runId:'f'});assert.throws(()=>apply(d,{type:'final-complete',runId:'f'}));assert.throws(()=>apply(d,{type:'final-answer',runId:'f',step:3,option:0}));
 for(let step=0;step<6;step++){const option=step===0?(finalQuestions[step].correct+1)%3:finalQuestions[step].correct;d=apply(d,{type:'final-answer',runId:'f',step,option});}
 d=apply(d,{type:'final-complete',runId:'f'});assert.equal(d.adventure.final.score,5);assert.equal(d.adventure.finalWon,true);assert.equal(d.total,1290);
 assert.equal(apply(d,{type:'final-complete',runId:'f'}).total,1290);
 d=apply(d,{type:'final-start',runId:'f2'});for(let step=0;step<6;step++)d=apply(d,{type:'final-answer',runId:'f2',step,option:finalQuestions[step].correct});d=apply(d,{type:'final-complete',runId:'f2'});assert.equal(d.total,1290);
});
test('a missed final can be retried with feedback, without losing earned XP',()=>{
 let d=apply(mastered(),{type:'final-start',runId:'f'});for(let step=0;step<6;step++)d=apply(d,{type:'final-answer',runId:'f',step,option:(finalQuestions[step].correct+1)%3});d=apply(d,{type:'final-complete',runId:'f'});assert.equal(d.total,1200);assert.equal(d.adventure.final.passed,false);assert.equal(d.adventure.finalWon,undefined);
});
test('API rejects forged rewards, returns adventure state and reset removes collectibles and final progress',async()=>{
 process.env.SQLITE_PATH=':memory:';const db=await openDatabase('');const id='api-private';
 const call=(path,body,method='POST')=>api(new Request('https://academy.example'+path,{method:body?method:'GET',headers:{origin:'https://academy.example',...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined}),db,{userId:id});
 try{
  assert.equal((await call('/api/profile',{username:'ApiKasif',avatar:'fox'},'PUT')).status,200);
  assert.equal((await call('/api/crew',undefined,'GET')).status,404);assert.equal((await call('/api/crew',{type:'create'})).status,404);
  let response=await call('/api/game',{type:'buy',item:'shield',gems:99999,xp:99999});assert.equal(response.status,400);
  response=await call('/api/game',{type:'path',path:'social'});assert.equal(response.status,400);
  response=await call('/api/reset',{confirmation:'SIFIRLA'});const p=(await response.json()).player;assert.equal(p.adventure.balance,0);assert.deepEqual(p.adventure.inventory,[]);assert.equal(p.adventure.finalWon,false);assert.equal(p.username,'ApiKasif');
 }finally{await db.close();}
});

test('one island funds one item only, legacy gear survives and XP cannot be forged',()=>{
 const d=fresh();d.total=240;d.done=['message'];d.claimed=Array.from({length:5},(_,i)=>'message:'+i);
 d.adventure={spent:15,inventory:['compass'],equipped:'compass'};
 assert.equal(adventureView(d).balance,240);
 const after=apply(d,{type:'buy',item:'surf',cost:0});
 assert.equal(adventureView(after).balance,80);
 assert.throws(()=>apply(after,{type:'buy',item:'indigo',xp:999}));
 assert.throws(()=>apply(d,{type:'buy',item:'nebula'}));
 assert.deepEqual(adventureView(apply(after,{type:'equip',item:'surf'})).look,{accessory:'compass',frame:'surf'});
});

test('legacy bonuses and owned items remain spendable without exposing social controls',()=>{
 const d=fresh();d.total=180;d.adventure={teamReward:true,thanks:3,giftsReceived:1,inventory:['compass'],xpSpent:150};
 const v=adventureView(d);
 assert.equal(v.balance,50);assert.deepEqual(v.inventory,['compass']);
 for(const key of ['teamReward','thanks','giftsReceived'])assert.ok(!(key in v));
});
