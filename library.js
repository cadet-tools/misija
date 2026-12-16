"use strict";
const Vault=(()=>{
 const db=new Promise((resolve,reject)=>{
   const req=indexedDB.open("cadet-misija-distances",1);
   req.onupgradeneeded=()=>{for(const t of ["routes","areas"])req.result.createObjectStore(t)};
   req.onsuccess=()=>resolve(req.result);
   req.onerror=()=>reject(req.error)
 });
 async function op(store,method,...args){
   const d=await db;
   return new Promise((resolve,reject)=>{
     const tx=d.transaction(store,method.startsWith("get")?"readonly":"readwrite");
     const r=tx.objectStore(store)[method](...args);
     tx.oncomplete=()=>resolve(r.result);
     tx.onabort=()=>reject(tx.error)
   })
 }
 function keep(g){
   const data=structuredClone(g);
   return op("routes","put",{data,date:Date.now()},data.id)
 }
 async function archive(){
   readGameForm();
   try{await keep(game);return true}
   catch{alert("Neizdevās saglabāt iepriekšējo distanci. Atbrīvo vietu pārlūkā vai eksportē datus.");return false}
 }
 function duplicate(g){
   const copy=structuredClone(g);copy.key=M.newKey();copy.id="m-"+M.newKey().slice(0,12);copy.title+=" · kopija";return copy
 }
 async function activate(g){
   const old=game;
   try{game=g;saveGameLS()}catch{game=old;return}
   renderGameForm();renderResults();Wizard.show(0);$("historyBox").open=false;$("saveMsg").textContent=""
 }
 async function listing(){
   const list=$("savedRoutes");list.replaceChildren();
   const all=(await op("routes","getAll")).sort((a,b)=>b.date-a.date);
   for(const {data:g,date} of all){
     const item=document.createElement("article");
     const title=document.createElement("strong");
     title.textContent=g.title+(g.id===game.id?" · aktīva":"");
     const meta=document.createElement("div");meta.className="mut small";
     meta.textContent=[new Date(date).toLocaleString("lv"),g.map==="osm"?"OpenStreetMap":g.map?"Sava karte":"Bez kartes",g.kp.length+" KP",g.course==="order"?"Pavēles distance":"Rogainings"].join(" · ");
     const actions=document.createElement("div");actions.className="bar";
     function button(label,fn){
       const b=document.createElement("button");b.className="btn sec";b.textContent=label;b.onclick=fn;actions.append(b)
     }
     if(g.id!==game.id)button("Atvērt",async()=>{if(await archive())await activate(g)});
     button("Izveidot kopiju",async()=>{if(await archive())await activate(duplicate(g.id===game.id?game:g))});
     button("Lejupielādēt",()=>{
       if(g.id===game.id)readGameForm();
       const content=g.id===game.id?game:g;
       const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(content)],{type:"application/json"}));
       a.download="misija-"+content.id+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
     });
     item.append(title,meta,actions);list.append(item)
   }
 }
 function init(){
   $("gTitle").closest(".card").querySelector(".topline").insertAdjacentHTML("afterend",`
   <details id="historyBox"><summary>Manas distances</summary>
   <p class="mut small">Saglabātas šīs ierīces pārlūkā. Kopija saglabā karti, piesaisti un punktus ar jauniem spēles kodiem. Pirms pārlūka datu dzēšanas lejupielādē rezerves kopiju.</p>
   <label class="btn sec" style="display:inline-block;cursor:pointer">Atvērt JSON kopiju<input type="file" id="restoreRoute" accept=".json,application/json" hidden></label>
   <div id="savedRoutes"></div></details>`);
   $("historyBox").ontoggle=async()=>{if($("historyBox").open&&await archive())await listing()};
   $("restoreRoute").onchange=async e=>{
     const file=e.target.files[0];e.target.value="";if(!file)return;
     try{
       if(file.size>5000000)throw Error();
       const g=JSON.parse(await file.text());
       if(g.v!==8||!Array.isArray(g.kp)||!M.validGame({...g,kp:g.kp.length?g.kp:[{id:"1",p:1,x:0,y:0}]}))throw Error();
       if(await archive())await activate(duplicate(g))
     }catch{alert("Nevar atvērt šo failu. Izvēlies saglabātu MISIJA distanci.")}
   };
   let timer;
   const schedule=()=>{
     clearTimeout(timer);
     timer=setTimeout(()=>{
       if($("tGame").classList.contains("hidden"))return;
       if([...document.querySelectorAll('#kpTable [data-f="id"],#factTable [data-f="id"]')].some(a=>!a.value.trim()))return;
       readGameForm();saveGameLS()
     },750)
   };
   $("tGame").addEventListener("input",schedule);
   $("tGame").addEventListener("click",e=>{if(e.target.closest("button,#baseMap,#dots,#osmMap"))schedule()});
   $("tGame").addEventListener("pointerup",e=>{if(e.target.closest("#baseMap,#dots,#osmMap"))schedule()});
   $("uploadMap").addEventListener("change",schedule);
   keep(game).catch(()=>{$("saveMsg").textContent="Pārlūka vēstures krātuve nav pieejama."});
 }
 return {op,keep,archive,init}
})();
