const rooms = [
 {name:"The Locked Bedroom",theme:"bedroom",difficulty:"Easy",code:"0412",puzzle:"number",clue:"The bedside calendar marks 04 and 12.",objects:[["bedside","Bedside table","clue","The calendar says 04 / 12."],["wardrobe","Wardrobe","item","Brass Key"],["door","Locked Door","door","Exit"]]},
 {name:"The Secret Office",theme:"office",difficulty:"Easy",code:"FILER",puzzle:"word",clue:"A folder has letters: F I L E R.",objects:[["desk","Desk","clue","F I L E R"],["cabinet","Filing Cabinet","item","Silver Key"],["door","Office Door","door","Exit"]]},
 {name:"The Dark Laboratory",theme:"lab",difficulty:"Medium",code:"729",puzzle:"math",clue:"Three flasks read 7 × 3 - 6 = 15. 729 is etched below.",objects:[["flask","Specimen Flask","clue","The final vial is labeled 729."],["panel","Power Panel","item","Circuit Key"],["door","Security Door","door","Exit"]]},
 {name:"The Abandoned Library",theme:"library",difficulty:"Medium",code:"SHEL",puzzle:"symbol",clue:"Shelf symbols spell SHEL.",objects:[["painting","Dusty Painting","clue","S H E L"],["bookshelf","Secret Shelf","item","Old Key"],["door","Library Exit","door","Exit"]]},
 {name:"The Underground Bunker",theme:"bunker",difficulty:"Hard",code:"3816",puzzle:"sequence",clue:"The ventilation sequence 3, 8, 1, 6.",objects:[["map","Tactical Map","clue","Vent grid: 3 8 1 6"],["locker","Supply Locker","item","Bunker Key"],["door","Blast Door","door","Exit"]]},
 {name:"The Haunted Mansion",theme:"mansion",difficulty:"Hard",code:"MOON",puzzle:"arrange",clue:"The portrait clocks read M O O N.",objects:[["portrait","Family Portrait","clue","Arrange the moons: M O O N"],["clock","Grandfather Clock","item","Antique Key"],["door","Mansion Door","door","Exit"]]},
 {name:"The Secret Prison",theme:"prison",difficulty:"Hard",code:"1947",puzzle:"logic",clue:"Inmate 19 + 28 = 47? The board says 1947.",objects:[["board","Inmate Board","clue","Cell history: 1947"],["cot","Prison Cot","item","Jailer's Key"],["door","Cell Gate","door","Exit"]]},
 {name:"The Hacker's Room",theme:"hacker",difficulty:"Expert",code:"NULL",puzzle:"decode",clue:"0100 1010 decoded with binary = NULL.",objects:[["monitor","Encrypted Monitor","clue","0100 1010 0101 0101 0100 1000 0100 1100"],["server","Server Tower","item","Admin Key"],["door","Firewall Door","door","Exit"]]},
 {name:"The Forgotten Museum",theme:"museum",difficulty:"Expert",code:"2468",puzzle:"difference",clue:"Four exhibits are numbered 2,4,6,8.",objects:[["exhibit","Ancient Exhibit","clue","Find the missing even sequence: 2 4 6 8"],["pedestal","Glass Pedestal","item","Museum Key"],["door","Museum Exit","door","Exit"]]},
 {name:"The Final Escape Room",theme:"final",difficulty:"Ultimate",code:"60",puzzle:"master",clue:"The title and 60 are the answer.",objects:[["console","Final Console","clue","60 SECONDS. ONE ROOM."],["vault","Hidden Vault","item","Master Key"],["door","The Exit","door","Escape"]]}
];

