"use strict";
// Move the actual editor controls into the viewport. Keep one map and one set of event handlers.
const FullMap=(()=>{
 const desk=document.createElement("section");
 desk.id="mapDesk";desk.hidden=true;desk.tabIndex=-1;
 desk.setAttribute("aria-label","Kartes redaktors pilnekrānā");
 desk.innerHTML=`
 <div id="deskHead">
   <button class="btn sec" id="deskPoints">Punkti</button>
   <button class="btn sec" id="deskAlign">Kalibrēšana</button>
   <button class="btn sec" id="deskTools" aria-controls="deskPanel">Rīki</button>
   <button type="button" class="screenIcon" id="deskExit" title="Iziet no pilnekrāna" aria-label="Iziet no pilnekrāna"></button>
 </div>
 <div id="deskBar"></div><div id="deskView"></div>
 <div id="deskPanel"></div>`;
 $("terrain").append(desk);
 function icon(path){
   return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="'+path+'"/></svg>'
 }
 for(const id of ["expandMap","expandCal"])$(id).innerHTML=icon("M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6");
 $("deskExit").innerHTML=icon("M5 5L19 19M19 5L5 19");
 for(const [id,path] of Object.entries({
   goCoord:"M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0",
   locate:"M12 2v4m0 12v4M2 12h4m12 0h4M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
   fitPoints:"M6 17h12a3 3 0 0 0 0-6H6a3 3 0 0 1 0-6h10M8 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0"
 }))$(id).insertAdjacentHTML("afterbegin",icon(path));
 const bar=$("deskBar"),view=$("deskView"),panel=$("deskPanel");
 const slots=new Map();
 let origin,previousFocus,pageY,localCenter,native=false;
 function move(to,...nodes){
   for(const node of nodes){
     const placeholder=document.createComment("map control");
     node.before(placeholder);slots.set(node,placeholder);to.append(node)
   }
 }
 function restore(){
   for(const [node,placeholder] of slots)placeholder.replaceWith(node);
   slots.clear()
 }
 function remember(){
   const s=$("surface"),img=$("baseMap");
   if(s.offsetWidth&&img.offsetWidth)localCenter=[(s.scrollLeft+s.clientWidth/2)/img.offsetWidth,(s.scrollTop+s.clientHeight/2)/img.offsetHeight]
 }
 function resize(){
   Editor.resizeMap();Alignment.resizeMap();
   const s=$("surface"),img=$("baseMap");
   if(localCenter&&s.offsetWidth&&img.offsetWidth){
     s.scrollLeft=localCenter[0]*img.offsetWidth-s.clientWidth/2;
     s.scrollTop=localCenter[1]*img.offsetHeight-s.clientHeight/2;
     localCenter=null
   }
 }
 function tools(open){
   remember();panel.hidden=!open;$("deskTools").setAttribute("aria-expanded",open);
   desk.classList.toggle("withPanel",open);resize()
 }
 function mode(cal){
   const initial=cal&&$("alignment").hidden;
   if(initial){
     Alignment.mount();if($("alignment").hidden)return
   }
   Alignment.cancel();remember();restore();
   desk.classList.toggle("aligning",cal);
   $("deskPoints").setAttribute("aria-pressed",!cal);
   $("deskAlign").setAttribute("aria-pressed",cal);
   $("deskAlign").hidden=game.map==="osm";
   if(cal){
     move(view,$("calViews"));
     move(bar,$("calActions"));
     move(panel,$("calTools"))
   }else{
     move(view,game.map==="osm"?$("osmMap"):$("pointView"));
     move(bar,$("pinTools"),$("toggleRefs"));
     move(panel,$("osmTools"),$("pick").closest(".workrow"),$("position"),$("legendForm"),$("calibration"),$("quality"),$("quality").nextElementSibling,$("courseList"))
   }
   for(const el of origin)el.inert=!desk.contains(el);
   if(cal)tools(innerWidth>850);panel.scrollTop=0;resize();
   if(initial)Alignment.overview()
 }
 function close(){
   if(desk.hidden)return;
   Alignment.cancel();remember();restore();
   if(document.fullscreenElement===desk)document.exitFullscreen().catch(()=>{});
   native=false;desk.hidden=true;$("alignment").hidden=true;
   document.documentElement.classList.remove("mapExpanded");
   for(const el of origin)el.inert=false;
   resize();window.scrollTo(0,pageY);previousFocus?.focus({preventScroll:true})
 }
 function open(cal){
   if(!game.map||!desk.hidden)return;
   if(cal&&!$("baseMap").naturalWidth)return alert("Sagaidi attēla ielādi.");
   pageY=window.scrollY;previousFocus=document.activeElement;
   origin=[];
   for(let n=desk;n!==document.body;n=n.parentElement){
     for(const sibling of n.parentElement.children){
       if(sibling!==n&&!sibling.inert&&sibling.tagName!=="SCRIPT"){sibling.inert=true;origin.push(sibling)}
     }
   }
   document.documentElement.classList.add("mapExpanded");
   desk.hidden=false;mode(cal);
   tools(cal&&innerWidth>850);desk.focus({preventScroll:true});
   if(document.fullscreenEnabled&&desk.requestFullscreen){
     desk.requestFullscreen().catch(()=>{/* Fixed viewport remains available on mobile. */})
   }
 }
 $("expandMap").onclick=()=>open(false);
 $("expandCal").onclick=()=>open(true);
 $("deskPoints").onclick=()=>mode(false);
 $("deskAlign").onclick=()=>mode(true);
 $("deskTools").onclick=()=>tools(panel.hidden);
 $("deskExit").onclick=close;
 for(const id of ["calOverview","splitCal","mergeCal","calGo","calMe","goCoord","locate","fitPoints","addRef"]){
   $(id).addEventListener("click",()=>{
     if(!desk.hidden&&matchMedia("(max-width:850px)").matches)tools(false)
   })
 }
 document.addEventListener("fullscreenchange",()=>{
   if(document.fullscreenElement===desk){native=true;resize()}
   else if(native)close()
 });
 document.addEventListener("keydown",e=>{
   if(!desk.hidden&&e.key==="Escape"){e.preventDefault();close()}
 });
 new ResizeObserver(()=>{if(!desk.hidden)resize()}).observe(view);
 return {close,tools,open,points:()=>mode(false)}
})();
