import {worlds} from './worlds.mjs';
let serial=0;
const marks={
 message:'<path d="M30 38h60v42H52L36 91V80h-6Z" fill="#fff4cf" stroke="#754a36" stroke-width="3"/><path d="m31 40 29 23 29-23" stroke="#e09b57" stroke-width="3" fill="none"/><circle cx="85" cy="75" r="16" fill="#f6c86c" stroke="#754a36" stroke-width="2.5"/><path d="m85 65 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="#fff6d4"/>',
 account:'<path d="M26 81V42h18v12h32V42h18v39Z" fill="#c2b5f6" stroke="#514773" stroke-width="3"/><path d="M24 42V29h9v7h6v-7h9v13m24 0V29h9v7h6v-7h9v13" fill="#eee6ff" stroke="#514773" stroke-width="2"/><rect x="45" y="63" width="30" height="29" rx="7" fill="#ffe6a3" stroke="#514773" stroke-width="2.5"/><path d="M51 63V51a9 9 0 0 1 18 0v12" stroke="#514773" stroke-width="3" fill="none"/><circle cx="60" cy="75" r="3" fill="#514773"/><path d="M60 78v5" stroke="#514773" stroke-width="2.5"/>',
 privacy:'<path d="M23 64q37-43 74 0-37 43-74 0Z" fill="#fff2f4" stroke="#88546c" stroke-width="3"/><circle cx="60" cy="64" r="18" fill="#e5a6c7" stroke="#88546c" stroke-width="2"/><circle cx="60" cy="64" r="9" fill="#88546c"/><circle cx="65" cy="59" r="4" fill="#fff7e1"/><path d="m42 39-5-8m23 1V21m18 18 5-8" stroke="#88546c" stroke-width="3" stroke-linecap="round"/><path d="m92 85 4 8 9 1-7 7 2 9-8-4-8 4 2-9-7-7 9-1Z" fill="#f7d879"/>',
 kindness:'<path d="m60 91-28-26C9 40 44 18 60 41c16-23 51-1 28 24Z" fill="#eea29c" stroke="#8f6845" stroke-width="3"/><path d="M29 78 14 70l6 20 25 5m46-17 15-8-6 20-25 5" fill="#fff0be" stroke="#8f6845" stroke-width="2"/><path d="m43 60 12 11 24-26" stroke="#fff7df" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
 truth:'<path d="m39 34 14-13 39 36-14 15Z" fill="#fff1c9" stroke="#3c668c" stroke-width="3"/><path d="m81 33 12 11-14 15-12-11Z" fill="#88b7df"/><path d="m58 61-17 35m32-24 12 24" stroke="#3c668c" stroke-width="5" stroke-linecap="round"/><circle cx="48" cy="64" r="17" fill="#cee7fa" stroke="#3c668c" stroke-width="3"/><circle cx="48" cy="64" r="9" fill="#7ab1d8"/><path d="m35 77-13 13" stroke="#3c668c" stroke-width="7" stroke-linecap="round"/><path d="m94 18 3 7 8 1-6 5 1 8-6-4-6 4 1-8-6-5 8-1Z" fill="#ffe398"/>',
 gaming:'<path d="M34 43h52c12 0 23 43 12 45-8 2-13-15-22-15H44c-9 0-14 17-22 15-11-2 0-45 12-45Z" fill="#d9f3e8" stroke="#306e67" stroke-width="3"/><path d="M41 52v18m-9-9h18" stroke="#306e67" stroke-width="4" stroke-linecap="round"/><circle cx="77" cy="56" r="4" fill="#eda7a6"/><circle cx="87" cy="65" r="4" fill="#eac66f"/><path d="m61 26 4 8 9 1-7 7 2 9-8-4-8 4 2-9-7-7 9-1Z" fill="#ffe39b" stroke="#a98445" stroke-width="2"/>',
 spark:'<path d="m64 22-30 44h23l-4 32 34-49H64Z" fill="#ffe9a6" stroke="#9d6e2f" stroke-width="3"/><path d="m25 32 3 7 8 2-7 5 1 8-6-5-7 4 2-8-5-6 8-1Zm63 46 3 7 8 1-6 6 1 8-7-4-7 4 2-8-6-6 8-1Z" fill="#fff5d2"/>',
 master:'<path d="m28 43 17 12 15-27 15 27 17-12-8 40H36Z" fill="#ffe399" stroke="#8f713b" stroke-width="3"/><path d="M36 82h48v10H36Z" fill="#dba64c" stroke="#8f713b" stroke-width="2"/><circle cx="60" cy="69" r="7" fill="#77cbb6"/><circle cx="28" cy="41" r="5" fill="#fff6d6"/><circle cx="60" cy="26" r="5" fill="#fff6d6"/><circle cx="92" cy="41" r="5" fill="#fff6d6"/>'
};
const activityStamps={
 'quest-message':['#79c7ff','M68 64l17 18M71 53a17 17 0 1 1-34 0 17 17 0 1 1 34 0M47 53l5 5 9-11'],
 'quest-account':['#8ea6ff','M36 38h48v36H36zM50 85h20M60 74v11M61 52a5 5 0 1 1-2 0M60 59v6'],
 'quest-privacy':['#efa4cb','M50 43a10 10 0 0 1 20 0v16a10 10 0 0 1-20 0zM41 58a19 19 0 0 0 38 0M60 77v10M50 87h20'],
 'quest-kindness':['#fcaa7a','M35 40h50v33H65L52 85V73H35zM49 55l8 8 14-15'],
 'quest-truth':['#8cd1ff','M36 36v47h50M47 71V60M61 71V46M75 71V34'],
 'quest-gaming':['#ceb2ff','M36 59a24 24 0 1 0 48 0 24 24 0 1 0-48 0M60 42v18l13 7M53 29h14'],
 luna:['#a9baff','M69 34a26 26 0 1 0 17 39A28 28 0 0 1 69 34ZM75 41v16M67 49h16'],
 club:['#fab4b8','M34 46h14l4-8h16l4 8h14v34H34ZM49 62a11 11 0 1 0 22 0 11 11 0 1 0-22 0'],
 offer:['#ffcc79','M39 36h42v50l-10-6-11 6-11-6-10 6ZM49 49h22M49 62h13'],
 cases:['#96bffa','M33 44h20l6 7h28v31H33ZM45 44v-9h31v9M51 65l6 6 13-13'],
 labs:['#a8dbea','M51 33h18M54 33v18L36 82h48L66 51V33M47 65h26'],
 quests:['#f6c25e','M60 29l9 20 21 3-16 15 4 21-18-10-18 10 4-21-16-15 21-3Z'],
 first:['#f0ad62','M43 75 77 41m-24 0h24v24'],
 recall:['#8ab6dc','M38 56a23 23 0 1 1 3 21m-3-37v17h17'],
 partners:['#e9a8a1','M37 60l12-12q8-6 15 1l14 14m-40 1 16 15 10-7m-4-15 13 12 10-10'],
 shield:['#8bc8ac','M60 35l23 9v17q0 16-23 29-23-13-23-29V44Zm-10 27 8 8 14-18']
};
export function drawBadge(id,locked=false){
 const task=id.startsWith('task-'),base=task?id.slice(5):id,stamp=activityStamps[id];
 const mark=stamp?`<path d="${stamp[1]}" stroke="#395462" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`:marks[base]||marks.master;
 const w=worlds.find(w=>w.id===base),color=stamp?.[0]||w?.color||(id==='master'?'#6fbdaa':'#e0b85b'),light=w?.light||'#fff0c9',uid='badge-'+(++serial);
 const outer={message:'M60 8 73 14 87 14 93 27 106 34 105 49 112 62 105 75 104 90 91 96 84 109 70 108 60 116 48 108 34 108 28 95 15 89 16 74 8 62 16 49 15 34 28 27 34 14 48 14Z',account:'M60 7 107 26v40c0 27-22 48-47 62C35 114 13 93 13 66V26Z',privacy:'M60 6 107 33v59l-47 34L13 92V33Z',kindness:'M60 8C15-8-6 48 60 123 126 48 105-8 60 8Z',truth:'M60 4 75 25 99 17 96 43 117 59 96 75 99 101 75 93 60 119 45 93 21 101 24 75 3 59 24 43 21 17 45 25Z',gaming:'M33 10h54l26 49-26 59H33L7 59Z',spark:'M60 4 77 38 115 43 87 70 94 112 60 92 26 112 33 70 5 43 43 38Z',master:'M60 7a53 53 0 1 1 0 106 53 53 0 0 1 0-106Z'}[id]||'M60 7a53 53 0 1 1 0 106 53 53 0 0 1 0-106Z';
 return `<svg class="emblem premium-badge ${locked?'locked':''}" viewBox="0 0 120 152" fill="none" aria-hidden="true"><defs><linearGradient id="${uid}" x1="20" y1="8" x2="103" y2="120" gradientUnits="userSpaceOnUse"><stop stop-color="#fff9e4"/><stop offset=".38" stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity=".65"/></linearGradient></defs><ellipse cx="60" cy="141" rx="38" ry="7" fill="${color}" opacity=".16"/><path d="m34 91-9 50 35-17 35 17-9-50" fill="${color}" stroke="#465b6e" stroke-width="2"/><path d="m39 101-5 27 26-12 26 12-5-27" fill="${light}" opacity=".65"/><path d="${outer}" transform="translate(0 2)" fill="url(#${uid})" stroke="#3d5369" stroke-width="2.5"/><circle cx="60" cy="61" r="43" fill="${light}" stroke="white" stroke-opacity=".8" stroke-width="3"/><circle cx="60" cy="61" r="38" stroke="${color}" stroke-opacity=".45" stroke-width="1.5" stroke-dasharray="2 4"/>${mark}${task?'<path d="m30 85 9 5 9-5m-18 7 9 5 9-5" stroke="#33495a" stroke-width="3"/>':''}<path d="M26 22q28-12 50-2" stroke="white" stroke-width="3" stroke-linecap="round" opacity=".75"/><circle cx="95" cy="107" r="14" fill="${locked?'#e8e6db':color}" stroke="#3d5369" stroke-width="2"/>${locked?'<rect x="89" y="105" width="12" height="10" rx="2" fill="#9eaaac"/><path d="M91 105v-4a4 4 0 0 1 8 0v4" stroke="#9eaaac" stroke-width="2"/>':'<path d="m88 106 5 5 9-11" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'}</svg>`;
}