const themes = {
 bedroom:["#263044","#8d6748"],office:["#29313d","#9a7752"],lab:["#123b3a","#2f6e68"],library:["#39261d","#80613a"],
 bunker:["#29302d","#627063"],mansion:["#332539","#75536c"],prison:["#30343a","#777c82"],hacker:["#101d2a","#1e6f70"],
 museum:["#3d382f","#8b7b54"],final:["#1c1d31","#8a6b43"]
};
const icons={key:"🗝️","Brass Key":"🗝️","Silver Key":"🗝️","Circuit Key":"⚡","Old Key":"🗝️","Bunker Key":"🔑","Antique Key":"🗝️","Jailer's Key":"🔑","Admin Key":"⌨️","Museum Key":"🗝️","Master Key":"◆"};
let state={mode:"classic",room:0,inventory:[],clues:[],solved:false,started:false,remaining:60,score:0,hintUsed:false};
let timer=null, muted=JSON.parse(localStorage.getItem("escape60_muted")||"false");
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];

function show(id){ $$(".screen").forEach(s=>s.classList.remove("active")); $("#"+id).classList.add("active"); }
function load(){ setTimeout(()=>show("menu"),1500); }
function progress(){ return JSON.parse(localStorage.getItem("escape60_progress")||"{}"); }
function best(){ return +(localStorage.getItem("escape60_best")||0); }

function renderLevels(){
 $("#personal-best").textContent=best();
 const pr=progress();
 $("#mode-row").innerHTML=["classic","challenge","mystery","practice"].map(m=>`<button class="${state.mode===m?"selected":""}" data-mode="${m}">${m.toUpperCase()}</button>`).join("");
 $("#level-grid").innerHTML=rooms.map((r,i)=>`<button class="level-card ${pr[i]?"done":""}" data-level="${i}"><span class="num">${String(i+1).padStart(2,"0")}</span><h3>${r.name}</h3><small>${pr[i]? "COMPLETED":"ROOM "+(i+1)}</small><div class="difficulty">${r.difficulty}</div></button>`).join("");
}
function openLevels(){ show("levels"); renderLevels(); }
function duration(){ return state.mode==="challenge"?45:state.mode==="practice"?0:60; }

function startRoom(i){
 state.room=i;state.inventory=[];state.clues=[];state.solved=false;state.started=true;state.remaining=duration();state.score=0;state.hintUsed=false;
 const r=rooms[i]; $("#room-name").textContent=r.name;$("#room-number").textContent=`ROOM ${String(i+1).padStart(2,"0")} / 10`;
 const theme=themes[r.theme]; $("#room-scenery").style.background=`linear-gradient(145deg,${theme[0]},${theme[1]}33),linear-gradient(90deg,#090c12 0 8%,transparent 8% 92%,#090c12 92%)`;
 $("#room-scenery").innerHTML=scenery(r.theme);
 renderHotspots(r);renderInventory();renderClues();show("game");updateTimer();
 clearInterval(timer);
 if(state.remaining>0){ timer=setInterval(()=>{ if(!$("#overlay").classList.contains("open")){state.remaining--;updateTimer();if(state.remaining<=0)gameOver();}},1000);}
}
function scenery(theme){
 const walls={bedroom:"🛏",office:"▦",lab:"⚗",library:"▤",bunker:"≡",mansion:"♜",prison:"▥",hacker:"⌨",museum:"◆",final:"◈"};
 return `<div class="scene-wall"><div class="scene-art">${walls[theme]||"◆"}</div><div class="scene-floor"></div></div>`;
}
const hotspotPos=[["22%","58%"],["54%","38%"],["78%","62%"]];
function renderHotspots(r){
 $("#hotspots").innerHTML=r.objects.map((o,i)=>`<button class="hotspot" style="left:${hotspotPos[i][0]};top:${hotspotPos[i][1]}" data-object="${i}">${o[1]}</button>`).join("");
}
function renderInventory(){
 $("#inventory-count").textContent=state.inventory.length;
 $("#inventory").innerHTML=Array.from({length:6},(_,i)=>state.inventory[i]?`<button class="inv-slot" data-item="${i}" title="${state.inventory[i]}">${icons[state.inventory[i]]||"◆"}</button>`:`<div class="inv-slot empty">·</div>`).join("");
}
function renderClues(){ $("#clues").innerHTML=state.clues.length?state.clues.map(c=>`<div class="clue">${c}</div>`).join(""):`<small>No clues discovered</small>`;}

