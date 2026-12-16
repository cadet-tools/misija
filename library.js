"use strict";
const Vault=(()=>{
 const db=new Promise((resolve,reject)=>{
   const req=indexedDB.open("cadet-misija-distances",1);
   req.onupgradeneeded=()=>{for(const t of ["routes","areas"])req.result.createObjectStore(t)};
   req.onsuccess=()=>resolve(req.result);
   req.onerror=()=>reject(req.error)
 });
 const removedKey=id=>"misija_removed_"+id;
 const removed=id=>!!localStorage.getItem(removedKey(id));
 async function op(store,method,...args){
   const d=await db;
   if(store==="routes"&&method==="put"&&removed(args[1]))return;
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
 let timer;
 function placed(g,k){
   return g.map==="osm"?M.validCoord(k.x,k.y):!!g.map&&Number.isFinite(k.x)&&Number.isFinite(k.y)&&k.x>=0&&k.y>=0
 }
 function checkRecovery(){
   const panel=$("routeCheck");
   if(!panel)return;
   const count=game.kp.filter(k=>placed(game,k)).length;
   panel.hidden=!game.map||!game.kp.length||count===game.kp.length;
   $("routeCheckText").textContent="Kartē izvietoti "+count+" no "+game.kp.length+" KP. Pārējie ir sarakstā bez vietas kartē."
 }
 function status(){
   const out=$("routeName");
   if(!out)return;
   checkRecovery();out.textContent=game.title;
   $("routeMeta").textContent=mapName(game)+" · "+game.kp.length+" KP · "+game.id.slice(-5).toUpperCase()+" · v42";
   $("repeatRoute").hidden=!game.kp.length;
 }
 function mapName(g){return g.mapLink?"Karte no saites":g.map==="osm"?"OpenStreetMap":g.map==="lof-map.jpg"?"Parauga karte":g.map?"Saglabāta karte":"Bez kartes"}
 async function archive(){
   clearTimeout(timer);
   if(!$("tGame").classList.contains("hidden"))readGameForm();
   try{await keep(game);return true}
   catch{alert("Neizdevās saglabāt iepriekšējo distanci. Atbrīvo vietu pārlūkā vai eksportē datus.");return false}
 }
 function duplicate(g){
   const copy=structuredClone(g);copy.key=M.newKey();copy.id="m-"+M.newKey().slice(0,12);copy.title+=" · kopija";return copy
 }
 async function activate(g,step=0){
   if(removed(g.id))return;
   if(g.map==="external"&&!LinkedMap.src(g)){
     try{if(!await LinkedMap.restore(g.mapLink))return}
     catch{alert("Karti nevar ielādēt. Pārbaudi internetu un kartes saiti.");return}
   }
   clearTimeout(timer);timer=null;
   FullMap.close();
   const old=game;
   try{game=g;saveGameLS()}catch{game=old;return}
   Transfer.stop();stopScanner();openRoutes.clear();lastScan="";
   results=loadResults();
   $("routeNotice").textContent="";$("sample").closest("details").open=false;
   $("pointReview").replaceChildren();$("historyBox").open=false;$("savedRoutes").replaceChildren();
   $("saveMsg").textContent="";$("saveMsg").className="small";
   $("startQr").replaceChildren();$("kpCodes").replaceChildren();$("eventList").replaceChildren();
   $("startLink").textContent="";startUrl="";
   $("printArea").replaceChildren();$("scanMsg").textContent="";$("pasteBox").value="";
   $("evType").selectedIndex=0;$("evType").onchange();
   if($("tGame").classList.contains("hidden"))document.querySelector('[data-tab="tGame"]').click();
   renderGameForm();renderResults();Wizard.show(step,false);
   window.scrollTo(0,0)
 }
 async function startOnMap(g){
   const next=freshGame();
   next.map=g.map;if(g.mapLink)next.mapLink=structuredClone(g.mapLink);if(g.map==="lof-map.jpg")next.customCourse=true;
   next.geo=structuredClone(g.geo||[]);if(g.geoProjection)next.geoProjection=g.geoProjection;next.check=g.check||"qr";next.radius=g.radius||30;
   next.title=g.title+" · jauna distance";
   if(g.map==="osm")next.mapView=Editor.view(g);
   await activate(next);$("gTitle").select()
 }
 async function changeMap(map,source,link){
   if(game!==source)return;
   readGameForm();
   if(link&&game.map?.startsWith("data:image/")&&link.w===$("baseMap").naturalWidth&&link.h===$("baseMap").naturalHeight){
     if(confirm("Attēlu izmēri sakrīt. Vai tā ir tieši tā pati karte ar identiskām robežām un orientāciju? Apstiprini, lai saglabātu esošos KP, kalibrējumu un uzdevumus. Pēc piesaistes pārbaudi punktus un izdrukā jaunu starta QR.")){
       const next=structuredClone(game);
       next.map=map;next.mapLink=link;
       await activate(next,1);return game===next
     }
   }
   const used=game.kp.length||game.sf||game.finishPoint||game.facts?.length||game.tasks?.length||
     game.geo?.length||(game.map&&game.map!=="osm")||events().length||loadResults().length;
   if(used&&!confirm("Saglabāt šo distanci sadaļā “Manas distances” un sākt jaunu uz izvēlētās kartes? Jaunā distance būs bez punktiem un uzdevumiem."))return;
   if((used&&!await archive())||game!==source)return;
   const next=used?freshGame():structuredClone(game);
   if(link)next.mapLink=link;else delete next.mapLink;
   next.map=map;next.geo=[];delete next.geoProjection;next.sf=null;next.finishPoint=null;delete next.mapView;
   next.check=map==="osm"?"gps":"qr";
   await activate(next,1);return true
 }
 async function recover(g,selected){
   if(!await archive())return;
   const next=duplicate(g);
   next.title=g.title+" · atlasītie KP";
   if(next.map==="lof-map.jpg")next.customCourse=true;
   next.kp=structuredClone(selected);
   next.autoNumbers=false;
   const linked=new Set(next.kp.flatMap(k=>k.f||[]));
   next.facts=(next.facts||[]).filter(f=>linked.has(f.id));
   if(!next.facts.length){next.bonus=0;next.end={full:"",part:"",fail:""}}
   if(next.map!=="lof-map.jpg"&&next.brief===window.MISIJA_SAMPLE.brief)next.brief="";
   await activate(next);
   $("gTitle").select()
 }
 function subset(item,g){
   const box=document.createElement("details");box.className="optional";
   box.innerHTML='<summary>Atlasīt KP jaunai distancei</summary><p>Izvēlies tikai vajadzīgos punktus. Saglabāsies to numuri, vērtības, leģendas un uzdevumi. Saglabāsies arī starts, finišs un ar atlasītajiem KP saistītās ziņas. Oriģināls paliks sarakstā. Kopijai būs jauni QR kodi.</p>';
   const grid=document.createElement("div");grid.className="kpSubset";
   g.kp.forEach((k,i)=>{
     const label=document.createElement("label"),c=document.createElement("input");c.type="checkbox";c.value=i;
     const missing=g.map&&!placed(g,k);
     label.append(c," KP-"+k.id+(missing?" · bez vietas":"")+(k.leg?.o?" · "+k.leg.o:""));grid.append(label)
   });
   const b=document.createElement("button");b.className="btn";b.textContent="Veidot no atlasītajiem KP";
   const count=document.createElement("p");count.className="small";count.setAttribute("role","status");
   grid.onchange=()=>{count.textContent="Atlasīti "+grid.querySelectorAll("input:checked").length+" no "+g.kp.length+" KP"};
   if(g.map){
     const select=document.createElement("button");select.className="btn sec";select.textContent="Atlasīt kartē izvietotos KP";
     select.onclick=()=>{
       for(const c of grid.querySelectorAll("input"))c.checked=placed(g,g.kp[c.value]);
       grid.onchange()
     };
     box.append(select)
   }
   grid.onchange();
   b.onclick=async()=>{
     const selected=[...grid.querySelectorAll("input:checked")].map(c=>g.kp[c.value]);
     if(!selected.length)return alert("Izvēlies vismaz vienu KP.");
     await recover(g,selected)
   };
   box.append(grid,count,b);item.append(box);return box
 }
 async function afterRemoval(id){
   if(game.id===id){
     clearTimeout(timer);timer=null;
     const all=await op("routes","getAll");
     if(game.id!==id)return;
     const next=all.filter(r=>!removed(r.data.id)).sort((a,b)=>b.date-a.date)[0];
     await activate(next?.data||freshGame())
   }else if($("historyBox").open)await listing()
 }
 async function deleteRoute(g){
   const id=g.id;
   if(removed(id))return;
   if(id===game.id&&!$("tGame").classList.contains("hidden"))readGameForm();
   const target=id===game.id?game:g;
   const label="“"+target.title+"” · "+id.slice(-5).toUpperCase();
   if(!confirm("Dzēst distanci "+label+" no šī pārlūka?\n\n"+mapName(target)+" · "+target.kp.length+" KP\nTiks dzēsti visi šīs distances KP, uzdevumi, notikumu kodi un rezultāti ("+loadResults(id).length+"). Darbību nevar atsaukt."))return;
   const key=removedKey(id);
   try{
     localStorage.setItem(key,"pending");
     await op("routes","delete",id)
   }catch{
     localStorage.removeItem(key);
     alert("Distanci neizdevās dzēst. Mēģini vēlreiz.");return
   }
   localStorage.removeItem("misija_results_"+id);
   localStorage.removeItem("misija_events_"+id);
   try{
     const legacy=JSON.parse(localStorage.getItem("misija_admin_results")||"[]");
     if(legacy.some(r=>r.g===id))localStorage.setItem("misija_admin_results",JSON.stringify(legacy.filter(r=>r.g!==id)))
   }catch{}
   try{
     if(JSON.parse(localStorage.getItem("misija_admin_game"))?.id===id)localStorage.removeItem("misija_admin_game")
   }catch{}
   try{await afterRemoval(id)}finally{localStorage.setItem(key,"deleted")}
   $("routeNotice").textContent="Distance "+label+" dzēsta."
 }
 async function listing(){
   const list=$("savedRoutes");list.replaceChildren();
   const all=(await op("routes","getAll")).sort((a,b)=>b.date-a.date);
   if(!$("historyBox").open)return;
   list.replaceChildren();
   for(const {data:g,date} of all){
     if(removed(g.id))continue;
     const item=document.createElement("article");
     const title=document.createElement("strong");
     title.textContent=g.title+(g.map==="lof-map.jpg"&&!g.customCourse&&g.title===window.MISIJA_SAMPLE.title?" · kopija":"")+(g.id===game.id?" · aktīva":"");
     const meta=document.createElement("div");meta.className="mut small";
     meta.textContent=[new Date(date).toLocaleString("lv"),mapName(g),g.kp.length+" KP",loadResults(g.id).length+" rezultāti",g.id.slice(-5).toUpperCase(),g.course==="order"?"Pavēles distance":"Rogainings"].join(" · ");
     const actions=document.createElement("div");actions.className="bar";
     function button(label,fn){
       const b=document.createElement("button");b.className="btn sec";b.textContent=label;b.onclick=fn;actions.append(b)
     }
     button("Atvērt",async()=>{
       if(!await archive())return;
       const saved=await op("routes","get",g.id);
       if(saved){await activate(saved.data,1);Wizard.show(1)}
     });
     actions.lastElementChild.className="btn";
     if(g.map)button("Tukša distance uz šīs kartes",async()=>{if(await archive())await startOnMap(g.id===game.id?game:g)});
     button("Izveidot kopiju",async()=>{if(await archive())await activate(duplicate(g.id===game.id?game:g))});
     button("Lejupielādēt",()=>{
       if(g.id===game.id)readGameForm();
       const content=g.id===game.id?game:g;
       const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(content)],{type:"application/json"}));
       a.download="misija-"+content.id+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
     });
     button("Dzēst distanci",()=>deleteRoute(g));
     actions.lastElementChild.className="btn bad";
     item.append(title,meta,actions);if(g.kp.length)subset(item,g);list.append(item)
   }
 }
 function init(){
   document.querySelector("nav").insertAdjacentHTML("beforebegin",`
   <div id="routeBar"><div><strong id="routeName"></strong><small id="routeMeta"></small></div>

   <button id="repeatRoute" class="btn sec">Atkārtot spēli</button>
   <button id="blank" class="btn">+ Jauna distance</button></div>
   <div id="routeNotice" role="status" class="small"></div>
   <div id="routeCheck" hidden><p id="routeCheckText"></p><button class="btn sec" id="reviewPoints">Pārskatīt KP</button><div id="pointReview"></div></div>
   <details id="historyBox"><summary>Manas distances</summary>
   <section id="routeExample" aria-label="Spēles paraugs">
     <div><strong>Paraugs · ${M.esc(window.MISIJA_SAMPLE.title)}</strong>
     <div class="mut small">${window.MISIJA_SAMPLE.kp.length} KP · Paraugs vienmēr būs pieejams. Izmēģini spēli savā kopijā.</div></div>
     <button type="button" class="btn sec" id="openExample">Atvērt parauga kopiju</button>
   </section>
   <p class="mut small">Saglabātas šīs ierīces pārlūkā. Kopija saglabā karti, piesaisti un punktus ar jauniem spēles kodiem. Pirms pārlūka datu dzēšanas lejupielādē rezerves kopiju.</p>
   <label class="btn sec" style="display:inline-block;cursor:pointer">Atvērt JSON kopiju<input type="file" id="restoreRoute" accept=".json,application/json" hidden></label>
   <div id="savedRoutes"></div></details>`);

   $("openExample").onclick=()=>$("sample").click();
   $("reviewPoints").onclick=()=>{
     const review=$("pointReview");
     if(review.childElementCount){review.replaceChildren();return}
     if(!$("tGame").classList.contains("hidden"))readGameForm();
     const g=structuredClone(game),box=subset(review,g);
     box.open=true;
     box.querySelector("button").click()
   };
   $("blank").onclick=async()=>{if(await archive()){await activate(freshGame());$("gTitle").select()}};
   $("repeatRoute").onclick=async()=>{
     if(!confirm("Izveidot atsevišķu spēli ar šo karti, KP un uzdevumiem? Jaunajai spēlei būs jauni QR kodi un tukša rezultātu tabula."))return;
     if(await archive()){await activate(duplicate(game));$("gTitle").select()}
   };
   $("historyBox").ontoggle=async()=>{
     $("savedRoutes").replaceChildren();
     if($("historyBox").open&&await archive())await listing()
   };
   $("restoreRoute").onchange=async e=>{
     const file=e.target.files[0];e.target.value="";if(!file)return;
     try{
       if(file.size>5000000)throw Error();
       const g=JSON.parse(await file.text());
       if(g.v!==8||!Array.isArray(g.kp)||!M.validGame({...g,kp:g.kp.length?g.kp:[{id:"1",p:1,x:0,y:0}]}))throw Error();
       if(await archive())await activate(duplicate(g))
     }catch{alert("Nevar atvērt šo failu. Izvēlies saglabātu MISIJA distanci.")}
   };
   const schedule=()=>{
     clearTimeout(timer);
     timer=setTimeout(()=>{
       timer=null;
       if($("tGame").classList.contains("hidden"))return;
       if([...document.querySelectorAll('#kpTable [data-f="id"],#factTable [data-f="id"]')].some(a=>!a.value.trim()))return;
       readGameForm();saveGameLS();status()
     },750)
   };
   $("tGame").addEventListener("input",schedule);
   for(const name of ["input","click","pointerup"])$("tGame").addEventListener(name,()=>$("pointReview").replaceChildren());
   $("tGame").addEventListener("click",e=>{if(e.target.closest("button,#baseMap,#dots,#osmMap"))schedule()});
   $("tGame").addEventListener("pointerup",e=>{if(e.target.closest("#baseMap,#dots,#osmMap"))schedule()});
   status();saveGameLS();
   window.addEventListener("storage",e=>{
     if(e.key?.startsWith("misija_removed_")&&e.newValue==="deleted"){
       afterRemoval(e.key.slice("misija_removed_".length))
     }
     if(e.key==="misija_results_"+game.id){results=loadResults();renderResults()}
     if(e.key===eventKey())showEvents()
   });
   window.addEventListener("pageshow",()=>{
     if(localStorage.getItem(removedKey(game.id))==="deleted")afterRemoval(game.id)
   });
   window.addEventListener("pagehide",()=>{
     if(timer&&!$("tGame").classList.contains("hidden")){clearTimeout(timer);readGameForm();saveGameLS()}
   });
 }
 return {op,keep,archive,init,changeMap,activate,duplicate,status,removed}
})();
