// Original vector scenery. The same landmarks scale to both map and phone tiles.
const group=(x,y,k,s)=>`<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
const path=(d,fill='none')=>`<path d="${d}" fill="${fill}"/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const ink='#214367',gold='#ffbf41',sun='#ffe687',snow='#fff8dc',coral='#fa6248',wood='#b96740',blue='#468ede';
const flag=path('M0 0v-32l27 6-27 8',coral);
const pine=(x,y,s)=>group(x,y,s,path('M0 0v-15')+path('M-16-8l9-19h-5L0-54l13 27H8l9 19Z','#169976')+path('M-9-22 0-45v20Z','#9ddf5e'));
const bush=(x,y,c='#70c743')=>group(x,y,1,path('M-21 0Q-25-14-12-13Q-5-33 10-15Q26-18 22 0',c)+path('M-12-6l-3-4m14-3 4-4','#fff'));
const windowArt=path('M-5 0v-10a5 5 0 0 1 10 0V0Z',ink);
const tower=(x,y,s,c)=>group(x,y,s,path('M-21 0v-66h42V0Z',snow)+path('M-20-63h12V-2h-12Z','#dfb49d')+path('M-26-65 0-112 26-65Z',c)+path('M-16-74 -2-100 -6-74Z',snow)+group(0,-33,1,windowArt)+group(0,-110,.76,flag));
const cherry=(x,y,s)=>group(x,y,s,path('M-9 0Q0-26-21-54L-2-38 8-72 7-36 31-50Q3-29 10 0Z',wood)+path('M-36-39C-71-40-61-74-43-78Q-42-104-15-99C1-128 36-110 35-93Q64-92 58-68C80-50 58-30 36-38Q7-20-7-40Q-28-27-36-39Z','#ee73a2')+path('M-48-66Q-47-80-35-81Q-30-101-13-94Q5-116 23-98Q40-91 25-77Q1-74-1-61Q-17-50-24-62Q-39-50-48-66Z','#ffb6c9')+many(7,i=>dot(i*13-38,-72+Math.sin(i*4)*15,3,snow)));
const landmarks=[
 group(122,140,1,path('M-32 0 -18-92H18L32 0Z',snow)+path('M-27-30 -24-51H24L27-30Z',coral)+path('M-21-70 -18-89H18L21-70Z',coral)+path('M-19-92v-31h38v31Z',gold)+path('M-29-122 0-145 29-122Z',coral)+path('M-7-121v25m14 0v-25M-28-92v-15h56v15')+path('M-30-96h60v8h-60Z',ink)+group(0,-1,1.5,windowArt)+dot(0,-145,4,gold))+group(174,143,1,path('M-29 0v-35h58V0Z',snow)+path('M-36-31 -14-55H18L37-31Z',coral)+group(0,-6,1,windowArt)),
 tower(150,136,1.14,'#7464d8')+tower(101,137,.83,'#9567da')+tower(199,137,.83,'#9567da')+path('M116 144V99h12v9h14v-9h16v9h14v-9h12v45Z','#f9d890')+group(150,144,1.78,windowArt),
 cherry(150,142,1.16)+cherry(83,140,.52)+cherry(217,140,.61)+many(6,i=>dot(104+i*19,151+Math.sin(i)*5,4,i%2?gold:'#fff1f8')),
 path('M103 122h94l34 45H78Z','#4bcadf')+path('M56 138Q150 33 244 138v15Q150 60 56 153Z',wood)+many(9,i=>group(62+22*i,132-47*Math.sin(i*Math.PI/8),1,path('M-3 4v-39h6V4Z',gold)+dot(0,-36,5,sun)))+path('M62 96Q150 1 238 96')+path('M150 56C103 27 136 11 150 27C165 10 193 29 150 56Z','#ff6584'),
 path('M92 141V94a58 58 0 0 1 116 0v47Z',snow)+path('M89 96a61 61 0 0 1 122 0Z','#7487e9')+path('M120 96Q124 35 155 36Q184 42 184 96Z',blue)+path('M87 95h125v10H87Z',gold)+many(3,i=>group(120+i*30,136,1.2,windowArt))+'<g transform="translate(154 71) rotate(-29)">'+path('M0-10 66-18V18L0 10Z',gold)+path('M50-17h14V17H50Z',wood)+dot(71,0,19,ink)+dot(74,-4,8,'#6be6fc')+'</g>',
 group(145,149,1,path('M-89-30H94L58 0H-56Z',wood)+path('M-84-28H90L82-19H-74Z',gold)+many(5,i=>dot(i*24-48,-10,4,sun))+group(0,-122,.9,flag)+path('M0-32v-93M-57-36v-60')+path('M-7-118Q-59-91-49-44H-7Z',snow)+path('M6-118V-39H68Q60-74 6-118Z',coral)+path('M8-96V-73H46L28-96Z',snow)+path('M-61-95 -91-44H-61Z',gold))
];
export function scenery(i){
 return `<svg class="landmark" viewBox="0 -14 300 223" aria-hidden="true"><g stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
 <ellipse cx="150" cy="164" rx="145" ry="34" fill="#1089bb" stroke="none" opacity=".52"/>
 <ellipse cx="150" cy="155" rx="144" ry="35" fill="#64edeb" stroke="#eaffff" stroke-dasharray="92 12 23 8"/>
 ${path('M24 150Q18 127 57 125Q84 98 132 110Q196 96 238 126Q289 130 272 158Q266 175 220 175Q185 194 126 181Q91 188 72 174Q27 172 24 150Z','#dd9158')}
 ${path('M24 143Q33 112 78 117Q133 96 201 111Q268 114 275 144Q272 164 214 163Q151 184 78 164Q22 162 24 143Z','#ffdb85')}
 ${path('M39 138Q46 119 90 116Q155 88 238 121Q275 138 234 149Q159 165 70 149Q34 152 39 138Z',i===5?'#6cdbde':'#91d958')}
 ${pine(62,133,.85)}${pine(221,124,1.27)}${pine(245,137,.74)}${pine(84,123,1.14)}
 ${landmarks[i]}${bush(67,149)}${bush(229,151)}${bush(44,155,'#45b693')}
 ${many(5,j=>dot(60+j*7,145+Math.sin(j*2)*5,2.7,j%2?gold:snow))}
 ${path('M13 172q8 6 21 2m206 5q14 3 22-4M89 192h23m7 0h4')}
 </g></svg>`;
}
export function ripples(){
 return '<svg class="ripples" aria-hidden="true" width="100%" height="100%"><defs><pattern id="surf" width="256" height="146" patternUnits="userSpaceOnUse"><path d="M23 46q9 7 18 0t18 0M144 111q6 5 12 0t12 0M190 24h17m6 0h5M79 119h12" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" opacity=".45"/><path d="M103 74l3 7 8 3-8 3-3 7-3-7-8-3 8-3Z" fill="white" opacity=".64"/></pattern></defs><path fill="url(#surf)" d="M0 0H9999V9999H0Z"/></svg>';
}
