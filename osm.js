"use strict";
// OSM uses longitude and latitude as X and Y. Image maps keep pixel coordinates.
const TerrainMap=(()=>{
 function create(node,edit){
   const map=L.map(node,{zoomControl:edit,worldCopyJump:true,maxZoom:19,minZoom:2,attributionControl:true});
   map.attributionControl.setPrefix(false);
   if(!edit&&Forest.area){Forest.layer(map,Forest.area);return map}
   const tiles=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{
     attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
     maxZoom:19,updateWhenIdle:true,keepBuffer:1
   });
   map.liveTiles=tiles;
   const notice=document.createElement("span");
   notice.className="tileNotice";notice.hidden=true;notice.textContent="Kartes fons nav pieejams. Pārbaudi internetu.";
   node.append(notice);
   let failed=false;
   tiles.on("loading",()=>failed=false).on("tileerror",()=>{failed=true;notice.hidden=false})
     .on("load",()=>notice.hidden=!failed).addTo(map);
   window.addEventListener("online",()=>tiles.redraw());
   L.control.scale({imperial:false,position:"topleft"}).addTo(map);
   return map
 }
 function bounds(map,g){
   const a=g.kp.filter(k=>k.x!=null&&k.y!=null).map(k=>[k.y,k.x]);
   if(g.sf)a.push([g.sf[1],g.sf[0]]);
   if(g.finishPoint)a.push([g.finishPoint[1],g.finishPoint[0]]);
   if(a.length)map.fitBounds(a,{maxZoom:17,paddingTopLeft:[45,45],paddingBottomRight:[53,90],animate:false});
   else map.setView([56.95,24.11],12)
 }
 function markers(layer,g,visited,active,onPick){
   layer.clearLayers();
   function pin(x,y,id,caption,selected,done){
     if(!Number.isFinite(x)||!Number.isFinite(y))return;
     const marker=L.marker([y,x],{draggable:!!onPick,interactive:!!onPick,keyboard:!!onPick,title:caption,
       icon:L.divIcon({className:"waypoint"+(selected?" active":"")+(done?" seen":"")+(id<0?" startPin":""),
         html:M.esc(caption),iconSize:id<0?[32,32]:[42,42]}),zIndexOffset:selected?500:0}).addTo(layer);
     if(onPick)marker.on("click",()=>onPick(id)).on("dragend",()=>onPick(id,marker.getLatLng().wrap()));
     if(id>=0)marker.bindTooltip(String(g.kp[id].p)+" p.",{permanent:true,direction:"bottom",offset:[0,21],className:"ptValue"})
   }
   if(g.course==="order"){
     const route=[g.sf,...g.kp.map(k=>[k.x,k.y]),g.finishPoint].filter(p=>p&&M.validCoord(...p)).map(p=>[p[1],p[0]]);
     if(route.length>1)L.polyline(route,{interactive:false,color:"#982174",weight:3,dashArray:"7 6"}).addTo(layer)
   }
   if(g.finishPoint)pin(...g.finishPoint,-2,"F",active==="finish",false);
   if(g.sf)pin(...g.sf,-1,g.finishPoint?"S":"S/F",active==="sf",false);
   g.kp.forEach((k,i)=>pin(k.x,k.y,i,"KP-"+k.id,active==="k"+i,visited.has(k.id)))
 }
 function view(vp,g){
   const node=document.createElement("div");node.className="fieldMap";vp.prepend(node);
   const map=create(node,false),layer=L.layerGroup().addTo(map);
   let visited=new Set(),active=null;
   const refresh=()=>markers(layer,g,visited,active,null);
   return {
     background(a){
       if(map.liveTiles)map.removeLayer(map.liveTiles);
       node.querySelector(".tileNotice")?.remove();Forest.layer(map,a)
     },
     setVisited(s){visited=s;refresh()},
     highlight(id){active=id==null?null:"k"+g.kp.findIndex(k=>k.id===id);refresh()},
     zoom(f){map.setZoom(map.getZoom()+(f>1?1:-1))},
     fit(){map.invalidateSize();bounds(map,g)},
     focus(x,y){map.invalidateSize();map.setView([y,x],18)}
   }
 }
 return {create,bounds,markers,view}
})();
