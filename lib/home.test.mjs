import test from 'node:test';
import assert from 'node:assert/strict';
import {homeFeatures,nextDiscovery,tourPage} from '../public/home.mjs';
import {worlds,course} from '../public/worlds.mjs';
import {seaMap,tasksPage} from '../public/sea.mjs';
const render=seaMap;
function player(){return {username:'<script>test</script>',avatar:'fox',rewards:{claimed:[]},runs:{},state:{unlocked:['message'],cleared:[],review:[]},learning:{transfers:[],due:[]},adventure:{}};}
test('map offers the six destinations via tasks before requesting identity or starting questions',()=>{const html=render(null);assert.equal(homeFeatures.length,6);for(const f of homeFeatures)assert.ok(tasksPage().includes('data-home-feature="'+f.id+'"'));assert.ok(html.includes('data-tour="0"'));assert.ok(html.includes('data-join'));assert.equal(html.includes('identity-form'),false);assert.equal(html.includes('answer-action'),false);});
test('home continues to the first available unfinished island without bypassing locks and escapes names',()=>{let p=player();assert.equal(nextDiscovery(p,worlds).id,'message');let html=render(p);assert.equal((html.match(/data-world=/g)||[]).length,6);assert.equal(html.includes('<script>test'),false);assert.ok(html.includes('data-home-continue'));p.state.cleared=['message'];p.state.unlocked=['message','account'];assert.equal(nextDiscovery(p,worlds).id,'account');p.state.cleared=worlds.map(w=>w.id);p.state.unlocked=[...p.state.cleared];assert.equal(nextDiscovery(p,worlds),null);p.state.review=['message:0'];assert.equal(nextDiscovery(p,worlds).id,'message');});
test('intro has three navigable steps with registration only at the end and a different return for members',()=>{for(let step=0;step<3;step++){const html=tourPage(step,{worlds,portrait:()=>'',islandArt:()=>'',icon:()=>'',member:false});assert.ok(html.includes('tour-back'));assert.ok(html.includes('tour-next'));assert.ok(html.includes((step+1)+' / 3'));assert.equal(html.includes('answer-action'),false);if(step===2)assert.ok(html.includes('Kaşifimi oluştur'));}assert.ok(tourPage(2,{worlds,portrait:()=>'',islandArt:()=>'',icon:()=>'',member:true}).includes('Ana sayfaya dön'));});

test('tasks feature daily decisions without the adventure row',()=>{
 const html=tasksPage(player());
 assert.doesNotMatch(html,/Macera|Ada hikâyesi|Takım görevleri|Final görevi/);
 for(const id of ['permissions','news','dialogue'])assert.ok(html.includes('data-home-feature="'+id+'"'));
});
