"use strict";
// Three draggable image corners define an affine overlay on the Leaflet map.
const Alignment=(()=>{
 let map,pins=[],overlay,source,version,drag;
 const el=id=>document.getElementById(id);
 function paint(){
   if(!overlay||pins.length!==3)return;
   const [a,b,c]=pins.map(p=>map.latLngToLayerPoint(p.getLatLng()));
   const w=source.naturalWidth,h=source.naturalHeight;
   overlay.style.transform="matrix("+[(b.x-a.x)/w,(b.y-a.y)/w,(c.x-a.x)/h,(c.y-a.y)/h,a.x,a.y].join(",")+")"
 }
 let local=false,visible=true;
 function dragMode(onlyImage){
   local=onlyImage;drag=null;if(local)el("calMsg").textContent="";
   overlay.style.pointerEvents=local?"auto":"none";
   el("calBoth").setAttribute("aria-pressed",!local);
   el("calMove").setAttribute("aria-pressed",local);
   for(const p of pins){
     if(local&&visible)p.dragging.enable();else p.dragging.disable();
     p.getElement().style.pointerEvents=local&&visible?"auto":"none";
     p.getElement().hidden=!visible;
     p.getElement().tabIndex=local&&visible?0:-1
   }
   el("calPins").textContent=visible?"Paslēpt A, B, C":"Rādīt A, B, C"
 }
 function setCorners(ll){
   pins.forEach(p=>p.remove());
   pins=ll.map((point,i)=>L.marker(point,{icon:L.divIcon({className:"calPin",iconSize:[32,32],html:"ABC"[i]}),draggable:true,autoPan:true}).addTo(map).on("drag",paint));
   dragMode(local);paint()
 }
 function fit(){
   el("calMsg").textContent="";
   const size=map.getSize(),k=Math.min(size.x*.72/source.naturalWidth,size.y*.7/source.naturalHeight);
   const w=source.naturalWidth*k/2,h=source.naturalHeight*k/2;
   setCorners([[-w,-h],[w,-h],[-w,h]].map(p=>map.containerPointToLatLng(size.divideBy(2).add(p))))
 }
 function mount(){
   source=el("baseMap");
   if(!source.naturalWidth)return alert("Sagaidi attēla ielādi.");
   el("alignment").hidden=false;
   if(!map){
     map=TerrainMap.create(el("calMap"),true);
     map.setView([56.95,24.11],14);
     map.on("zoom viewreset moveend",paint);
     overlay=new Image();overlay.className="sheetImage";overlay.draggable=false;
     map.getPanes().overlayPane.append(overlay);
     overlay.onpointerdown=e=>{
       if(!local||e.button!==0||!e.isPrimary)return;
       e.preventDefault();e.stopPropagation();overlay.setPointerCapture(e.pointerId);
       drag={x:e.clientX,y:e.clientY,points:pins.map(p=>map.latLngToLayerPoint(p.getLatLng()))}
     };
     overlay.onpointermove=e=>{
       if(!local||!drag||!e.isPrimary)return;
       pins.forEach((p,i)=>p.setLatLng(map.layerPointToLatLng(drag.points[i].add([e.clientX-drag.x,e.clientY-drag.y]))));paint()
     };
     overlay.onlostpointercapture=()=>drag=null;
     L.DomEvent.disableClickPropagation(overlay);
     el("calAlpha").oninput=()=>overlay.style.opacity=el("calAlpha").value/100;
     el("calAlpha").oninput();
     el("calBoth").onclick=()=>dragMode(false);
     el("calMove").onclick=()=>dragMode(true);
     el("calPins").onclick=()=>{visible=!visible;dragMode(local)};
     el("calOverview").onclick=()=>{
       const [a,b,c]=pins.map(p=>map.project(p.getLatLng()));
       const fourth=map.unproject(b.add(c).subtract(a));
       map.fitBounds([...pins.map(p=>p.getLatLng()),fourth],{padding:[30,30],animate:false})
     };
     el("calFit").onclick=fit;
     el("calMe").onclick=()=>navigator.geolocation?.getCurrentPosition(p=>{map.setView([p.coords.latitude,p.coords.longitude],16);fit()},()=>alert("Neizdevās atrast pozīciju."));
     el("calGo").onclick=async()=>{if(await findPlace(map,el("calSearch")))fit()};
     el("calSave").onclick=()=>{
       const w=source.naturalWidth,h=source.naturalHeight;
       const coords=pins.map((p,i)=>[i===1?w:0,i===2?h:0,p.getLatLng().lat,p.getLatLng().lng]);
       if(!M.pxToLatLng({geo:coords}))return alert("Izvieto A, B un C trīs dažādos stūros.");
       game.geo=coords;dragMode(false);Editor.toggleRefs(false);readGameForm();renderGameForm();saveGameLS();
       el("calMsg").textContent="✓ Kalibrācija saglabāta. Pārbaudi kontrolpunktus dabā.";
     }
   }
   local=false;visible=true;map.invalidateSize();overlay.referrerPolicy="no-referrer";overlay.src=LinkedMap.src(game);overlay.width=source.naturalWidth;overlay.height=source.naturalHeight;
   const f=M.pxToLatLng(game);
   if(f){
     const w=source.naturalWidth,h=source.naturalHeight;
     const ll=[f(0,0),f(w,0),f(0,h)];
     map.fitBounds(ll,{padding:[40,40],animate:false});setCorners(ll)
   }else fit();
   version=game.id;el("calMsg").textContent="";
   el("alignment").scrollIntoView({block:"start"})
 }
 let lastQuery=0;
 async function findPlace(m,input){
   const q=input.value.trim();if(!q)return false;
   const pair=q.match(/(?:^|@|[?&]q=)(-?\d+(?:\.\d+)?)[,\s]+(-?\d+(?:\.\d+)?)/);
   if(pair&&M.validCoord(+pair[2],+pair[1])){m.setView([+pair[1],+pair[2]],17,{animate:false});return true}
   try{
     if(!/^[^<>]{2,130}$/.test(q)||q.includes("://"))throw Error();
     const k="misija_place_"+q.toLowerCase();
     let a=JSON.parse(sessionStorage.getItem(k)||"null");
     if(!a){
       if(Date.now()-lastQuery<1400)return false;lastQuery=Date.now();
       const res=await fetch("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q="+encodeURIComponent(q));
       if(!res.ok)throw Error();
       a=(await res.json())[0];if(!a)throw Error();
       sessionStorage.setItem(k,JSON.stringify({lat:a.lat,lon:a.lon}))
     }
     m.setView([+a.lat,+a.lon],16,{animate:false});return true
   }catch{alert("Vietu neizdevās atrast. Izmanto karti vai ievadi koordinātas.");return false}
 }
 function sync(){
   if(version!==game.id||game.map==="osm"||!game.map)el("alignment").hidden=true;
   el("alignBtn").hidden=!game.map||game.map==="osm";
   if(map&&!el("alignment").hidden)requestAnimationFrame(()=>{map.invalidateSize();paint()})
 }
 function resizeMap(){
   if(map&&el("calMap").offsetWidth){map.invalidateSize({animate:false});paint()}
 }
 return {mount,sync,findPlace,resizeMap}
})();