function interact(i){
 const r=rooms[state.room],o=r.objects[i];
 if(o[2]==="clue"){addClue(o[3]); openModal(`<h2>${o[1]}</h2><p>${o[3]}</p><p class="accent">Clue added to evidence.</p>`);}
 else if(o[2]==="item"){ if(!state.inventory.includes(o[3])){state.inventory.push(o[3]);renderInventory();beep("discover");openModal(`<h2>Object found</h2><p>You collected <b>${o[3]}</b>.</p>`);} else openModal(`<h2>${o[1]}</h2><p>This space is empty now.</p>`);}
 else doorPuzzle();
}
function addClue(text){if(!state.clues.includes(text)){state.clues.push(text);renderClues();}}
function doorPuzzle(){
 const r=rooms[state.room];
 const roomKey=r.objects.find(o=>o[2]==="item")?.[3];
 if(roomKey&&!state.inventory.includes(roomKey)){openModal(`<h2>Locked</h2><p>The door has a keyhole. Search the room for the ${roomKey}.</p>`);return;}
 if(r.puzzle==="symbol") puzzleModal("Symbol lock","The painting's symbols resolve to a four-letter word",`<div class="lock-input"><input id="code-input" placeholder="WORD"></div>`,"SHEL");
 else if(r.puzzle==="number"||r.puzzle==="sequence"||r.puzzle==="logic"||r.puzzle==="difference"||r.puzzle==="master") puzzleModal("Door keypad","Enter the code",`<div class="lock-input"><input id="code-input" inputmode="text" placeholder="CODE"></div>` ,r.code);
 else if(r.puzzle==="math") puzzleModal("Calculation lock","Enter the 3-digit result",`<div class="lock-input"><input id="code-input" inputmode="numeric" placeholder="NUMBER"></div>`,"729");
 else if(r.puzzle==="word") puzzleModal("Letter lock","Unscramble the desk clue",`<div class="lock-input"><input id="code-input" placeholder="FOUR?"></div>`,"FILER");
 else if(r.puzzle==="arrange") puzzleModal("Portrait lock","Arrange the letters to spell the answer",`<div class="object-list"><button>M</button><button>O</button><button>O</button><button>N</button></div><div class="lock-input"><input id="code-input" placeholder="WORD"></div>`,"MOON");
 else if(r.puzzle==="decode") puzzleModal("Binary decode","Convert 0100 1010?","<div class='lock-input'><input id='code-input' placeholder='WORD'></div>","NULL");
}
function puzzleModal(title,prompt,html,answer){
 openModal(`<h2>${title}</h2><p>${prompt}</p>${html}<button id="submit-puzzle" class="primary">UNLOCK</button><div id="puzzle-result"></div>`);
 $("#submit-puzzle").onclick=()=>{ const input=$("#code-input");let val=input?input.value.toUpperCase().trim():null; if(!val){ const active=$(".object-list button.selected");val=active?.textContent;} if(val===answer){win();}else{$("#puzzle-result").textContent="Lock rejects the code.";beep("bad");}};
 $$(".object-list button").forEach(b=>b.onclick=()=>b.classList.toggle("selected"));
}
function openModal(html){ $("#modal-content").innerHTML=html;$("#modal").classList.add("open");$("#modal").setAttribute("aria-hidden","false");}
function closeModal(){ $("#modal").classList.remove("open");$("#modal").setAttribute("aria-hidden","true");}

