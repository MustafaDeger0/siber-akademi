import {randomBytes} from 'node:crypto';
const testPassword=randomBytes(16).toString('hex'),legacyPassword=randomBytes(16).toString('hex');
import {Readable,Writable} from 'node:stream';
import {openDatabase} from '../lib/database.mjs';
import {createApp} from '../server.mjs';
import {fresh,answers} from '../lib/game.mjs';
import {finalQuestions} from '../public/adventure-data.mjs';
import {crewAction} from '../lib/crew.mjs';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const {chromium}=await import(process.argv[2]||'playwright');
const output=process.env.UI_OUTPUT_DIR||join(tmpdir(),'academy-ui-smoke');mkdirSync(output,{recursive:true});
process.env.SQLITE_PATH=':memory:';const db=await openDatabase(''),server=createApp(db,{production:false,publicUrl:'https://academy.test'});
const browser=await chromium.launch({headless:true,...(process.env.UI_CHROME_PATH?{executablePath:process.env.UI_CHROME_PATH}:{channel:'chrome'})}),context=await browser.newContext({viewport:{width:1536,height:698}}),page=await context.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.setDefaultTimeout(10000);
function request(path,method,headers,body){return new Promise((resolve,reject)=>{const req=Readable.from(body?[Buffer.from(body)]:[]);req.url=path;req.method=method;req.headers={host:'academy.test',...headers};const chunks=[],result={};const res=new Writable({write(chunk,enc,done){chunks.push(Buffer.from(chunk));done()}});res.setHeader=(key,value)=>result[key.toLowerCase()]=value;res.writeHead=(status,values)=>{res.status=status;res.headersSent=true;Object.entries(values).forEach(([k,v])=>res.setHeader(k,v));};res.on('error',reject);res.on('finish',()=>resolve({status:res.status,headers:result,body:Buffer.concat(chunks)}));server.emit('request',req,res);});}
await page.route('**/*',async route=>{const req=route.request(),url=new URL(req.url());if(url.hostname!=='academy.test')return route.abort();const headers=await req.allHeaders();const r=await request(url.pathname+url.search,req.method(),headers,req.postData());await route.fulfill(r);});
const shot=async name=>{await page.screenshot({path:join(output,'ui-'+name+'.png')});};
async function waitReady(){await page.locator('#open-adventure').waitFor();}
async function tab(id){
 if(await page.locator('#close-adventure').isVisible())await page.locator('#close-adventure').click();
 if(id==='collection')await page.locator('[data-view="shop"]').click();
 else await openFeature(id);
 await page.locator('[data-section="'+id+'"]').waitFor();
 assert.equal(await page.locator('.journey-menu,.adventure-tabs').count(),0);
}
async function openFeature(id){
 if(id==='final'){await page.locator('[data-view="map"]').first().click();await page.locator('.sea-start[data-home-feature="final"]').click();return;}
 await page.locator(['team','story'].includes(id)?'[data-view="profile"]':'[data-view="tasks"]').first().click();
 await page.locator('[data-home-feature="'+id+'"]').click();
}
async function checkMapLayout(){
 await page.evaluate(()=>document.fonts.ready);
 for(const [width,height] of [[320,568],[360,640],[390,844],[768,1024],[820,640],[925,690],[1024,768],[1061,720],[1221,760],[1280,720],[1536,698],[1920,870]]){
  await page.setViewportSize({width,height});
  const issues=await page.evaluate(()=>{
   const boxes=[],issues=[];
   for(const el of document.querySelectorAll('.sea-header button,.sea-label,.sea-bottom button,.sea-intro')){
    const r=el.getBoundingClientRect();
    if(!r.width)continue;
    const name=el.textContent.trim()||el.getAttribute('aria-label');
    if(r.left< -1||r.top< -1||r.right>innerWidth+1||r.bottom>innerHeight+1||el.scrollWidth>el.clientWidth+1)issues.push(name+' taşma');
    for(const b of boxes)if(r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top)issues.push(name+' / '+b.name);
    boxes.push({...r.toJSON(),name});
   }
   return issues;
  });
  assert.deepEqual(issues,[],JSON.stringify({width,height,issues}));
 }
}
try{
 await page.goto('https://academy.test');await page.locator('.guest-home').waitFor();assert.equal(await page.locator('.sea-isle').count(),6);assert.equal(await page.locator('#identity-form').count(),0);assert.equal(await page.locator('dialog').evaluate(e=>e.open),false);
 await checkMapLayout();
 for(const [width,height] of [[1536,698],[1920,870],[1280,720]]){await page.setViewportSize({width,height});const fit=await page.evaluate(()=>({scroll:document.documentElement.scrollHeight,client:innerHeight,width:document.documentElement.scrollWidth,viewWidth:innerWidth}));assert.ok(fit.scroll<=fit.client+1,JSON.stringify({guest:true,...fit}));assert.ok(fit.width<=fit.viewWidth);const cards=await page.locator('.sea-label').evaluateAll(els=>els.map(el=>({scroll:el.scrollHeight,client:el.clientHeight})));for(const card of cards)assert.ok(card.scroll<=card.client+1,JSON.stringify(card));}
 await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await shot('phone-welcome');await page.setViewportSize({width:1536,height:698});await shot('welcome');await page.locator('[data-tour="0"]').last().click();await page.locator('#tour-title').waitFor();assert.match(await page.locator('#tour-title').innerText(),/hikâyeye/);await page.locator('#tour-next').click();await page.locator('#tour-back').click();assert.match(await page.locator('#tour-title').innerText(),/hikâyeye/);await page.locator('#tour-next').click();await page.locator('#tour-next').click();await shot('intro-sections');await page.setViewportSize({width:390,height:844});const tourFit=await page.locator('#tour-next').boundingBox();assert.ok(tourFit.y+tourFit.height<=844);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await shot('phone-intro');await page.setViewportSize({width:1536,height:698});await page.locator('#tour-next').click();await page.locator('#username').fill('UI_Kasif');await page.locator('#register-password').fill(testPassword);await page.locator('#register-confirm').fill(testPassword);await shot('register');await page.locator('input[name="avatar"][value="fox"]').check();await page.locator('#identity-form button[type="submit"]').click();await waitReady();
 await page.locator('.member-home').waitFor();assert.equal(await page.locator('.sea-isle').count(),6);assert.equal(await page.locator('dialog').evaluate(e=>e.open),false);
 await checkMapLayout();
 for(const [width,height] of [[1536,698],[1920,870],[1280,720]]){await page.setViewportSize({width,height});const fit=await page.evaluate(()=>({scroll:document.documentElement.scrollHeight,client:innerHeight,side:document.querySelector('.sea-header').scrollHeight,sideClient:document.querySelector('.sea-header').clientHeight}));assert.ok(fit.scroll<=fit.client+1,JSON.stringify({member:true,width,height,...fit}));assert.ok(fit.side<=fit.sideClient+1,JSON.stringify(fit));const cards=await page.locator('.sea-label').evaluateAll(els=>els.map(el=>({scroll:el.scrollHeight,client:el.clientHeight})));for(const card of cards)assert.ok(card.scroll<=card.client+1,JSON.stringify(card));}await page.setViewportSize({width:1536,height:698});await shot('home');await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await shot('phone-home');await page.setViewportSize({width:1536,height:698});
 await page.locator('[data-home-continue]').click();await page.locator('.region-dialog').waitFor();assert.equal(await page.locator('.quiz-dialog').count(),0);await page.locator('#close-modal').click();
 await page.locator('.member-home [data-view="badges"]').click();await shot('badges');assert.equal(await page.locator('.badge-card').count(),30);await page.locator('[data-view="home"]').first().click();
 for(const id of ['story','transfer','team','progress','permissions','news','dialogue']){await tab(id);await page.locator('#close-adventure').click();}await page.reload();await waitReady();assert.equal(await page.locator('.member-home').count(),1);
 await page.locator('#open-adventure').click();await page.locator('.sea-world').waitFor();assert.equal(await page.locator('.sea-world .sea-isle').count(),6);assert.equal(await page.locator('.sea-world .sea-isle:disabled').count(),5);await page.locator('[data-view="home"]').first().click();await openFeature('progress');await page.getByText('Haftalık çalışma hedefim',{exact:true}).click();await page.locator('#weekly-goal').selectOption('5');await page.locator('#weekly-goal option[value="5"]:checked').waitFor({state:'attached'});await page.locator('#calm-experience').click();await page.locator('#calm-experience[aria-pressed="true"]').waitFor();assert.equal(await page.locator('html').getAttribute('data-calm'),'true');await page.locator('#calm-experience').click();await page.locator('#calm-experience[aria-pressed="false"]').waitFor();await shot('journey-overview');await page.locator('#close-adventure').click();await shot('tasks');await page.locator('[data-view="league"]').click();await page.locator('.league-summary').waitFor();await shot('league');await page.locator('#open-adventure').click();
 console.log('Home UI passed: welcome, three-step intro, six destinations, safe continuation, reload and desktop fit');
 await page.locator('[data-view="profile"]').first().click();await page.locator('.profile-screen').waitFor();
 for(const [width,height] of [[1536,698],[1920,870],[1280,720]]){await page.setViewportSize({width,height});const layout=await page.evaluate(()=>({page:document.documentElement.scrollHeight,view:innerHeight,card:document.querySelector('.profile-card').scrollHeight,cardClient:document.querySelector('.profile-card').clientHeight,side:document.querySelector('.sea-header').scrollHeight,sideClient:document.querySelector('.sea-header').clientHeight}));assert.ok(layout.page<=height+1,JSON.stringify({width,height,...layout}));assert.ok(layout.card<=layout.cardClient+1,JSON.stringify(layout));console.log('Profile fit',width,height,JSON.stringify(layout));}
 await page.setViewportSize({width:1536,height:698});await shot('profile');await page.locator('[data-account]').click();await shot('account-summary');
 assert.doesNotMatch(await page.locator('.account-dialog').innerText(),/çıkış|undefined/i);await page.locator('#account-close').click();assert.match(await page.locator('.rank-progress').innerText(),/150 XP kaldı/);
 for(const [id,task,picks] of [['permissions','sketch',[1,0,0]],['news','ice',[0,2]],['dialogue','voice',[1]]]){
  await tab(id);assert.equal(await page.locator('.workshop-card').count(),4);
  await page.setViewportSize({width:360,height:740});await shot(id);
  assert.ok(await page.locator('#adventure-content').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await page.locator('[data-transfer="'+id+'-'+task+'"]').click();
  await shot(id+'-quiz');
  for(const [i,v] of picks.entries()){
   if(id==='permissions')await page.locator('[data-match="'+i+'"]').selectOption(String(v));
   else await page.locator('[data-option="'+v+'"]').click();
  }
  await page.locator('#answer-action').click();await page.locator('.answer-success').waitFor();
  await page.locator('#continue-answer').click();
  await page.locator('[data-section="'+id+'"] .quest-intro').filter({hasText:'1/4'}).waitFor();
  await page.locator('#close-adventure').click();
  await page.setViewportSize({width:1536,height:698});
 }

 await page.locator('[data-view="map"]').first().click();assert.equal(await page.locator('button.sea-isle[data-world="account"]').isDisabled(),true);assert.equal(await page.locator('button.sea-isle[data-world="message"]').isEnabled(),true);
 for(const [mission,index] of [['account',3],['account',4],['privacy',4],['kindness',2],['message',0],['privacy',0],['kindness',3],['truth',1],['gaming',2],['kindness',0],['account',1]]){
  const order=Object.keys(answers),position=order.indexOf(mission),fixture=fresh();fixture.done=order.slice(0,position);fixture.cleared=[...fixture.done];fixture.adventure={introduced:true};
  for(const id of fixture.done)for(let i=0;i<5;i++)fixture.claimed.push(id+':'+i);
  for(let i=0;i<5;i++)if(i!==index)fixture.claimed.push(mission+':'+i);fixture.total=fixture.claimed.length*30;
  await db.prepare('UPDATE players SET document=?,xp=?,completed=? WHERE username=?').bind(JSON.stringify(fixture),fixture.total,fixture.done.length,'UI_Kasif').run();await page.reload();await waitReady();await page.locator('[data-view="map"]').first().click();await page.locator('button.sea-isle[data-world="'+mission+'"]').click();await page.locator('#start-region').click();await page.locator('.quiz-dialog').waitFor();
  const response=answers[mission][index];
  const {worlds:coreWorlds}=await import('../public/worlds.mjs'),coreQ=coreWorlds.find(w=>w.id===mission).questions[index];
  if(coreQ.type==='hotspot'){await page.locator('.hotspot-legend [data-option="'+response+'"]').click();await shot('core-'+mission+'-'+index);}
  else if(coreQ.type==='classify'){for(const [row,group]of response.entries())await page.locator('[data-classify="'+row+':'+group+'"]').click();await shot('core-'+mission+'-'+index);}
  else if(coreQ.type==='comic'){await page.locator('[data-option="'+response+'"]').click();await shot('core-'+mission+'-'+index);}
  else if(mission==='account'&&index===3){for(const option of response)await page.locator('[data-option="'+option+'"]').click();await shot('multi');}
  else if(mission==='account'){
   for(let target=0;target<response.length;target++){const labels=await page.locator('.order-label').allTextContents();const {worlds}=await import('../public/worlds.mjs');const wanted=worlds.find(w=>w.id===mission).questions[index].options[response[target]];let from=labels.indexOf(wanted);while(from>target){await page.locator('[data-move="'+from+':-1"]').click();from--;}}
   await shot('order');
  }else if(mission==='privacy'){for(let i=0;i<response.length;i++)await page.locator('[data-match="'+i+'"]').selectOption(String(response[i]));await shot('match');}
  else{await page.locator('[data-option="'+response+'"]').click();await shot('binary');}
  const activityFit=await page.locator('dialog').evaluate(el=>({client:el.clientHeight,scroll:el.scrollHeight}));assert.ok(activityFit.scroll<=activityFit.client+1,JSON.stringify({mission,index,...activityFit}));assert.equal(await page.locator('#answer-action').isEnabled(),true);await page.locator('#answer-action').click();if(await page.locator('#decision-reason').count()){await page.locator('[name=confidence][value=sure]').check();await page.locator('#decision-reason').fill('Durumdaki kanıtları karşılaştırıp güvenli seçeneği seçtim.');await page.locator('#answer-action').click();}await page.locator('.answer-success').waitFor();await page.locator('#continue-answer').click();await page.locator('.reward-dialog').waitFor();await page.locator('#close-modal').click();
 }
 console.log('Sequential map locks and all four new activity widgets passed');

 await tab('story');assert.equal(await page.locator('[data-path]').count(),0);await shot('story');await tab('quests');assert.equal(await page.locator('.quest-card button:disabled').count(),4);
 assert.equal(await page.locator('.sea-tasks [data-home-feature="final"]').count(),0);await tab('collection');assert.equal(await page.locator('dialog[open]').count(),0);
 await page.locator('[data-buy="shield"]').click();assert.ok(await page.locator('#shop-confirm').isDisabled());
 const d=fresh();d.total=1200;for(const [id,list] of Object.entries(answers)){d.done.push(id);for(let i=0;i<list.length;i++)d.claimed.push(id+':'+i);}d.adventure={path:'social',introduced:true};
 await db.prepare('UPDATE players SET document=?,xp=?,completed=6 WHERE username=?').bind(JSON.stringify(d),1200,'UI_Kasif').run();
 await page.reload();await waitReady();await page.locator('.sea-start[data-home-feature="final"]').click();
 await page.locator('#start-final').waitFor();
 assert.equal(await page.locator('.journey-menu,.adventure-tabs,.collection-secondary').count(),0);
 await shot('map-final');await page.locator('#close-adventure').click();
 await tab('quests');await shot('quests');
 await page.setViewportSize({width:320,height:720});await shot('quests-small');
 assert.ok(await page.locator('#adventure-content').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 await page.setViewportSize({width:1536,height:698});
 await page.locator('[data-transfer="quest-truth-1"]').click();
 for(const [i,picks] of [[0],[0],[1],[1,2]].entries()){
  await page.locator('.quiz-meta').filter({hasText:'AŞAMA '+[1,2,2,3][i]+' / 3'}).waitFor();
  if(i===1){
   await page.reload();await waitReady();await tab('quests');
   await page.locator('[data-transfer="quest-truth-2"]').click();
  }
  for(const index of picks)await page.locator('[data-option="'+index+'"]').click();
  await page.locator('#answer-action').click();
  await page.locator(i===1?'.right-decision':'.answer-success').waitFor();
  await page.locator('#continue-answer').click();
 }
 await page.locator('#back-quests').waitFor();
 assert.match(await page.locator('.quest-result').innerText(),/Veri Dedektifi/);
 await shot('quest-won');await page.locator('#back-quests').click();await page.locator('#close-adventure').click();
 await page.locator('[data-view="badges"]').first().click();assert.equal(await page.locator('.badge-card.is-earned').filter({hasText:'Veri Dedektifi'}).count(),1);
 await tab('collection');await shot('shop');assert.equal(await page.locator('.shop-grid article').count(),24);
 assert.equal(await page.locator('dialog[open]').count(),0);
 await page.locator('[data-filter="frame"]').click();await shot('frames');
 await page.setViewportSize({width:320,height:568});
 await page.locator('[data-filter="ready"]').click();
 assert.equal(await page.locator('.shop-grid article').count(),24);
 assert.ok(await page.locator('.market').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 await shot('mobile-shop');await page.setViewportSize({width:1536,height:698});await page.locator('[data-buy="compass"]').click();await page.locator('#shop-back').click();await page.locator('[data-buy="compass"]').click();await page.locator('#shop-confirm').click();await page.locator('[data-equip="compass"]').click();await page.locator('.equipped-charm').filter({hasText:'🧭'}).waitFor();await shot('collection');
 for(const [category,id] of [['ink','berry'],['frame','surf'],['title','pilot']]){
  await page.locator('[data-filter="'+category+'"]').click();
  await page.locator('[data-buy="'+id+'"]').click();
  await page.locator('#shop-confirm').click();
  await page.locator('[data-equip="'+id+'"]').click();
  await page.locator('[data-equip="'+id+'"]').filter({hasText:'Çıkar'}).waitFor();
 }
 await shot('outfit');
 assert.match(await page.locator('.market-heading').innerText(),/435 XP/);
 await page.reload();await waitReady();await page.locator('[data-view="league"]').click();
 await page.locator('.league-person .styled-face[style]').waitFor();
 assert.match(await page.locator('.league-person').first().innerText(),/Rota Kaptanı/);
 await shot('styled-league');
 await tab('team');await page.locator('#create-crew').click();await page.locator('[data-team-mode="members"]').click();await page.locator('.crew-code').waitFor();const code=(await page.locator('.crew-code').innerText()).trim();const companion=fresh();companion.claimed=['message:0'];companion.total=30;
 await db.prepare('INSERT INTO players (id,username,username_key,avatar,xp,completed,document,version,created_at) VALUES (?,?,?,?,30,0,?,0,?)').bind('test-friend','UI_Dost','UI_Dost'.toLocaleLowerCase('tr-TR'),'cat',JSON.stringify(companion),Date.now()).run();await crewAction(db,'test-friend',{type:'join',code},'2026-11-25');
 await tab('story');await tab('team');await page.locator('[data-thanks="UI_Dost"]').waitFor();await page.locator('#gift-form select[name="item"]').selectOption('compass');await page.locator('#gift-form select[name="to"]').selectOption('UI_Dost');await page.locator('#gift-form button').click();await page.locator('#confirm-social').click();await page.locator('#gift-form').waitFor();
 const friend=await db.prepare('SELECT document FROM players WHERE id=?').bind('test-friend').first();assert.deepEqual(JSON.parse(friend.document).adventure.inventory,['compass']);await shot('team');

 await tab('progress');const learningFit=await page.locator('#adventure-content').evaluate(el=>({scroll:el.scrollHeight,client:el.clientHeight}));assert.ok(learningFit.scroll<=learningFit.client+1,JSON.stringify(learningFit));await shot('learning-dashboard');
 await page.locator('[data-review="message"]').first().click();await page.locator('.quiz-dialog').waitFor();assert.match(await page.locator('.quiz-meta').innerText(),/HATIRLAMA/);await page.locator('.question-hint summary').click();await page.locator('[data-option="1"]').click();await page.locator('#answer-action').click();if(await page.locator('#decision-reason').count()){await page.locator('[name=confidence][value=sure]').check();await page.locator('#decision-reason').fill('Durumdaki kanıtları karşılaştırıp güvenli seçeneği seçtim.');await page.locator('#answer-action').click();}await page.locator('.answer-success').waitFor();await page.locator('#continue-answer').click();await page.locator('.learning-coach [data-review]').waitFor();
 const hintRow=await db.prepare('SELECT document FROM players WHERE username=?').bind('UI_Kasif').first();assert.equal(JSON.parse(hintRow.document).learning.skills.message.recent.at(-1).hintUsed,true);
 await tab('transfer');await page.locator('[data-transfer="settings-lab"]').click();for(let i=0;i<3;i++)await page.locator('[data-match="'+i+'"]').selectOption('1');await shot('settings-simulation');await page.locator('#answer-action').click();if(await page.locator('#decision-reason').count()){await page.locator('[name=confidence][value=sure]').check();await page.locator('#decision-reason').fill('Durumdaki kanıtları karşılaştırıp güvenli seçeneği seçtim.');await page.locator('#answer-action').click();}await page.locator('.answer-success').waitFor();await page.locator('#continue-answer').click();await page.locator('[data-transfer="evidence-lab"]').click();for(const i of [1,2])await page.locator('[data-option="'+i+'"]').click();await shot('evidence-simulation');await page.locator('#answer-action').click();if(await page.locator('#decision-reason').count()){await page.locator('[name=confidence][value=sure]').check();await page.locator('#decision-reason').fill('Durumdaki kanıtları karşılaştırıp güvenli seçeneği seçtim.');await page.locator('#answer-action').click();}await page.locator('.answer-success').waitFor();await page.locator('#continue-answer').click();await page.locator('[data-transfer="evidence-lab"]').waitFor();

 const {visualTasks}=await import('../public/visual-data.mjs');
 const labFit=await page.locator('#adventure-content').evaluate(e=>({scroll:e.scrollHeight,client:e.clientHeight}));assert.ok(labFit.scroll<=labFit.client+1,JSON.stringify(labFit));await shot('visual-labs');
 for(const task of visualTasks){
  if(await page.locator('[data-transfer="'+task.id+'"]').count()===0)await page.locator('#labs-next').click();
  await page.locator('[data-transfer="'+task.id+'"]').click();await page.locator('.quiz-dialog').waitFor();assert.equal(await page.locator('#answer-action').isDisabled(),true);
  if(task.type==='hotspot'){const values=Array.isArray(task.correct)?task.correct:[task.correct];for(const value of values){await page.locator('.hotspot-legend [data-option="'+value+'"]').focus();await page.keyboard.press('Enter');}assert.equal(await page.locator('.hotspot-legend .selected').count(),values.length);if(task.id==='visual-privacy'){await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await shot('phone-photo-detective');await page.setViewportSize({width:1536,height:698});}}
  else if(task.type==='classify'){for(const [row,group] of task.correct.entries()){if(row===0){await page.locator('[data-classify="0:1"]').focus();await page.keyboard.press('ArrowLeft');}else await page.locator('[data-classify="'+row+':'+group+'"]').click();}assert.equal(await page.locator('[role="radio"][aria-checked="true"]').count(),task.items.length);}
  else{assert.equal(await page.locator('.comic-strip li').count(),3);await page.locator('[data-option="'+task.correct+'"]').click();}
  if(task.type==='hotspot'){for(const size of [{width:390,height:844},{width:320,height:740},{width:1536,height:698}]){await page.setViewportSize(size);assert.equal(await page.locator('.hotspot-scene button').count(),0);assert.equal(await page.locator('.hotspot-legend button').count(),task.options.length);}}const visualFit=await page.locator('dialog').evaluate(e=>({scroll:e.scrollHeight,client:e.clientHeight}));assert.ok(visualFit.scroll<=visualFit.client+1,task.id+JSON.stringify(visualFit));await shot(task.id);await page.locator('#answer-action').click();if(await page.locator('#decision-reason').count()){await page.locator('[name=confidence][value=sure]').check();await page.locator('#decision-reason').fill('Durumdaki kanıtları karşılaştırıp güvenli seçeneği seçtim.');await page.locator('#answer-action').click();}await page.locator('.answer-success').waitFor();await page.locator('#continue-answer').click();await page.locator('.visual-lab-grid').waitFor();
 }
 console.log('Six visual missions passed: image hotspots, classification, comic, keyboard, phone layout, server grading');
 await tab('team');await page.locator('[data-team-mode="project"]').click();const ownerRow=await db.prepare('SELECT id FROM players WHERE username=?').bind('UI_Kasif').first();const ownProject=await (await import('../lib/crew.mjs')).crewView(db,ownerRow.id);assert.equal(ownProject.project.mine.question.type,'multi');for(const i of ownProject.project.mine.question.correct)await page.locator('#project-question [data-option="'+i+'"]').click();await page.locator('#contribute-project').click();await page.locator('#refresh-crew').waitFor();const friendProject=await (await import('../lib/crew.mjs')).crewView(db,'test-friend');await crewAction(db,'test-friend',{type:'project-contribute',option:friendProject.project.mine.question.correct},'2026-11-25');await page.locator('#refresh-crew').click();await page.locator('#approve-project').click();await page.locator('#approve-project:disabled').waitFor();await crewAction(db,'test-friend',{type:'project-approve'},'2026-11-25');await page.locator('#refresh-crew').click();await page.getByText('Ortak planınız hazır!').waitFor();await shot('shared-project');
 console.log('Learning UI passed: recall, settings simulation, evidence selection, shared plan and dashboard fit');
 await tab('final');await page.locator('#start-final').click();await page.locator('.quiz-dialog').waitFor();
 for(let step=0;step<6;step++){await page.locator('[data-option="'+finalQuestions[step].correct+'"]').click();await page.locator('#answer-action').click();if(await page.locator('#decision-reason').count()){await page.locator('[name=confidence][value=sure]').check();await page.locator('#decision-reason').fill('Durumdaki kanıtları karşılaştırıp güvenli seçeneği seçtim.');await page.locator('#answer-action').click();}await page.locator('#continue-answer').waitFor();await page.locator('#continue-answer').click();if(step<5)await page.locator('.quiz-dialog').waitFor();}
 await page.locator('.final-score').waitFor();assert.match(await page.locator('.final-score').innerText(),/6 \/ 6/);assert.match(await page.locator('.final-intro h2').innerText(),/Kalkan/);await shot('final');
 await page.locator('#close-adventure').click();await page.locator('[data-view="map"]').first().click();assert.match(await page.locator('.sea-start').innerText(),/Finali tekrar oyna/);await page.locator('[data-world="message"]').first().click();await page.locator('#practice-region').click();await page.locator('.quiz-dialog').waitFor();assert.match(await page.locator('.quiz-meta').innerText(),/ISINMA/);await page.setViewportSize({width:390,height:844});await shot('phone-quiz');const width=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));assert.ok(width.scroll<=width.width);await page.locator('#close-modal').click();
 await page.locator('button.sea-isle[data-world="message"]').click();await page.locator('#start-region').click();await page.locator('[data-option="0"]').click();await page.locator('#answer-action').click();if(await page.locator('#decision-reason').count()){await page.locator('[name=confidence][value=sure]').check();await page.locator('#decision-reason').fill('Durumdaki kanıtları karşılaştırıp güvenli seçeneği seçtim.');await page.locator('#answer-action').click();}await page.locator('.answer-learning').waitFor();assert.match(await page.locator('#auto-label').innerText(),/Okuma molası/);await page.locator('#close-modal').click();
 await page.locator('[data-view="profile"]').first().click();await page.locator('#reset-progress').click();await page.locator('#cancel-reset').click();assert.equal(await page.locator('dialog').evaluate(el=>el.open),false);

 await page.setViewportSize({width:1536,height:698});const savedBefore=await db.prepare('SELECT xp,document FROM players WHERE username=?').bind('UI_Kasif').first();await page.locator('[data-view="profile"]').click();await page.locator('[data-logout]').click();await page.locator('.guest-home').waitFor();await page.locator('[data-login]').click();await page.locator('#login-username').fill('UI_Kasif');await page.locator('#login-password').fill(randomBytes(16).toString('hex'));await page.locator('#account-form [type="submit"]').click();await page.locator('.account-error').filter({hasText:'doğru değil'}).waitFor();await page.locator('#login-password').fill(testPassword);await shot('login');await page.locator('#account-form [type="submit"]').click();await page.locator('.member-home').waitFor();const savedAfter=await db.prepare('SELECT xp,document FROM players WHERE username=?').bind('UI_Kasif').first();assert.deepEqual(savedAfter,savedBefore);await page.locator('#open-adventure').click();await page.locator('.sea-world').waitFor();await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await shot('phone-journey');await page.locator('[data-view="profile"]').click();await page.locator('[data-logout]').click();await page.locator('.guest-home').waitFor();await page.locator('[data-login]').click();await page.locator('#login-username').fill('UI_Kasif');await page.locator('#login-password').fill(testPassword);await page.locator('#show-password').click();assert.equal(await page.locator('#login-password').getAttribute('type'),'text');await shot('phone-login');await page.locator('#account-close').click();console.log('Account UI passed: registration, real logout, incorrect/correct login, preserved progress, mobile overview and password visibility');

 const legacyToken=randomBytes(32).toString('base64url'),legacyDoc=fresh();legacyDoc.total=60;legacyDoc.claimed=['message:0','message:1'];await db.prepare('INSERT INTO players (id,username,username_key,avatar,xp,completed,document,version,created_at) VALUES (?,?,?,?,60,0,?,0,?)').bind(legacyToken,'Legacy_UI','legacy_uı','cat',JSON.stringify(legacyDoc),Date.now()).run();await context.addCookies([{name:'academy',value:legacyToken,domain:'academy.test',path:'/',httpOnly:true,sameSite:'Lax'}]);await page.reload();await page.locator('.member-home').waitFor();await page.locator('[data-view="profile"]').click();await page.locator('[data-logout]').click();await page.locator('#password-confirm').waitFor();assert.equal(await page.locator('#login-username').inputValue(),'Legacy_UI');assert.equal(await page.locator('#login-username').getAttribute('readonly'),'');await page.locator('#login-password').fill(legacyPassword);await page.locator('#password-confirm').fill(legacyPassword);await page.locator('#account-form [type="submit"]').click();await page.locator('.guest-home').waitFor();const preservedLegacy=await db.prepare('SELECT document FROM players WHERE id=?').bind(legacyToken).first();assert.equal(preservedLegacy.document,JSON.stringify(legacyDoc));await page.locator('[data-login]').click();await page.locator('#login-username').fill('Legacy_UI');await page.locator('#login-password').fill(legacyPassword);await page.locator('#account-form [type="submit"]').click();await page.locator('.member-home').waitFor();console.log('Legacy UI passed: password attachment, preserved progress, logout and re-login');
 assert.deepEqual(errors,[]);console.log('UI flows passed: profile fit, quests, locks, purchase/equip, team gift, six final questions, practice, reset cancel, phone width');
}catch(error){await shot('failure');console.error(await page.locator('body').innerText());console.error(await page.locator('.home-heading,.home-hero,.home-destinations,.home-feature,.guest-header,.guest-footer,.sidebar,.guide-card,.lesson-note').evaluateAll(els=>els.map(e=>({class:e.className,height:e.getBoundingClientRect().height,scroll:e.scrollHeight,client:e.clientHeight}))));throw error;}finally{await browser.close();server.emit('close');await db.close();}
