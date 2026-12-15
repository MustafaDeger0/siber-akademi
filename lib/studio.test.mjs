import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,transition} from './game.mjs';
import {studioView,assessProject} from './studio.mjs';
import {cases,projects} from '../public/studio-data.mjs';
import {worlds} from '../public/worlds.mjs';
import {projectPreview} from '../public/studio-ui.mjs';
function cleared(){const d=fresh();d.done=worlds.map(w=>w.id);d.cleared=[...d.done];d.claimed=worlds.flatMap(w=>w.questions.map((_,i)=>w.id+':'+i));return d;}
const act=(d,a)=>transition(d,a,'2026-12-09');
test('every authored case path terminates, has meaningful consequences and no cycle or missing target',()=>{
 for(const c of cases){let endings=0,paths=0;const walk=(id,seen=[])=>{assert.ok(c.nodes[id],c.id+':'+id);assert.ok(!seen.includes(id));assert.ok(seen.length<=12);const n=c.nodes[id];if(!n.choices){endings++;return;}paths+=n.choices.length;assert.equal(new Set(n.choices.map(x=>x.id)).size,n.choices.length);for(const o of n.choices){assert.ok(o.outcome.length>20);assert.ok(o.principle.length>12);walk(o.next,[...seen,id]);}};walk('start');assert.ok(endings>3);assert.ok(paths>8);}
});
test('case gates, save/resume, duplicate safety, tampered node and cross-run isolation',()=>{
 assert.throws(()=>act(fresh(),{type:'case-start',item:cases[0].id,runId:'a'}));let d=act(cleared(),{type:'case-start',item:cases[0].id,runId:'a'}).document;
 const run=structuredClone(d.studio.cases[cases[0].id]);assert.deepEqual(act(d,{type:'case-start',item:cases[0].id,runId:'b'}).document.studio.cases[cases[0].id],run);
 assert.throws(()=>act(d,{type:'case-choice',item:cases[0].id,runId:'a',node:'protect',option:'report'}));assert.throws(()=>act(d,{type:'case-choice',item:cases[0].id,runId:'other',node:'start',option:'verify'}));
 d=act(d,{type:'case-choice',item:cases[0].id,runId:'a',node:'start',option:'open'}).document;assert.equal(d.studio.cases[cases[0].id].node,'page');
 const repeat=act(d,{type:'case-choice',item:cases[0].id,runId:'a',node:'start',option:'verify'});assert.ok(repeat.replayed);assert.equal(repeat.document.studio.cases[cases[0].id].node,'page');assert.equal(repeat.document.total,0);
});
test('all actual case choices can be played to a persistent report, restarted and never mint XP',()=>{for(const c of cases){let d=act(cleared(),{type:'case-start',item:c.id,runId:c.id}).document;while(!d.studio.cases[c.id].complete){const r=d.studio.cases[c.id],o=c.nodes[r.node].choices.at(-1);d=act(d,{type:'case-choice',item:c.id,runId:r.id,node:r.node,option:o.id}).document;}assert.ok(d.studio.cases[c.id].finishedAt);const report=structuredClone(d.studio.cases[c.id].history);d=act(d,{type:'case-start',item:c.id,runId:'new',mode:'restart'}).document;assert.deepEqual(d.studio.cases[c.id].previousReport.history,report);assert.equal(d.total,0);}});
test('workshop validates drafts and submissions, persists assessment and rejects stale teacher reviews',()=>{
 const item=projects[0].id;assert.throws(()=>act(fresh(),{type:'project-save',item,fields:['','',''],mode:'draft'}));let d=act(cleared(),{type:'project-save',item,fields:['','',''],mode:'draft'}).document;
 assert.throws(()=>act(d,{type:'project-save',item,fields:['short','',''],mode:'submitted'}));assert.throws(()=>act(d,{type:'project-save',item,fields:['x'.repeat(451),'',''],mode:'draft'}));
 const fields=['Kurgusal ödül mesajı yazdım.','Acele baskısı ve beklenmedik ödül var.','Yetişkine sorup resmî kanaldan doğrularım.'];d=act(d,{type:'project-save',item,fields,mode:'submitted'}).document;
 const revision=d.studio.projects[item].revision,scores={accuracy:2,reasoning:1,action:2};assessProject(d,{item,revision,scores,note:'İkinci işaretin neden risk olduğunu da açıkla.'});assert.equal(d.studio.projects[item].assessment.scores.reasoning,1);assert.ok(act(d,{type:'project-save',item,fields,mode:'submitted'}).replayed);
 assert.throws(()=>assessProject(d,{item,revision,scores:{...scores,accuracy:3},note:'Geri bildirim.'}));fields[1]+=' Koşulları okumadan bilgi isteniyor.';d=act(d,{type:'project-save',item,fields,mode:'submitted'}).document;assert.equal(d.studio.projects[item].revision,revision+1);assert.equal(d.studio.projects[item].assessment.revision,revision);assert.throws(()=>assessProject(d,{item,revision,scores,note:'Eski sürüm yorumu.'}));assert.equal(d.total,0);
});
test('critical reflection is validated and captured with original choice; replay cannot rewrite it',()=>{
 let d=act(fresh(),{type:'start',mission:'message',runId:'reflection'}).document;assert.throws(()=>act(d,{type:'answer',runId:'reflection',step:0,option:0,reflection:{confidence:'forged',reason:'Yanlış bir eminlik türü.'}}));
 const reflection={confidence:'sure',reason:'Mesajdaki acele baskısı şüphe uyandırdığı için.'};d=act(d,{type:'answer',runId:'reflection',step:0,option:1,reflection}).document;assert.equal(d.studio.reflections.message.reason,reflection.reason);assert.equal(d.studio.reflections.message.correct,true);
 const r=act(d,{type:'answer',runId:'reflection',step:0,option:0,reflection:{confidence:'guess',reason:'Gerekçeyi sonradan değiştirmek istiyorum.'}});assert.equal(r.document.studio.reflections.message.confidence,'sure');
});
test('legacy documents expose truthful empty evidence and permanent world restoration survives a review miss',()=>{let d=fresh();assert.deepEqual(studioView(d).reflections,{});assert.equal(studioView(d).world.some(x=>x.restored),false);d=cleared();d.review=['message:0'];assert.equal(studioView(d).world[0].restored,true);assert.ok(!('teamRestored' in studioView(d)));});
test('student creation preview escapes all authored text and labels six distinct tasks',()=>{const html=projectPreview(projects[0],['<img src=x onerror=alert(1)>','<script>evil</script>','&']);assert.ok(!html.includes('<img'));assert.ok(!html.includes('<script>'));assert.ok(html.includes('&lt;script&gt;'));assert.equal(new Set(projects.map(p=>p.skill)).size,6);});

