import './style.css';

type Racer = { id:number; name:string; emoji:string; color:string; progress:number; speed:number; boost:number };
const roster = [
['Raccoon Racer','🦝','#60a5fa'],['Cool Dog','🐶','#fb923c'],['Storm Wizard','🧙','#a78bfa'],['Orc Bruiser','👹','#84cc16'],
['Fox Scout','🦊','#f97316'],['Blue Robot','🤖','#22d3ee'],['Flamingo DJ','🦩','#f472b6'],['Panda Fighter','🐼','#e5e7eb'],
['Unicorn Star','🦄','#e879f9'],['Rally Mechanic','👩‍🔧','#facc15'],['Forest Elf','🧝','#4ade80'],['Ember Dragon','🐉','#ef4444'],
['Space Explorer','🧑‍🚀','#38bdf8'],['Mountain Dwarf','🧔','#d97706'],['Penguin King','🐧','#818cf8'],['Eccentric Showman','🤪','#d946ef'],
['Shark Pilot','🦈','#0ea5e9'],['Frog Adventurer','🐸','#22c55e'],['Cowboy Cow','🐮','#fbbf24'],['Neon Panther','🐈‍⬛','#c084fc']
] as const;
let selected = new Set(roster.map((_,i)=>i)), racers:Racer[] = [], laps=3, running=false, finished=false, elapsed=0, timer=0;
let feed = ['🏁 Choose your racers, then start the Grand Prix.'];
const app = document.querySelector<HTMLDivElement>('#app')!;
const shuffle = <T,>(a:T[]) => [...a].sort(()=>Math.random()-.5);
const order = () => [...racers].sort((a,b)=>b.progress-a.progress);
const log = (s:string) => { feed.unshift(s); feed=feed.slice(0,5); };
function reset() {
  clearInterval(timer); running=false; finished=false; elapsed=0;
  racers=shuffle(roster.map((r,i)=>({r,i})).filter(x=>selected.has(x.i))).map(({r,i})=>({id:i,name:r[0],emoji:r[1],color:r[2],progress:0,speed:.75+Math.random()*.5,boost:0}));
  feed=['🎲 Racer stats randomized. Grid is ready.']; render();
}
function tick() {
  elapsed+=.18;
  racers.forEach(r=>{
    r.progress += r.speed*(.65+Math.random()*.7)*.009 + r.boost;
    r.boost*=.91;
    if(Math.random()<.012) {
      const events=[()=>{r.boost+=.012;log(`⚡ ${r.name} got a speed boost!`)},()=>{r.progress=Math.max(0,r.progress-.012);log(`🍌 ${r.name} slipped on a banana!`)},()=>{r.boost+=.009;log(`🛡️ ${r.name} activated a shield!`)},()=>{r.boost+=.018;log(`⭐ ${r.name} hit star power!`)}];
      events[Math.floor(Math.random()*events.length)]();
    }
  });
  if(racers.length && order()[0].progress>=laps) {
    clearInterval(timer); running=false; finished=true; log(`🏆 ${order()[0].name} wins the Grand Prix!`);
  }
  render();
}
function start() {
  if(running||racers.length<2)return;
  if(finished)reset();
  running=true;log('🚦 The lights are out!');timer=window.setInterval(tick,180);render();
}
function exportCsv() {
  const csv=['Pick,Character',...order().map((r,i)=>`${i+1},"${r.name}"`)].join('\n');
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
  a.href=url;a.download='draft-order.csv';a.click();URL.revokeObjectURL(url);
}
async function copy() {
  try { await navigator.clipboard.writeText(order().map((r,i)=>`${i+1}. ${r.name}`).join('\n'));log('📋 Draft order copied.');render(); }
  catch { log('Clipboard unavailable in this browser.');render(); }
}
function render() {
 const sorted=order(), pct=Math.min(100,((sorted[0]?.progress||0)/laps)*100);
 app.innerHTML=`
 <header><div class="brand"><span>🏆</span><div><small>THE ULTIMATE DRAFT DRAW</small><h1>DRAFT LOTTERY <em>GRAND PRIX</em></h1></div></div>
 <div class="stats"><div><b>${selected.size}</b><small>RACERS</small></div><div><b>${laps}</b><small>LAPS</small></div><div><b>1–${selected.size}</b><small>DRAFT PICKS</small></div></div></header>
 <main>
 <aside class="panel select"><div class="heading"><div><small>THE STARTING GRID</small><h2>Choose your racers</h2></div><b>${selected.size}/20</b></div>
 <div class="grid">${roster.map((r,i)=>`<button data-id="${i}" class="tile ${selected.has(i)?'on':''}" ${running?'disabled':''}><span>${r[1]}</span><small>${r[0]}</small></button>`).join('')}</div>
 <div class="actions"><button id="all">Select all</button><button id="none">Clear</button><button id="random">🎲 Random</button></div>
 <label class="lap">RACE LENGTH <select id="laps" ${running?'disabled':''}>${[1,3,5,8].map(n=>`<option value="${n}" ${laps===n?'selected':''}>${n} laps</option>`).join('')}</select></label>
 <div class="actions main-actions"><button class="primary" id="start" ${running||selected.size<2?'disabled':''}>${finished?'↻ New race':'▶ Start race'}</button><button id="reset" ${running?'disabled':''}>Reset</button></div></aside>
 <section class="center"><section class="track panel"><div class="scenery">☁️　🎈　🏰　🌲　☁️</div><div class="banner">🏁　DRAFT LOTTERY GRAND PRIX　🏁<small>${running?'RACE IN PROGRESS':finished?'CHECKERED FLAG':'READY ON THE GRID'}</small></div>
 <div class="road"><div class="infield"><b>${finished?'RACE FINISHED':running?'🏎️ FULL THROTTLE':'🏆 READY, SET, RACE'}</b><small>${finished?'Draft order is official':running?`Lap ${Math.min(laps,Math.floor(pct/100*laps)+1)} of ${laps}`:'Start the race when your grid is set'}</small></div>
 ${sorted.map((r,i)=>`<div class="kart" style="left:${10+(r.progress*29%80)}%;top:${10+(i*19%80)}%;--c:${r.color}"><span>${r.emoji}</span><small>${r.name}</small></div>`).join('')}</div>
 <div class="trackfoot"><b>${running?'● LIVE RACE':finished?'🏁 FINISH':'GRID OPEN'}</b><div class="progress"><i style="width:${pct}%"></i></div><b>${Math.round(pct)}%</b><span>⏱ ${elapsed.toFixed(1)}s</span></div></section>
 <div class="lower"><section class="panel"><small>LIVE ORDER</small><h2>Standings</h2>${sorted.slice(0,8).map((r,i)=>`<div class="standing"><b>${i+1}</b><span>${r.emoji}</span><strong>${r.name}</strong><div class="meter"><i style="width:${Math.min(100,r.progress/laps*100)}%;background:${r.color}"></i></div></div>`).join('')||'<p>Pick racers to begin.</p>'}</section>
 <section class="panel"><small>TRACKSIDE UPDATES</small><h2>Power-up feed ⚡</h2>${feed.map(f=>`<p class="feed">${f}</p>`).join('')}</section></div></section>
 <aside class="panel results"><small>THE PAYOFF</small><h2>Official draft order 🏆</h2><p>${finished?'Final results — winner picks first.':'Finish the race to lock in the draft order.'}</p>
 <div class="draft">${sorted.map((r,i)=>`<div class="draftrow ${i===0&&finished?'winner':''}"><b>${i+1}</b><span>${r.emoji}</span><strong>${r.name}</strong>${i===0&&finished?'🏆':''}</div>`).join('')||'<p>Your draft order appears here.</p>'}</div>
 <div class="actions"><button id="csv" ${!finished?'disabled':''}>⇩ Export CSV</button><button id="copy" ${!finished?'disabled':''}>▣ Copy order</button></div></aside>
 </main><footer>Draft Lottery Grand Prix · Randomized race simulation · Emoji placeholder edition</footer>`;
 app.querySelectorAll<HTMLButtonElement>('[data-id]').forEach(b=>b.addEventListener('click',()=>{const id=Number(b.dataset.id);selected.has(id)?selected.delete(id):selected.add(id);reset();}));
 app.querySelector('#all')?.addEventListener('click',()=>{selected=new Set(roster.map((_,i)=>i));reset();});
 app.querySelector('#none')?.addEventListener('click',()=>{selected.clear();reset();});
 app.querySelector('#random')?.addEventListener('click',()=>{selected=new Set(shuffle(roster.map((_,i)=>i)).slice(0,10+Math.floor(Math.random()*11)));reset();});
 app.querySelector<HTMLSelectElement>('#laps')?.addEventListener('change',e=>{laps=Number((e.target as HTMLSelectElement).value);reset();});
 app.querySelector('#start')?.addEventListener('click',start);app.querySelector('#reset')?.addEventListener('click',reset);
 app.querySelector('#csv')?.addEventListener('click',exportCsv);app.querySelector('#copy')?.addEventListener('click',copy);
}
reset();
