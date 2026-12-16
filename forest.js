"use strict";
// Per-course OSM vector extract, independent of the standard OSM tile layer.
const Forest=(()=>{
 let area=null,ready=false,loading=false;
 const status=()=>$("areaStatus");
 function box(g){
   const pts=g.kp.map(k=>[k.x,k.y]).concat([g.sf,g.finishPoint].filter(Boolean));
   const b=L.latLngBounds(pts.map(([x,y])=>[y,x]));
   const margin=b.getCenter().toBounds(700);
   const dx=margin.getEast()-b.getCenter().lng,dy=margin.getNorth()-b.getCenter().lat;
   return [b.getSouth()-dy,b.getWest()-dx,b.getNorth()+dy,b.getEast()+dx].map((n,i)=>(i<2?Math.floor(n*1000):Math.ceil(n*1000))/1000)
 }
 function style(t){
   if(t.highway)return ["path","bridleway","cycleway","footway","steps","track"].includes(t.highway)?"trail":"road";
   if(t.waterway)return "stream";
   if(t.railway)return "rail";
   if(t.building)return "house";
   if(t.natural==="water"||t.landuse==="reservoir")return "water";
   if(t.natural==="wetland")return "marsh";
   if(t.natural==="wood"||t.landuse==="forest")return "wood";
   return "field"
 }
 const palette={field:"#f2e8b6",wood:"#afd6a0",marsh:"#afd9cd",water:"#88ccf0",house:"#c4b8ac",stream:"#368cb9",rail:"#666",road:"#ad8059",trail:"#49382c"};
 function render(b,ways){
   const [s,w,n,e]=b,project=(x,y)=>L.CRS.EPSG3857.latLngToPoint(L.latLng(y,x),16);
   const origin=project(w,n),size=project(e,s).subtract(origin),scale=Math.min(3800/Math.max(size.x,size.y),2.5);
   const canvas=document.createElement("canvas");
   canvas.width=Math.ceil(size.x*scale);canvas.height=Math.ceil(size.y*scale);
   const c=canvas.getContext("2d");c.fillStyle="#f5f2e7";c.fillRect(0,0,canvas.width,canvas.height);
   const labels=[],used=new Set();
   c.lineJoin="round";c.lineCap="round";
   for(const [kind,color] of Object.entries(palette)){
     const fill=["field","wood","marsh","water","house"].includes(kind);
     c.strokeStyle=c.fillStyle=color;c.lineWidth=fill ? .8 : kind==="road"?4:kind==="trail"?2.4:2;
     c.setLineDash(kind==="trail"?[6,5]:kind==="rail"?[9,3]:[]);
     for(const way of ways){
       const t=way.tags||{},a=way.geometry;
       if(!a?.length||style(t)!==kind)continue;
       c.beginPath();let first=true;
       for(const p of a){
         if(!p){first=true;continue}
         const xy=project(p.lon,p.lat).subtract(origin).multiplyBy(scale);
         if(first)c.moveTo(xy.x,xy.y);else c.lineTo(xy.x,xy.y);first=false
       }
       if(fill)c.fill();c.stroke();
       if(t.name&&kind!=="house"&&!used.has(t.name)){
         const p=a[Math.floor(a.length/2)];if(!p)continue;
         const pt=project(p.lon,p.lat).subtract(origin).multiplyBy(scale);
         if(pt.x<10||pt.y<10||pt.x>canvas.width-10||pt.y>canvas.height-10)continue;
         if(labels.some(l=>Math.abs(l.x-pt.x)<175&&Math.abs(l.y-pt.y)<48))continue;
         labels.push({...pt,name:t.name});used.add(t.name)
       }
     }
   }
   c.setLineDash([]);c.font="600 17px sans-serif";c.textAlign="center";c.strokeStyle="white";c.fillStyle="#253220";c.lineWidth=4;
   for(const l of labels){c.strokeText(l.name,l.x,l.y,170);c.fillText(l.name,l.x,l.y,170)}
   return new Promise((ok,fail)=>canvas.toBlob(f=>f?ok(f):fail(Error()),"image/png"))
 }
 async function download(b){
   const [s,w,n,e]=b;
   if(L.latLng(s,w).distanceTo([n,e])>18000)throw Error("Apgabala diagonāle pārsniedz 18 km. Izmanto savu karti vai īsāku distanci.");
   const area=b.join(",");
   const query='[out:json][timeout:30][maxsize:67108864][bbox:'+area+'];(way[highway];way[waterway];way[railway=rail];way[natural~"^(wood|water|wetland|scrub|grassland|heath)$"];way[landuse~"^(forest|meadow|farmland|grass|reservoir)$"];way[building];);out tags geom;';
   const servers=["https://overpass-api.de/api/interpreter"];
   if(w>=-12&&e<=40&&s>=35&&n<=72)servers.unshift("https://ovp.dresel.systems/api/interpreter");
   for(const url of servers){
     const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),37000);
     try{
       const r=await fetch(url,{method:"POST",body:new URLSearchParams({data:query}),signal:ctrl.signal,credentials:"omit"});
       if(!r.ok)continue;
       const data=await r.json();
       if(data.remark||!data.elements?.length)continue;
       return {b,blob:await render(b,data.elements),time:Date.now()}
     }catch(error){console.warn("OSM",error.message)}finally{clearTimeout(timer)}
   }
   throw Error("Neizdevās lejupielādēt OSM apgabalu. Pārbaudi internetu un mēģini vēlreiz.")
 }
 async function prepare(g){
   if(g.map!=="osm"||loading)return;
   loading=true;$("areaPanel").hidden=false;$("areaRetry").hidden=true;
   status().textContent="Gatavo bezsaistes karti…";
   try{
     const b=box(g),id="osm1-"+b.join(",");
     const existing=await Vault.op("areas","get",id);
     const data=existing||await download(b);
     if(!existing)await Vault.op("areas","put",data,id);
     const url=URL.createObjectURL(data.blob);
     const img=new Image();img.src=url;await img.decode();
     area={url,b};ready=true;
     status().textContent="✓ Apvidus karte saglabāta telefonā · "+Math.ceil(data.blob.size/1024)+" KB. Atver karti un pārbaudi trasi.";
     if(mapView?.background)mapView.background(area);
   }catch(e){status().textContent="Karte nav gatava bezsaistē. "+e.message;$("areaRetry").hidden=false}
   finally{loading=false}
 }
 function layer(map,source){
   const [s,w,n,e]=source.b;
   const bounds=L.latLngBounds([s,w],[n,e]);
   L.imageOverlay(source.url,bounds,{attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · ODbL'}).addTo(map);
   map.setMaxBounds(bounds.pad(.5));map.setMaxZoom(20)
 }
 return {prepare,layer,get area(){return area},get ready(){return ready}}
})();