test('studio API isolates student work and teacher assessment behind authenticated opaque references',async()=>{
 const {openDatabase}=await import('./database.mjs'),{api}=await import('./api.mjs'),{createAdmin}=await import('./admin.mjs');process.env.SQLITE_PATH=':memory:';const db=await openDatabase(''),origin='https://academy.test';
 const req=(path,body,method='POST',cookie='',site=origin)=>new Request(origin+path,{method:body?method:'GET',headers:{origin:site,cookie,...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
 const a={userId:'student-a'},b={userId:'student-b'};
 try{
  for(const [u,name]of [[a,'Student_A'],[b,'Student_B']])assert.equal((await api(req('/api/profile',{username:name,avatar:'fox'},'PUT'),db,u)).status,200);
  const d=cleared();d.studio={reflections:{message:{confidence:'unsure',reason:'Mesajdaki acele baskısının riskini düşündüm.',correct:true,at:123,step:4,choice:2}}};await db.prepare('UPDATE players SET document=? WHERE id=?').bind(JSON.stringify(d),a.userId).run();
  let response=await api(req('/api/game',{type:'case-start',item:'lost-account'}),db,a);assert.equal(response.status,200);const run=(await response.json()).player.studio.cases[0].run;assert.ok(run.id);
  assert.equal((await api(req('/api/game',{type:'case-choice',item:'lost-account',runId:run.id,node:'start',option:'verify'}),db,b)).status,400);
  assert.equal((await api(req('/api/game',{type:'project-save',item:'message-card',mode:'submitted',fields:['Mesajda beklenmedik bir ödül var.','Acele giriş baskısı ve şifre isteği şüpheli.','Resmî kanaldan doğrulayıp bir yetişkine danışırım.']}),db,a)).status,200);
  const privateView=await (await api(req('/api/me'),db,b)).json();assert.equal(privateView.player.studio.projects[0].work,null);
  assert.equal((await api(req('/api/game',{type:'project-save',item:'message-card',mode:'draft',fields:['','','']},'POST','','https://evil.test'),db,a)).status,403);
  const admin=createAdmin(db,{secret:'studio-test-only-strong-password'});assert.equal((await admin(req('/api/admin/assess',{ref:'student-a',item:'message-card'}))).status,401);
  const login=await admin(req('/api/admin/login',{password:'studio-test-only-strong-password'})),cookie=login.headers.get('set-cookie');const players=await (await admin(req('/api/admin/players',null,'GET',cookie))).json(),ref=players.players.find(p=>p.username==='Student_A').ref;
  const body={ref,item:'message-card',revision:1,scores:{accuracy:2,reasoning:2,action:2},note:'İşaretleri açıkça açıklamışsın. Yeni durumda da dene.'};
  assert.equal((await admin(req('/api/admin/assess',{...body,ref:'student-a'},'POST',cookie))).status,404);assert.equal((await admin(req('/api/admin/assess',body,'POST',cookie))).status,200);
  assert.equal((await admin(req('/api/admin/assess',{ref,kind:'reflection',item:'message',revision:122,score:2,note:'Eski gerekçeye not.'},'POST',cookie))).status,400);
  assert.equal((await admin(req('/api/admin/assess',{ref,kind:'reflection',item:'message',revision:123,score:2,note:'Gerekçen durumdaki ayrıntıyı açıklıyor.'},'POST',cookie))).status,200);
  const me=await (await api(req('/api/me'),db,a)).json();assert.equal(me.player.studio.projects[0].work.assessment.scores.accuracy,2);assert.equal(me.player.studio.reflections.message.assessment.score,2);assert.equal(me.player.rewards.total,0);
  const gallery=async()=> (await api(req('/api/gallery'),db,{anonymous:true})).json();
  const publish={type:'publication',mode:'publish',item:'message-card',revision:1};
  assert.equal((await gallery()).total,0);
  assert.equal((await api(req('/api/game',publish),db,b)).status,400);
  assert.equal((await api(req('/api/game',publish),db,a)).status,200);
  const visible=await gallery();assert.equal(visible.total,1);
  assert.deepEqual(Object.keys(visible.entries[0]).sort(),['at','fields','id']);
  assert.deepEqual(visible.entries[0].fields,me.player.studio.projects[0].work.fields);
  assert.equal((await api(req('/api/game',{...publish,mode:'hide'}),db,a)).status,200);
  assert.equal((await gallery()).total,0);
  assert.equal((await api(req('/api/reset',{confirmation:'SIFIRLA'}),db,a)).status,200);const reset=await (await api(req('/api/me'),db,a)).json();assert.equal(reset.player.studio.projects[0].work,null);assert.deepEqual(reset.player.studio.reflections,{});
 }finally{await db.close();}
});
