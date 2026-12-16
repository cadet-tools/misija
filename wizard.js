"use strict";
const Wizard=(()=>{
 const gameBox=$("tGame"),cards=[...gameBox.children].filter(x=>x.classList.contains("card"));
 const [settings,terrain,questions,story,points,finish]=cards;
 const tabs=document.createElement("div");
 tabs.className="steps";tabs.setAttribute("aria-label","Misijas izveides soļi");
 const names=["Iestatījumi","Karte un KP","Uzdevumi","Starts"];
 tabs.innerHTML=names.map((n,i)=>'<button data-step="'+i+'"><b>'+(i+1)+'</b>'+n+'</button>').join("");
 gameBox.querySelector(".shortcuts").replaceWith(tabs);
 const last=document.createElement("div");last.className="card";
 last.innerHTML='<h2>Pirms starta</h2><p id="review"></p><p id="checklist"></p><button class="btn sec" id="stepPrint">Drukāt kontrolpunktus</button>';
 gameBox.insertBefore(last,finish);
 const groups=[[settings],[terrain,points],[questions,story],[last,finish]];
 const controls=document.createElement("div");
 controls.className="stepNav";
 controls.innerHTML='<button class="btn sec" id="backStep">← Atpakaļ</button><button class="btn" id="nextStep">Tālāk →</button>';
 gameBox.append(controls);
 const msg=$("saveMsg");gameBox.insertBefore(msg,controls);
 const mode=$("gCheck").closest(".grid3");terrain.querySelector("h2").after(mode);
 const gps=settings.lastElementChild;gps.id="gpsHelp";terrain.append(gps);
 mode.classList.add("verification");
 terrain.querySelector(".mapModes").after(mode);
 $("pinTools").append($("minus"),$("plus"));

 $("position").before($("pick").closest(".workrow"));

 function optional(card,title){
   const details=document.createElement("details");details.className="optional";
   details.innerHTML="<summary>"+title+"</summary>";
   details.append(...card.childNodes);card.append(details)
 }
 optional(story,"Stāsts un atklājamās ziņas");
 optional(points,"Kontrolpunktu tabula un koordinātas");
 $("legendForm").before($("addKp"));
 $("addKp").addEventListener("click",()=>{
   $("pick").value="k"+(game.kp.length-1);$("pick").dispatchEvent(new Event("change"));$("kpMessage").focus()
 });
 $("gBrief").placeholder="Ko dalībniekiem vajadzētu zināt pirms starta?";

 const stepButtons=[...tabs.children];
 let current=0;
 function show(n,scroll=true){
   current=n;
   stepButtons.forEach((b,i)=>b.setAttribute("aria-current",i===n?"step":"false"));
   groups.forEach((items,i)=>items.forEach(c=>c.hidden=i!==n));
   $("backStep").hidden=!n;
   $("nextStep").textContent=["Izvēlēties karti →","Tālāk uz uzdevumiem →","Pārskatīt misiju →","Saglabāt un rādīt QR →"][n];
   if(n===1)Editor.render();
   if(n===2){Editor.taskStep();renderStory()}
   if(n===3){
     $("review").textContent=game.title+" · "+(game.course==="order"?"Pavēles distance":"Rogainings")+" · "+game.min+" min · "+game.kp.length+" KP · "+M.maxPoints(game)+" p. · "+$("gCheck").selectedOptions[0].textContent;
     $("stepPrint").hidden=game.check==="gps";
     $("checklist").textContent=(game.map==="osm"?"Dalībniekiem startā jāsagaida bezsaistes kartes ielāde. ":game.map?"Karte tiks kopīgota ar dalībniekiem. ":"Distance bez kartes. ")+(game.check!=="qr"?"Pārbaudi GPS atzīmi dabā. ":"")+(game.check!=="gps"?"Izdrukā un izvieto KP kodus. ":"")+"Pēc starta nemaini iestatījumus.";
   }
   if(scroll)tabs.scrollIntoView({block:"start"})
 }
 function go(n){
   readGameForm();
   msg.textContent="";
   if(n>1){
     const err=!game.kp.length?"Pievieno vismaz vienu kontrolpunktu.":Editor.validate(true);
     if(err){show(1);return alert(err)}
   }
   if(n===3){
     $("saveGame").click();
     if(msg.classList.contains("bad")){const error=msg.textContent;show(error.includes("jautājumu")?2:error.includes("tālruņa")?0:1);return alert(error)}
   }
   show(n)
 }
 stepButtons.forEach((b,i)=>b.onclick=()=>go(i));
 $("backStep").onclick=()=>go(current-1);
 $("nextStep").onclick=()=>current===3?document.querySelector('[data-tab="tStart"]').click():go(current+1);
 $("stepPrint").onclick=()=>document.querySelector('[data-tab="tPrint"]').click();
 document.querySelectorAll('nav button').forEach(b=>b.addEventListener("click",()=>{
   if(b.classList.contains("on")){
     if(b.dataset.tab==="tGame")show(current,false);
     window.scrollTo(0,0)
   }
 }));
 show(0,false);
 return {show}
})();