function updateTimer(){
 const m=Math.floor(state.remaining/60),s=state.remaining%60;
 $("#timer strong").textContent=`${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
 $("#timer").classList.toggle("warning",state.remaining>0&&state.remaining<=20);
}
function pause(){
 clearInterval(timer);
 overlay(`<h2>PAUSED</h2><p>The clock is stopped.</p><button class="primary" data-overlay="resume">RESUME</button><button data-overlay="restart">RESTART</button><button data-overlay="menu">MAIN MENU</button>`);
}
function overlay(html){ $("#overlay-card").innerHTML=html;$("#overlay").classList.add("open");$("#overlay").setAttribute("aria-hidden","false");}
function closeOverlay(){ $("#overlay").classList.remove("open");$("#overlay").setAttribute("aria-hidden","true");}
function resume(){closeOverlay();if(state.remaining>0){clearInterval(timer);timer=setInterval(()=>{if(!$("#overlay").classList.contains("open")){state.remaining--;updateTimer();if(state.remaining<=0)gameOver();}},1000);}}
function gameOver(){clearInterval(timer);overlay(`<h2>TIME'S UP</h2><p>The lock seals shut.</p><button class="primary" data-overlay="restart">RETRY</button><button data-overlay="menu">MAIN MENU</button>`);}
function win(){
 if(state.solved)return;state.solved=true;clearInterval(timer);closeModal();
 let remaining=state.mode==="practice"?60:state.remaining;
 let points=(state.mode==="practice"?1000:remaining*100)+ (state.clues.length*50)+(state.room+1)*100-(state.hintUsed?100:0);
 const pr=progress();pr[state.room]=true;localStorage.setItem("escape60_progress",JSON.stringify(pr));
 if(points>best())localStorage.setItem("escape60_best",points);
 overlay(`<h2>ROOM ESCAPED</h2><p>${rooms[state.room].name} is behind you.</p><p>Time bonus: <b>${remaining}</b> · Score: <b>${points}</b></p>${state.room<9?'<button class="primary" data-overlay="next">NEXT ROOM</button>':'<button class="primary" data-overlay="final">FINAL RESULTS</button>'}<button data-overlay="menu">MAIN MENU</button>`);
}
function finalScreen(){overlay(`<h2>ESCAPE COMPLETE</h2><p>You cleared the circuit.</p><p>Personal best: <b>${best()}</b></p><button class="primary" data-overlay="menu">MAIN MENU</button>`);}
function how(){openModal(`<h2>How to Play</h2><p>Search hotspots, collect items, read clues, and unlock the exit before time expires.</p><p>Selected inventory items can be inspected. Some exits require the correct code; clues reveal it.</p><p>Practice mode has no timer.</p>`);}
function settings(){openModal(`<h2>Settings</h2><p>Sound: <button id="sound-toggle">${muted?"Muted":"On"}</button></p>`); $("#sound-toggle").onclick=()=>{muted=!muted;localStorage.setItem("escape60_muted",JSON.stringify(muted));$("#sound-toggle").textContent=muted?"Muted":"On";};}
function beep(type){ if(muted)return; try{const c=new(window.AudioContext||window.webkitAudioContext),o=c.createOscillator(),g=c.createGain();o.type=type==="bad"?"sawtooth":"sine";o.frequency.value=type==="discover"?660:type==="bad"?130:440;g.gain.value=.04;o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.12);}catch{}}

document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 const action=b.dataset.action,level=b.dataset.level,mode=b.dataset.mode,obj=b.dataset.object,item=b.dataset.item,overlayAction=b.dataset.overlay;
 if(action==="play")openLevels();if(action==="home")show("menu");if(action==="how")how();if(action==="settings")settings();if(action==="close-modal")closeModal();
 if(action==="pause")pause();if(action==="mute"){muted=!muted;localStorage.setItem("escape60_muted",JSON.stringify(muted));}
 if(action==="hint"){state.hintUsed=true;addClue("Hint: "+rooms[state.room].clue);openModal(`<h2>Hint</h2><p>${rooms[state.room].clue}</p>`);}
 if(level!==undefined)startRoom(+level);if(mode) {state.mode=mode;renderLevels();}
 if(obj!==undefined)interact(+obj);
 if(item!==undefined)openModal(`<h2>${state.inventory[+item]}</h2><p>${state.inventory[+item].includes("Key")?"A useful key. It may fit an exit or hidden compartment.":"An object recovered from the room."}</p>`);
 if(overlayAction==="resume")resume();if(overlayAction==="restart"){closeOverlay();startRoom(state.room);}if(overlayAction==="menu"){closeOverlay();openLevels();}if(overlayAction==="next"){closeOverlay();startRoom(state.room+1);}if(overlayAction==="final"){closeOverlay();finalScreen();}
});
$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")closeModal();});
load();
