"use strict";
// Two-step image / basemap control points, adapted from VK2 admin.
const Alignment=(()=>{
 const el=id=>document.getElementById(id);
 let map,paper,photo,overlay,base,points,marks,version,width,height,pending=null,merged=false,editing=-1;
 let history=[],stamp="",imageReady=false,ignoreUntil=0,wms,service="";
 const geo=()=>game.geo||[];
 const fit=()=>M.pxToLatLng(game);
 const modelState=()=>JSON.stringify([geo(),game.geoProjection,game.kp.map(k=>[k.x,k.y,k.id]),game.sf,game.finishPoint]);
 const imageBounds=()=>[[-height,0],[0,width]];
 function corners(fn){return [[0,0],[width,0],[0,height],[width,height]].map(p=>fn(...p))}
 function paint(){
   const fn=fit();
   overlay.hidden=!fn||!merged||!el("overlayToggle").checked;
   if(overlay.hidden)return;
   const [a,b,c]=corners(fn).map(p=>map.project(p).subtract(map.getPixelOrigin()));
   overlay.style.transform="matrix("+[(b.x-a.x)/width,(b.y-a.y)/width,(c.x-a.x)/height,(c.y-a.y)/height,a.x,a.y].join(",")+")"
 }
 function icon(label,kp=false){
   return L.divIcon({className:kp?"calKP":"calPin",iconSize:[28,28],html:M.esc(String(label))})
 }
 function pin(i,onPaper){
   const [x,y,lat,lng]=geo()[i];
   if(!onPaper&&!M.validCoord(lng,lat))return;
   const marker=L.marker(onPaper?[-y,x]:[lat,lng],{
     icon:icon("A"+(i+1)),draggable:true,bubblingMouseEvents:false,
     title:"Velc, lai pārvietotu A"+(i+1)
   }).addTo(onPaper?marks:points);
   marker.on("dragend",()=>{
     ignoreUntil=performance.now()+220;
     const pos=marker.getLatLng(),rows=geo().slice();
     if(onPaper){
       rows[i]=[Math.min(width,Math.max(0,+pos.lng.toFixed(2))),Math.min(height,Math.max(0,+(-pos.lat).toFixed(2))),lat,lng]
     }else{
       const ll=pos.wrap();
       if(!M.validCoord(ll.lng,ll.lat)){render();return}
       rows[i]=[x,y,+ll.lat.toFixed(8),+ll.lng.toFixed(8)]
     }
     apply(rows)
   })
 }
 function render(){
   const g=geo(),fn=fit(),list=el("pairs"),stats=el("calStats");
   if(!fn)merged=false;
   const busy=!!pending||editing>=0;
   stamp=modelState();list.replaceChildren();points.clearLayers();marks.clearLayers();
   const errors=[];
   g.forEach(([x,y,lat,lng],i)=>{
     const name="A"+(i+1),ok=M.validCoord(lng,lat);
     const err=fn?M.dist(...fn(x,y),lat,lng):null;
     if(fn)errors.push(err);
     if(el("calPins").checked&&editing!==i){pin(i,false);pin(i,true)}
     const row=document.createElement("div");row.className="pair39";
     const info=document.createElement("button");info.className="btn sec";
     info.textContent=name+" · "+Math.round(x)+", "+Math.round(y)+(g.length>3&&fn?" · "+err.toFixed(1)+" m":"");
     const detail=document.createElement("small");
     detail.textContent=ok?lat.toFixed(6)+", "+lng.toFixed(6):"Trūkst koordinātu";
     info.append(detail);info.disabled=!ok||busy;
     info.onclick=()=>{map.setView([lat,lng],Math.max(17,map.getZoom()));if(!merged)paper.panTo([-y,x])};
     const edit=document.createElement("button"),del=document.createElement("button");
     edit.className="btn sec";edit.textContent="Labot";edit.setAttribute("aria-label","Labot "+name);
     del.className="btn bad";del.textContent="×";del.setAttribute("aria-label","Dzēst "+name);
     edit.disabled=del.disabled=busy;edit.onclick=()=>begin(i);
     del.onclick=()=>apply(g.filter((_,index)=>index!==i));
     row.append(info,edit,del);list.append(row)
   });
   const rms=fn?Math.sqrt(errors.reduce((n,e)=>n+e*e,0)/errors.length):null;
   stats.dataset.level=!fn&&g.length>=3||rms>=25?"bad":fn&&g.length>3&&rms<10?"good":"warn";
   stats.textContent=g.length<3?g.length+" / 3 · Izvēlies vismaz trīs orientierus dažādās kartes malās.":
     !fn?"Piesaisti nevar aprēķināt. Pārbaudi koordinātas un izvēlies punktus, kas neatrodas uz vienas taisnes.":
     g.length===3?"3 punkti · Piesaiste aprēķināta. Pārbaudei pievieno vēl 1–3 punktus.":
     g.length+" punkti · RMS novirze "+rms.toFixed(1)+" m. "+(rms>=10?"Pārbaudi punktus ar lielāko novirzi.":"Pārbaudi arī dabā.");
   if(fn&&merged){
     const add=(p,label)=>{if(p&&p.every(Number.isFinite))L.marker(fn(...p),{icon:icon(label,true),interactive:false,keyboard:false}).addTo(points)};
     add(game.sf,"S");add(game.finishPoint,"F");
     for(const k of game.kp) add([k.x,k.y],k.id)
   }
   const next="A"+(1+(editing<0?g.length:editing));
   if(pending)L.marker(pending,{icon:icon(next),interactive:false,keyboard:false}).addTo(points);
   el("cancelCal").hidden=!busy;
   el("mergeCal").disabled=!fn||busy;
   el("calViews").classList.toggle("merged",merged);
   el("worldPane").classList.toggle("active",!merged&&!pending);
   el("paperPane").classList.toggle("active",!!pending);
   for(const [id,active] of [["splitCal",!merged],["mergeCal",merged]]){
     el(id).classList.toggle("sec",!active);
     el(id).setAttribute("aria-pressed",active)
   }
   el("calSave").disabled=busy||!fn;el("resetPairsBtn").disabled=busy||!g.length;
   el("undoCal").disabled=busy||!history.length;
   el("exportPairs").disabled=busy||!g.length;el("importPairs").disabled=busy;
   el("calAlpha").parentElement.hidden=el("overlayToggle").parentElement.hidden=!merged;
   el("calMsg").textContent=merged?stats.textContent:next+(pending?" · Atzīmē to pašu vietu pievienotajā kartē":" · Atzīmē orientieri pamatkartē");
   paint()
 }
 function snapshot(){return {geo:structuredClone(geo()),projection:game.geoProjection}}
 function apply(rows,projection="3857",record=true){
   const prev=snapshot();
   readGameForm();game.geo=rows;
   if(projection)game.geoProjection=projection;else delete game.geoProjection;
   try{saveGameLS()}catch(e){
     game.geo=prev.geo;game.geoProjection=prev.projection;render();return false
   }
   if(record){history.push(prev);if(history.length>30)history.shift()}
   Editor.toggleRefs(false);Editor.refreshPairs();render();return true
 }
 function fitImage(){
   if(!merged&&el("calImage").offsetWidth){
     paper.fitBounds(imageBounds(),{padding:[12,12],animate:false});imageReady=true
   }
 }
 function overview(){
   fitImage();
   const fn=fit(),ll=fn?corners(fn):geo().filter(p=>M.validCoord(p[3],p[2])).map(p=>p.slice(2));
   if(ll.length)map.fitBounds(ll,{padding:[38,38],maxZoom:18,animate:false})
 }
 function cancel(){
   pending=null;editing=-1;
   if(map&&version===game)render()
 }
 function view(combined){
   merged=combined;
   if(merged)el("overlayToggle").checked=true;
   cancel();resizeMap();
   if(merged)overview()
 }
 function begin(i){
   view(false);editing=i;render();
   const [x,y,a,b]=geo()[i];
   if(M.validCoord(b,a))map.panTo([a,b]);
   paper.panTo([-y,x]);
   if(!el("mapDesk").hidden&&innerWidth<=850)FullMap.tools(false)
 }
 function chooseWorld(e){
   if(merged||performance.now()<ignoreUntil)return;
   const {lat,lng}=e.latlng.wrap();
   if(!M.validCoord(lng,lat))return;
   pending=[+lat.toFixed(8),+lng.toFixed(8)];render()
 }
 function chooseImage(e){
   if(merged||!pending||performance.now()<ignoreUntil)return;
   const x=+e.latlng.lng.toFixed(2),y=+(-e.latlng.lat).toFixed(2);
   if(x<0||x>width||y<0||y>height){el("calMsg").textContent="Izvēlies vietu attēla robežās.";return}
   const rows=geo().slice(),index=editing<0?rows.length:editing;
   if(rows.some(([px,py,a,b],i)=>i!==index&&(Math.hypot(x-px,y-py)<.01||(a===pending[0]&&b===pending[1])))){
     el("calMsg").textContent="Šī vieta jau izmantota. Izvēlies citu orientieri.";return
   }
   rows[index]=[x,y,...pending];pending=null;editing=-1;
   if(apply(rows)&&rows.length===3&&fit())el("calMsg").textContent="Pārklājums pieejams · Pievieno A4 pamatkartē vai pārbaudi piesaisti."
 }
 function init(){
   map=TerrainMap.create(el("calMap"),true).setView([56.95,24.11],12);
   base=map.liveTiles;
   paper=L.map("calImage",{crs:L.CRS.Simple,minZoom:-8,maxZoom:5,zoomSnap:.25,zoomDelta:.5,attributionControl:false});
   points=L.layerGroup().addTo(map);marks=L.layerGroup().addTo(paper);
   overlay=new Image();overlay.className="sheetImage";overlay.draggable=false;overlay.alt="";
   overlay.referrerPolicy="no-referrer";overlay.style.pointerEvents="none";overlay.hidden=true;
   map.getPanes().overlayPane.append(overlay);
   map.on("zoom viewreset moveend",paint).on("click",chooseWorld);
   map.doubleClickZoom.disable();paper.doubleClickZoom.disable();
   paper.on("click",chooseImage);
   el("splitCal").onclick=()=>view(false);el("mergeCal").onclick=()=>view(true);
   el("cancelCal").onclick=cancel;
   new ResizeObserver(resizeMap).observe(el("calMap"));
   new ResizeObserver(resizeMap).observe(el("calImage"));
   const stacked=matchMedia("(max-width:650px) and (orientation:portrait)");
   stacked.addEventListener("change",()=>{
     if(el("mapDesk").hidden||!el("mapDesk").classList.contains("aligning"))return;
     requestAnimationFrame(()=>{resizeMap();overview()})
   });
   el("calOverview").onclick=overview;
   el("calAlpha").oninput=()=>overlay.style.opacity=el("calAlpha").value/100;el("calAlpha").oninput();
   el("calPins").onchange=render;el("overlayToggle").onchange=paint;
   el("resetPairsBtn").onclick=()=>{if(confirm("Notīrīt šīs distances piesaistes punktus? Kontrolpunkti paliks."))apply([])};
   el("undoCal").onclick=()=>{const prev=history.pop();if(prev)apply(prev.geo,prev.projection||null,false)};
   el("calSave").onclick=()=>{readGameForm();saveGameLS();el("calMsg").textContent="✓ Piesaiste saglabāta. Pārbaudi kontrolpunktus dabā."};
   el("calGo").onclick=()=>findPlace(map,el("calSearch"));
   el("calSearch").onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();el("calGo").click()}};
   el("calMe").onclick=()=>navigator.geolocation?.getCurrentPosition(p=>map.setView([p.coords.latitude,p.coords.longitude],16),()=>alert("Neizdevās atrast pozīciju."));
   const satellite=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:19,attribution:"Esri World Imagery · Maxar · Earthstar Geographics"});
   el("calBase").onchange=()=>{
     base.remove();base=el("calBase").value==="sat"?satellite:map.liveTiles;base.addTo(map).bringToBack();
     el("calMap").querySelector(".tileNotice").hidden=true
   };
   setupFiles();setupWms()
 }
 function mount(){
   const source=el("baseMap");
   if(!source.naturalWidth)return alert("Sagaidi attēla ielādi.");
   el("alignment").hidden=false;
   width=source.naturalWidth;height=source.naturalHeight;
   if(!map)init();
   const url=LinkedMap.src(game);
   if(version!==game||overlay.getAttribute("src")!==url){
     version=game;history=[];imageReady=false;
     photo?.remove();overlay.src=url;overlay.width=width;overlay.height=height;
     photo=L.imageOverlay(url,imageBounds(),{interactive:false,referrerPolicy:"no-referrer"}).addTo(paper);
     el("calPins").checked=el("overlayToggle").checked=true;
     if(wms)el("removeWms").click()
     if(base!==map.liveTiles){el("calBase").value="osm";el("calBase").onchange()}
     el("wmsUrl").value="";el("wmsUrl").oninput()
   }
   imageReady=false;view(false);overview();
   if(el("mapDesk").hidden)el("alignment").scrollIntoView({block:"start"})
 }
 function sync(){
   if(version!==game||game.map==="osm"||!game.map){
     el("alignment").hidden=true;pending=null;editing=-1;merged=false
   }
   el("alignBtn").hidden=!game.map||game.map==="osm";
   if(map&&!el("alignment").hidden)requestAnimationFrame(resizeMap)
 }
 function syncPoints(){
   if(map&&version===game&&!el("alignment").hidden&&stamp!==modelState())render()
 }
 function resizeMap(){
   if(!map)return;
   if(el("calMap").offsetWidth)map.invalidateSize({animate:false});
   if(paper&&el("calImage").offsetWidth)paper.invalidateSize({animate:false});
   if(!imageReady)fitImage();
   paint()
 }
 function setupFiles(){
   el("exportPairs").onclick=()=>{
     const data={v:1,width,height,projection:game.geoProjection||"degrees",pairs:geo().map(([px,py,lat,lng])=>({px,py,lat,lng}))};
     const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
     a.download="misija-piesaiste.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
   };
   el("importPairs").onchange=async e=>{
     const file=e.target.files[0],source=game;e.target.value="";if(!file)return;
     try{
       if(file.size>500000)throw Error();
       const data=JSON.parse(await file.text());
       if(source!==game||pending||editing>=0)return;
       if(!Array.isArray(data.pairs)||!data.pairs.length||data.pairs.length>500)throw Error();
       const w=data.width??2481,h=data.height??1754;
       if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0||Math.abs(width*h/(height*w)-1)>.003)throw Error();
       const rows=data.pairs.map(({px,py,lat,lng})=>{
         if(!Number.isFinite(px)||!Number.isFinite(py)||px<0||py<0||px>w||py>h||!M.validCoord(lng,lat))throw Error();
         return [px*width/w,py*height/h,lat,lng]
       });
       if(!confirm("Aizstāt piesaisti ar "+rows.length+" punktiem? Pārbaudi, ka fails ir tieši šai kartei."))return;
       apply(rows,data.projection==="degrees"?null:"3857");overview()
     }catch{alert("Nederīgi piesaistes dati vai attēla proporcijas. VK2 failam vajadzīga oriģinālā VK2 karte.")}
   }
 }
 function setupWms(){
   const status=el("wmsStatus"),select=el("wmsLayer"),load=el("loadWmsBtn"),add=el("addWmsBtn");
   load.onclick=async()=>{
     load.disabled=true;select.hidden=add.hidden=true;status.textContent="Ielādē slāņus…";
     try{
       const address=el("wmsUrl").value.trim(),u=new URL(address);
       if(u.protocol!=="https:"||!(u.hostname==="lvmgeo.lv"||u.hostname.endsWith(".lvmgeo.lv"))||u.port||u.username||u.password)throw Error();
       service=u.href;u.searchParams.set("service","WMS");u.searchParams.set("request","GetCapabilities");
       const r=await fetch(u,{credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",signal:AbortSignal.timeout(15000)});
       if(address!==el("wmsUrl").value.trim())return;
       if(!r.ok)throw Error();
       const xml=new DOMParser().parseFromString(await r.text(),"application/xml");
       const names=[...xml.querySelectorAll("Layer > Name")].map(x=>x.textContent.trim()).filter(Boolean);
       if(!names.length)throw Error();
       select.replaceChildren(...names.map(n=>new Option(n,n)));
       select.hidden=add.hidden=false;status.textContent="Pieejamie slāņi · "+names.length
     }catch{status.textContent="Pārbaudi LVM GEO HTTPS adresi un piekļuvi WMS pakalpojumam."}
     finally{load.disabled=false}
   };
   el("wmsUrl").oninput=()=>{select.hidden=add.hidden=true;status.textContent=""};
   add.onclick=()=>{
     wms?.remove();
     wms=L.tileLayer.wms(service,{layers:select.value,format:"image/png",transparent:true,version:"1.3.0",attribution:"LVM GEO",maxZoom:19}).addTo(map);
     status.textContent="Slānis pievienots.";el("removeWms").hidden=false;
     wms.on("tileerror",()=>status.textContent="Slānis nav pieejams šajā skatā.")
   };
   el("removeWms").onclick=()=>{wms?.remove();wms=null;el("removeWms").hidden=true;status.textContent=""}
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
 return {overview,mount,sync,syncPoints,findPlace,resizeMap,cancel}
})();
