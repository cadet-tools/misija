"use strict";
// Redaktora darbības izmanto to pašu konfigurāciju, ko KP drukāšana un rezultāti.
const Editor=(()=>{
 const E=M.esc, el=id=>document.getElementById(id);
 const styles=document.createElement("style");
 styles.textContent=`
 #terrain,#questions,#events{scroll-margin-top:12px}
 .workrow{display:flex;align-items:end;gap:10px;flex-wrap:wrap;margin:10px 0}
 .workrow>label{flex:1;min-width:118px;margin:0}
 .workrow input,.workrow select,#questions input,#questions select{display:block;width:100%;margin-top:5px;padding:10px;border:1px solid var(--line);border-radius:8px;color:inherit;background:#101912}
 .workrow input,.workrow select{font-size:15px}
 #surface{max-height:62vh;overflow:auto;position:relative;background:#0a0e0a;border-radius:12px}
 #plane{position:relative;width:100%;cursor:crosshair}
 #baseMap{width:100%;display:block;user-select:none}
 #dots{position:absolute;inset:0;pointer-events:none}
 #dots span{position:absolute;transform:translate(-50%,-50%);background:#20142b;color:white;border:2px solid #ff7bf3;border-radius:50%;box-sizing:border-box;width:42px;height:42px;display:grid;place-items:center;pointer-events:auto;touch-action:none;cursor:grab;user-select:none;white-space:nowrap;font:700 12px/1 "Saira Condensed",sans-serif}
 #dots .reference{border-color:#6bf7ff;background:#053d43}#dots .selected{outline:3px solid #ffb547;z-index:2}
 #references .workrow{border-bottom:1px solid var(--line);padding-bottom:10px}
 #questions details,#legendForm{padding:12px;background:#0c130e;border:1px solid var(--line);border-radius:10px;margin:8px 0}
 #questions summary{cursor:pointer;overflow-wrap:anywhere}
 #eventList b{font:700 24px monospace;color:var(--good);letter-spacing:.08em}
 #eventList article{display:flex;justify-content:space-between;align-items:center;gap:10px;border-top:1px solid var(--line);padding:12px 0;flex-wrap:wrap}
 .navlink{color:var(--good);text-decoration:underline;margin-right:18px}
 @media(max-width:600px){.grid3{grid-template-columns:1fr!important}.workrow>label{min-width:105px}nav button{min-width:40%} .card{padding:12px}input,select,textarea{min-width:0}}
 `;
 document.head.append(styles);
 el("tGame").insertAdjacentHTML("afterbegin",`<div class="shortcuts"><a class="navlink" href="#points">Kontrolpunkti</a><a class="navlink" href="#terrain">Karte un kontrolpunkti</a><a class="navlink" href="#questions">Jautājumi</a><a class="navlink" href="#story">Stāsts</a><a class="navlink" href="#saveGame">Saglabāt ↓</a></div>`);
 el("tGame").children[1].insertAdjacentHTML("afterend",`
 <section class="card" id="terrain"><h2>Karte un kontrolpunkti</h2>
 <div class="bar mapModes"><button id="useOsm" class="btn sec">OpenStreetMap</button><button class="btn sec" id="ownMap">Mana karte</button><button class="btn sec" id="noMap">Bez kartes</button></div>
 <p class="mut small" id="mapHelp"></p>
 <div id="osmTools" hidden>
 <div class="bar"><button id="locate" class="btn sec">Mana atrašanās vieta</button><button class="btn sec" id="fitPoints">Rādīt distanci</button></div>
 <div class="bar"><input id="jump" aria-label="Platums un garums" placeholder="Adrese, vieta vai koordinātas"><button class="btn sec" id="goCoord">Meklēt</button></div>
 </div>
 <button class="btn sec" id="alignBtn">Savietot ar OpenStreetMap</button>
 <div id="alignment" hidden>
 <h2>Kartes savietošana</h2>
 <p>Atrodi apvidu. Pārvieto attēlu un velc tā stūrus A, B un C, līdz ceļi un citi orientieri sakrīt. Lai pārvietotu pamatkarti, velc ārpus attēla vai izslēdz attēla vilkšanu.</p>
 <div class="workrow"><label>Vieta vai koordinātas<input id="calSearch"></label><button class="btn sec" id="calGo">Meklēt</button><button class="btn sec" id="calMe">Mana vieta</button></div>
 <label>Attēla redzamība<input id="calAlpha" type="range" min="0" max="100" value="55"></label>
 <label><input id="calMove" type="checkbox" checked> Vilkt attēlu</label>
 <div id="calMap"></div><div class="bar"><button class="btn sec" id="calFit">Ievietot pašreizējā skatā</button><button class="btn" id="calSave">Saglabāt piesaisti</button></div><p id="calMsg" role="status"></p></div>
 <div class="bar" id="pinTools"><button id="setSf" class="btn sec">Starts</button><button id="addByTap" class="btn sec">+ KP</button><button id="setFinish" class="btn sec">Finišs</button></div>
 <input hidden id="uploadMap" aria-label="Izvēlēties karti" type="file" accept="image/png,image/jpeg,image/webp">
 <div class="workrow"><label>Izvēlētais punkts<select id="pick"></select></label>
 <button class="btn sec" id="clearPoint">Noņemt atzīmi</button>

 <button class="btn sec" id="minus" aria-label="Attālināt">−</button><button class="btn sec" id="plus" aria-label="Tuvināt">+</button></div>
 <div id="osmMap" hidden></div>
 <div id="surface"><div id="plane"><img id="baseMap" draggable="false" alt="Misijas karte"><div id="dots"></div></div></div>
 <p class="small" id="position" role="status"></p><div id="legendForm" hidden>
 <b id="legendTitle"></b><div class="workrow"><label style="flex:0 0 90px">Punkti<input type="number" id="kpScore" min="0"></label><label>Uzdevums vai ziņa pēc atzīmes<input id="kpMessage" placeholder="Piemēram, saskaiti tilta balstus"></label></div><div class="workrow"><label>Objekts<input id="obj"></label><label>Vieta pie objekta<input id="place"></label></div>
 <label>Ko meklēt<input id="look"></label></div>
 <div id="courseList"></div><details id="calibration"><summary style="cursor:pointer">Manuāla piesaiste ar koordinātām</summary>
 <p class="mut small">Kartē izvēlies vismaz trīs zināmas vietas tālu citu no citas, kas neveido vienu taisni. Izvēlies “+ Atskaites punkts”, noklikšķini uz vietas un norādi tās platumu un garumu decimālgrādos (WGS84). Ar ceturto punktu pārbaudi kļūdu. Pirms spēles pārbaudi koordinātas dabā.</p>
 <button class="btn" id="addRef">+ Atskaites punkts</button> <button class="btn sec" id="resetRef">Dzēst piesaisti</button>
 <div id="references"></div></details><div role="status" id="quality" class="small"></div>
 <p class="mut small">Tikai QR režīmā GPS nav obligāts. Bez kalibrēšanas attālumu mērīšana nav pieejama.</p>
</section>
 <section class="card" id="questions"><h2>Uzdevumi kontrolpunktos</h2>
 <p class="mut">Izvēlies KP un ieraksti, ko darīt. Dalībnieks tekstu redzēs pēc atzīmes. Atbildi spēle šeit nepārbauda.</p>
 <div class="workrow"><label>Kontrolpunkts<select id="taskPoint"></select></label><button class="btn sec" id="nextPoint">Nākamais KP →</button></div>
 <label>Uzdevums vai ziņa<textarea id="taskText" placeholder="Piemēram, atrodiet trīs dažādu koku lapas."></textarea></label>
 <h2 style="margin-top:24px">Papildu jautājumi</h2>
 <p class="mut" id="questionInfo"></p>
 <div id="bank"></div><button id="addQuestion" class="btn">+ Pievienot jautājumu</button>
 <details><summary>Jautājumu skaits un paraugi</summary>
 <div class="workrow"><label>Jautājumu skaits (0–100)<input type="number" min="0" max="100" step="1" id="countQ"></label><button class="btn sec" id="setCount">Iestatīt skaitu</button></div>
 <div class="bar"><button class="btn sec" id="defaultQuestions">Ielādēt paraugus</button>
 <button class="btn sec" id="noQuestions">Noņemt visus</button></div></details></section>`);
 function taskStep(){
   const select=el("taskPoint"),field=el("taskText");
   select.replaceChildren(...game.kp.map((k,i)=>new Option("KP-"+k.id+(k.leg?.o?" · "+k.leg.o:""),i)));
   select.onchange=()=>{
     const i=select.selectedIndex;
     field.value=game.kp[i]?.m||"";
     el("nextPoint").disabled=i>=game.kp.length-1;
   };
   select.onchange();
   el("nextPoint").onclick=()=>{select.selectedIndex++;select.onchange();field.focus()};
   field.oninput=()=>{
     const i=select.selectedIndex;
     game.kp[i].m=field.value;
     el("kpTable").querySelector('[data-i="'+i+'"][data-f="m"]').value=field.value
   };
   el("questionInfo").textContent=game.abil?"Par pareizu atbildi dalībnieks iegūst papildu iespēju izmantot savu īpašību. Šo daļu vari izlaist.":"Lai dalībnieki redzētu jautājumus, pirmajā solī ieslēdz operatorus."
 }
 let zoom=1;
 const picked=()=>el("pick").value;
 const current=()=>picked().startsWith("k")?game.kp[+picked().slice(1)]:null;
 function mapFields(){
   const k=current();el("legendForm").hidden=!k;
   if(k){
     el("legendTitle").textContent="KP-"+k.id;
     for(const [id,f] of [["kpScore","p"],["kpMessage","m"]]){
       const field=el(id),cell=el("kpTable").querySelector('[data-i="'+game.kp.indexOf(k)+'"][data-f="'+f+'"]');
       field.value=k[f]??"";
       field.oninput=()=>{cell.value=field.value;k[f]=f==="p"?Math.max(0,+field.value):field.value};
       cell.oninput=()=>field.value=cell.value
     }
     for(const [id,f] of [["obj","o"],["place","v"],["look","l"]]){
       el(id).value=k.leg?.[f]||"";
       el(id).oninput=()=>{k.leg??={};k.leg[f]=el(id).value}
     }
   }
   draw()
 }
 function quality(){
   const ref=game.geo||[],f=M.pxToLatLng(game);
   const target=el("quality");
   if(!f){target.textContent="Nav derīgas GPS piesaistes. Atskaites punkti: "+ref.length;return}
   const error=Math.max(...ref.map(([x,y,a,b])=>M.dist(...f(x,y),a,b)));
   target.textContent="GPS piesaiste · "+ref.length+" punkti. "+(ref.length===3?"Precizitātes pārbaudei pievieno ceturto punktu.":"Lielākā novirze atskaites punktos: "+Math.round(error)+" m.")+(error>game.radius?" Pārbaudi koordinātas!":"");
 }
 function draw(){
   courseList();
   el("clearPoint").disabled=adding;
   el("addByTap").setAttribute("aria-pressed",adding);
   el("setSf").setAttribute("aria-pressed",!adding&&picked()==="sf");
   el("setFinish").setAttribute("aria-pressed",!adding&&picked()==="finish");
   if(game.map==="osm"){drawOsm();return}
   const im=el("baseMap"),W=im.naturalWidth,H=im.naturalHeight;
   if(!W||!H)return;
   let html="";
   function mark(x,y,title,id,cls=""){
     if(!Number.isFinite(x)||!Number.isFinite(y))return;
     html+='<span data-pin="'+id+'" role="button" tabindex="0" aria-label="'+E(title)+'" class="'+cls+(picked()===id?' selected':'')+'" style="left:'+100*x/W+'%;top:'+100*y/H+'%">'+E(title)+'</span>'
   }
   if(game.sf)mark(...game.sf,game.finishPoint?"S":"S/F","sf");
   if(game.finishPoint)mark(...game.finishPoint,"F","finish");
   game.kp.forEach((k,i)=>mark(k.x,k.y,"KP-"+k.id,"k"+i));
   (game.geo||[]).forEach(([x,y],i)=>mark(x,y,"A"+(i+1),"r"+i,"reference"));
   el("dots").innerHTML=html;
   const k=current(),pos=k&&M.kpLatLng(game,k);
   el("position").textContent=adding?"Klikšķini kartē, lai pievienotu nākamo KP.":picked()==="add"?"Noklikšķini uz zināmas vietas kartē.":(el("pick").selectedOptions[0]?.textContent||"")+" · "+(pos?pos.map(x=>x.toFixed(6)).join(", "):"Noklikšķini kartē, lai norādītu vietu.");
   quality()
 }
 function options(want=picked()){
   const sel=el("pick");
   sel.replaceChildren(new Option("Starts","sf"),new Option("Finišs","finish"),...game.kp.map((k,i)=>new Option("KP-"+k.id+(game.map&&(k.x==null||k.y==null)?" · nav vietas":""),"k"+i)),new Option("+ Atskaites punkts","add"),...(game.geo||[]).map((_,i)=>new Option("Atskaites punkts "+(i+1),"r"+i)));
   if(!game.map){for(const o of [...sel.options])if(!o.value.startsWith("k"))o.remove();if(!want.startsWith("k"))want="k0"}
   if(game.map==="osm")sel.querySelector('option[value="add"]').remove();
   sel.value=want;if(!sel.value)sel.selectedIndex=0;mapFields()
 }
 function refs(){
   const box=el("references");box.replaceChildren();
   (game.geo||[]).forEach((row,i)=>{
     const line=document.createElement("div");line.className="workrow";
     line.innerHTML=`<button class="btn sec">A${i+1}</button><label>Platums<input inputmode="decimal" value="${E(row[2]??"")}"></label><label>Garums<input inputmode="decimal" value="${E(row[3]??"")}"></label><button class="btn sec">Dzēst</button>`;
     line.querySelector("button").onclick=()=>{adding=false;options("r"+i)};
     line.querySelectorAll("input").forEach((inp,j)=>inp.oninput=()=>{
       const n=Number(inp.value.trim().replace(",","."));
       row[j+2]=inp.value.trim()&&Number.isFinite(n)&&Math.abs(n)<=(j?180:90)?n:null;
       inp.setCustomValidity(row[j+2]==null?"Pārbaudi koordinātu":"");draw()
     });
     line.lastElementChild.onclick=()=>{game.geo.splice(i,1);refs();options("add")};
     box.append(line)
   });
   quality()
 }
 el("pick").onchange=()=>{adding=false;mapFields()};
 el("addRef").onclick=()=>{adding=false;options("add");el("surface").scrollIntoView({block:"center"})};
 el("resetRef").onclick=()=>{if(confirm("Dzēst visus atskaites punktus?")){game.geo=[];refs();options("add")}};
 function place(x,y){
   const id=picked(),k=current();
   if(id==="sf")game.sf=x==null?null:[x,y];
   else if(id==="finish")game.finishPoint=x==null?null:[x,y];
   else if(k){
     k.x=x;k.y=y;delete k.lat;delete k.lng;
     for(const f of ["x","y"])document.querySelector('#kpTable [data-i="'+game.kp.indexOf(k)+'"][data-f="'+f+'"]').value=k[f]??"";
   }else if(id==="add"){
     if(x==null)return;
     game.geo??=[];game.geo.push([x,y,null,null]);refs();options("r"+(game.geo.length-1));el("calibration").open=true;
     el("references").lastElementChild.querySelector("input").focus();return
   }else if(id.startsWith("r")){
     if(x==null)game.geo.splice(+id.slice(1),1);else game.geo[+id.slice(1)].splice(0,2,x,y);
     refs()
   }
   options()
 }
 function addAt(x,y){
   readGameForm();let n=1;while(game.kp.some(k=>k.id===String(n)))n++;
   game.kp.push({id:String(n),p:1,m:"",f:[],x,y});renderGameForm();options("k"+(game.kp.length-1))
 }
 function tap(x,y){
   if(adding)addAt(x,y);
   else{
     const pick=picked();place(x,y);
     if(pick==="sf"){adding=true;options("sf")}
   }
 }
 function courseList(){
   const list=el("courseList");list.replaceChildren();
   if(!game.map)return;
   let prev=null;
   function row(label,id,p,i){
     const line=document.createElement("div");
     function btn(text,fn){
       const b=document.createElement("button");b.className="btn sec";b.textContent=text;b.onclick=fn;line.append(b);return b
     }
     const b=btn(label,()=>{adding=false;options(id);
       if(isOsm()&&osm&&p&&p[0]!=null)osm.panTo([p[1],p[0]]);
       el(isOsm()?"osmMap":"surface").scrollIntoView({block:"center"})
     });
     const ll=p&&p[0]!=null&&p[1]!=null&&M.pxToLatLng(game)?.(...p);
     const desc=document.createElement("small");
     desc.textContent=ll?ll.map(d=>d.toFixed(5)).join(", ")+(prev?" · "+Math.round(M.dist(...prev,...ll))+" m":""):p&&p[0]!=null?"Atzīmēts":"Pieskaries, lai atzīmētu";
     if(ll)prev=ll;b.append(desc);
     if(i!=null){
       const move=d=>{
         readGameForm();
         const j=i+d;[game.kp[i],game.kp[j]]=[game.kp[j],game.kp[i]];
         if(game.autoNumbers)game.kp.forEach((k,x)=>k.id=String(x+1));
         renderGameForm();adding=false;options("k"+j)
       };
       if(i)btn("↑",()=>move(-1)).ariaLabel="Pārvietot augstāk";
       if(i<game.kp.length-1)btn("↓",()=>move(1)).ariaLabel="Pārvietot zemāk";
       btn("✕",()=>{if(confirm("Noņemt "+label+"?"))delKp(i)}).ariaLabel="Noņemt "+label
     }
     list.append(line)
   }
   row("Starts","sf",game.sf);
   game.kp.forEach((k,i)=>row("KP-"+k.id,"k"+i,[k.x,k.y],i));
   row("Finišs","finish",game.finishPoint)
 }
 const surface=el("surface"),img=el("baseMap");let pan=null;
 const dots=el("dots");
 let drag=null;
 dots.onkeydown=e=>{
   if(e.target.dataset.pin&&(e.key==="Enter"||e.key===" ")){
     e.preventDefault();adding=false;options(e.target.dataset.pin)
   }
 };
 dots.onpointerdown=e=>{
   const pin=e.target.closest("[data-pin]");
   if(!pin||e.button!==0||!e.isPrimary)return;
   e.preventDefault();
   const rect=pin.getBoundingClientRect();
   drag={pin,id:e.pointerId,x:e.clientX,y:e.clientY,dx:rect.left+rect.width/2-e.clientX,dy:rect.top+rect.height/2-e.clientY};
   dots.setPointerCapture(e.pointerId);
   pin.style.zIndex=5
 };
 dots.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   if(!drag.pos&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return;
   const r=img.getBoundingClientRect(),limit=x=>Math.max(0,Math.min(1,x));
   const u=limit((e.clientX+drag.dx-r.left)/r.width),v=limit((e.clientY+drag.dy-r.top)/r.height);
   drag.pos=[Math.round(u*img.naturalWidth),Math.round(v*img.naturalHeight)];
   drag.pin.style.left=u*100+"%";drag.pin.style.top=v*100+"%"
 };
 dots.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const {pin,pos}=drag;drag=null;
   adding=false;el("pick").value=pin.dataset.pin;
   if(pos)place(...pos);else mapFields()
 };
 dots.onpointercancel=dots.onlostpointercapture=e=>{
   if(drag?.id===e.pointerId){drag=null;draw()}
 };
 img.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary)return;
   img.setPointerCapture(e.pointerId);
   pan={x:e.clientX,y:e.clientY,left:surface.scrollLeft,top:surface.scrollTop,moved:false}
 };
 img.onpointermove=e=>{
   if(!pan||!e.isPrimary)return;
   const dx=e.clientX-pan.x,dy=e.clientY-pan.y;
   if(Math.hypot(dx,dy)>5)pan.moved=true;
   if(pan.moved){surface.scrollLeft=pan.left-dx;surface.scrollTop=pan.top-dy}
 };
 img.onpointercancel=()=>pan=null;
 img.onpointerup=e=>{
   if(!pan||!e.isPrimary)return;
   const moved=pan.moved;pan=null;if(moved)return;
   const b=img.getBoundingClientRect();
   const x=Math.round((e.clientX-b.left)*img.naturalWidth/b.width),y=Math.round((e.clientY-b.top)*img.naturalHeight/b.height);
   if(x>=0&&y>=0&&x<=img.naturalWidth&&y<=img.naturalHeight)tap(x,y)
 };
 surface.onwheel=e=>{
   if(!e.deltaY)return;e.preventDefault();
   const b=img.getBoundingClientRect(),rx=(e.clientX-b.left)/b.width,ry=(e.clientY-b.top)/b.height;
   scale(zoom*(e.deltaY<0?1.25:.8));const next=img.getBoundingClientRect();
   surface.scrollLeft+=(next.width-b.width)*rx;surface.scrollTop+=(next.height-b.height)*ry
 };
 el("baseMap").onload=draw;
 el("clearPoint").onclick=()=>{adding=false;place(null,null)};
 function scale(n){zoom=Math.min(8,Math.max(1,n));el("plane").style.width=100*zoom+"%"}
 el("minus").onclick=()=>scale(zoom/1.5);el("plus").onclick=()=>scale(zoom*1.5);
 el("uploadMap").onchange=async e=>{
   const file=e.target.files[0];e.target.value="";if(!file)return;
   if((game.kp.length||game.sf||game.finishPoint||game.geo?.length||game.map&&game.map!=="osm")&&!confirm("Jaunā karte aizstās veco karti, koordinātas un leģendas. Turpināt? Nākamajā solī varēsi izvēlēties tukšu distanci."))return;
   try{
     if(!/^image\/(png|jpeg|webp)$/.test(file.type))throw Error();
     const img=await createImageBitmap(file),c=document.createElement("canvas");
     const ratio=Math.min(1,3200/Math.max(img.width,img.height));
     c.width=Math.round(img.width*ratio);c.height=Math.round(img.height*ratio);
     const ctx=c.getContext("2d");ctx.fillStyle="white";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);img.close();
     let src;for(let q=.92;q>.3;q-=.08){src=c.toDataURL("image/jpeg",q);if(src.length<1450000)break}
     if(src.length>=1450000)throw Error();
     if(!await Vault.archive())return;
     if((game.kp.length||game.facts.length)&&confirm("Sākt ar tukšu distanci bez KP un stāsta? Izvēlies “Atcelt”, lai saglabātu esošos numurus un ziņas.")){
       game.autoNumbers=true;game.kp=[];game.facts=[];game.end={full:"",part:"",fail:""};game.bonus=0;
       game.title="Mana distance";game.brief="Izvēlies maršrutu, apmeklē kontrolpunktus un atgriezies finišā noteiktajā laikā.";
     }
     adding=false;game.map=src;game.geo=[];game.sf=null;game.finishPoint=null;game.check="qr";
     for(const k of game.kp)for(const f of ["x","y","lat","lng","leg"])delete k[f];
     game.id="m-"+M.newKey().slice(0,10);game.key=M.newKey();scale(1);renderGameForm();options("sf");
     alert("Jaunajai kartei izveidota jauna misijas atslēga. Atzīmē punktus, saglabā un izdrukā jaunus kodus.");
   }catch{alert("Karti nevarēja apstrādāt. Izvēlies mazāku JPG vai PNG attēlu.")}
 };
 el("kpTable").addEventListener("change",e=>{
  const t=e.target,k=game.kp[+t.dataset.i];if(!k)return;
  if(["x","y","id"].includes(t.dataset.f)){k[t.dataset.f]=t.dataset.f==="id"?t.value.trim():t.value===""?null:+t.value;options()}
 });
 function questions(){
   const list=game.tasks??window.MISIJA_TASKS;
   el("countQ").value=list.length;
   el("bank").innerHTML=list.map((t,i)=>`<details><summary>${i+1}. ${E(t.q||"Jauns jautājums")} · +${t.reward}</summary>
    <label>Jautājums<textarea data-t="q" placeholder="Piemēram, kurā debespusē aust saule?">${E(t.q)}</textarea></label>
    <div class="workrow"><label>Veids<select data-t="type"><option value="text">Teksts</option><option value="num">Skaitlis</option><option value="range">Intervāls</option></select></label>
    <label>Atbilde<input data-t="answer" value="${E(t.answer??(t.type==="range"?atob(t.r):t.type==="num"?M.taskNum(t.show):t.show))}"></label></div>
    <div class="mut small"></div><details><summary>Norāde, mēģinājumi un atlīdzība</summary>
    <label>Norāde<input data-t="hint" value="${E(t.hint||"")}"></label>
    <div class="workrow"><label>Mēģinājumi<input type="number" min="1" max="9" data-t="tries" value="${t.tries}"></label>
    <label>Papildu reizes<input type="number" min="1" max="9" data-t="reward" value="${t.reward}"></label>
    </div></details><div class="bar"><button class="btn sec">Dzēst</button><button class="btn">Gatavs</button></div></details>`).join("")||'<p class="mut"></p>';
   el("bank").querySelectorAll(":scope > details").forEach((box,i)=>{
     const type=box.querySelector("select");
     type.value=list[i].type;
     type.onchange=()=>box.querySelector(".mut").textContent=({text:"Pieņem vairākas atbildes, piemēram, zils|zilā.",num:"Ievadi vienu skaitli, piemēram, 12.",range:"Ievadi abas robežas, piemēram, 2|2,4."})[type.value];
     type.onchange();
     box.querySelectorAll("button")[1].onclick=()=>{
       for(const f of ["q","answer"]){
         const input=box.querySelector('[data-t="'+f+'"]');
         if(!input.value.trim()){input.focus();return}
       }
       box.open=false
     };
     box.querySelector("button").onclick=()=>{custom().splice(i,1);questions()};
     box.oninput=e=>{
       const t=custom()[i],f=e.target.dataset.t;
       if(!f)return;
       t[f]=["tries","reward"].includes(f)?Number(e.target.value):e.target.value;
       if(f==="type"||f==="answer"){
         t.answer=box.querySelector('[data-t="answer"]').value;
         delete t.num;delete t.r;delete t.h;
       }
       box.querySelector("summary").textContent=(i+1)+". "+t.q+" · +"+t.reward
     }
   })
 }
 function custom(){return game.tasks??=structuredClone(window.MISIJA_TASKS)}
 el("addQuestion").onclick=()=>{
   if(custom().length>=100)return alert("Sasniegts 100 jautājumu limits.");
   custom().push({id:"q"+M.newKey().slice(0,8),q:"",type:"text",answer:"",hint:"",tries:1,reward:1});
   questions();const box=el("bank").lastElementChild;box.open=true;box.querySelector("textarea").focus()
 };
 el("setCount").onclick=()=>{
   const n=el("countQ").valueAsNumber,list=custom();
   if(!Number.isInteger(n)||n<0||n>100)return alert("Ievadi veselu skaitli no 0 līdz 100.");
   if(n<list.length&&!confirm("Dzēst pēdējos "+(list.length-n)+" jautājumus?"))return;
   const first=list.length;
   while(list.length<n)list.push({id:"q"+M.newKey().slice(0,8),q:"",type:"text",answer:"",hint:"",tries:1,reward:1});
   list.length=n;questions();
   if(first<n)el("bank").children[first].open=true
 };
 el("noQuestions").onclick=()=>{if(confirm("Noņemt visus jautājumus?")){game.tasks=[];questions()}};
 el("defaultQuestions").onclick=()=>{if(confirm("Aizstāt sarakstu ar paraugiem?")){delete game.tasks;questions()}};
 function validate(mapOnly=false){
   if(game.map==="osm"){
     const missing=game.kp.find(k=>!M.validCoord(k.x,k.y));
     if(missing)return "Atzīmē kartē KP "+missing.id+".";
     if(game.sf&&!M.validCoord(...game.sf))return "Pārbaudi starta koordinātas.";
   }else{

   const im=el("baseMap");
   for(const k of game.kp){
     if((k.x!=null||k.y!=null)&&!(Number.isFinite(k.x)&&Number.isFinite(k.y)&&k.x>=0&&k.y>=0&&k.x<=im.naturalWidth&&k.y<=im.naturalHeight))return "Pārbaudi KP "+k.id+" atrašanās vietu."
   }
   if(game.check!=="qr"){
     if(!M.pxToLatLng(game))return "GPS vajag vismaz trīs derīgus atskaites punktus, kas nav uz vienas taisnes.";
     if(game.kp.some(k=>!M.kpLatLng(game,k)))return "Atzīmē kartē visus KP vai izvēlies tikai QR režīmu.";
   }
   }
   if(game.course==="order"&&game.map&&(!game.sf||!game.finishPoint||game.kp.some(k=>k.x==null||k.y==null)))return "Pavēles distancei atzīmē startu, visus KP un finišu.";
   if(mapOnly)return "";
   for(const [i,t] of (game.tasks||[]).entries()){
     let error="Pārbaudi jautājumu Nr. "+(i+1)+", atbildi un reižu skaitu (1–9).";
     if(!t.q.trim()||![t.reward,t.tries].every(n=>Number.isInteger(n)&&n>=1&&n<=9))return error;
     if(t.answer===undefined)continue;
     const vals=t.answer.split("|").map(x=>x.trim());
     if(vals.some(x=>!x))return error;
     if(t.type==="text"){
       if(vals.some(x=>!M.taskNorm(x)))return error;
       t.h=vals.map(x=>M.taskHash(t.id,M.taskNorm(x)))
     }else{
       const nums=vals.map(x=>Number(x.replace(",",".")));
       if(nums.some(x=>!Number.isFinite(x)))return error;
       if(t.type==="range"){
         if(nums.length!==2||nums[1]<nums[0])return error;
         t.r=btoa(nums.join("|"))
       }else{
         if(nums.length!==1)return error;t.h=[M.taskHash(t.id,String(nums[0]))]
       }
     }
     t.show=vals.join(t.type==="range"?" – ":" / ")
   }
   return ""
 }
 let osm,marks,adding=false,lastId,fitPending=true;
 const isOsm=()=>game.map==="osm";
 function drawOsm(){
   if(!osm||!isOsm())return;
   el("clearPoint").disabled=adding;
   el("addByTap").setAttribute("aria-pressed",adding);
   el("setSf").setAttribute("aria-pressed",!adding&&picked()==="sf");
   TerrainMap.markers(marks,game,new Set(),adding?null:picked(),(i,position)=>{
     adding=false;options(i===-2?"finish":i<0?"sf":"k"+i);
     if(position&&M.validCoord(position.lng,position.lat))place(+position.lng.toFixed(6),+position.lat.toFixed(6))
   });
   const k=current();
   el("position").textContent=adding?"Klikšķini kartē, lai pievienotu nākamo KP.":(k?"KP "+k.id:picked()==="finish"?"Finišs":"Starts")+" · klikšķini kartē, lai norādītu vietu.";
 }
 function refreshOsm(){
   if(!isOsm()||!el("osmMap").offsetWidth)return;
   if(!osm){
     osm=TerrainMap.create(el("osmMap"),true);
     marks=L.layerGroup().addTo(osm);
     osm.on("click",e=>{
       const {lat,lng}=e.latlng.wrap();
       if(!M.validCoord(lng,lat))return;
       const x=+lng.toFixed(6),y=+lat.toFixed(6);
       tap(x,y)
     })
   }
   osm.invalidateSize();
   if(fitPending){fitPending=false;TerrainMap.bounds(osm,game)}
   drawOsm()
 }
 function controls(){
   Alignment.sync();el("pinTools").hidden=!game.map;
   const on=isOsm(),image=game.map&&!on;

   el("clearPoint").hidden=!game.map;el("clearPoint").disabled=false;
   el("pick").closest(".workrow").hidden=!game.map&&!game.kp.length;
   el("addKp").hidden=!!game.map;
   el("gCheck").closest(".grid3").hidden=!game.map;
   el("gRadius").parentElement.hidden=el("gCheck").value==="qr";
   el("gpsHelp").hidden=!game.map||el("gCheck").value==="qr";
   if(lastId!==game.id){lastId=game.id;fitPending=true;adding=false;modeChosen=false;scale(1);el("surface").scrollLeft=el("surface").scrollTop=0;el("pick").value="sf"}
   el("osmTools").hidden=el("osmMap").hidden=!on;
   el("calibration").hidden=el("quality").hidden=el("quality").nextElementSibling.hidden=!image;
   el("plus").hidden=el("minus").hidden=!image;
   el("ownMap").textContent=image?"Mainīt attēlu":"Mana karte";
   el("useOsm").setAttribute("aria-pressed",on);
   el("ownMap").setAttribute("aria-pressed",!!image);
   el("noMap").setAttribute("aria-pressed",!game.map);
   el("mapHelp").textContent=game.map?"Atzīmē startu, tad klikšķini kartē katram KP. Velc punktu, lai to pārvietotu. Izvēlies KP, lai zem kartes pievienotu uzdevumu.":"Pievieno kontrolpunktus un izdrukā to QR kodus.";
   el("kpTable").querySelectorAll('[data-f="id"]').forEach(a=>a.readOnly=!!game.autoNumbers);
   const cols=el("kpTable").querySelectorAll("th");
   cols[4].textContent=on?"Garums":"Kartē X";cols[5].textContent=on?"Platums":"Kartē Y";
   el("points").nextElementSibling.textContent=!game.map?"Katram KP ir savs QR kods.":on?"Koordinātas aprēķina karte. Izvēlies marķieri un klikšķini jaunajā vietā, lai pārvietotu punktu.":"Attēla kartē X un Y apzīmē atrašanās vietu pikseļos.";
   el("kpTable").querySelectorAll('[data-f="x"],[data-f="y"]').forEach(a=>{a.readOnly=on;a.step="any"});
   if(on)requestAnimationFrame(refreshOsm)
 }
 async function choose(map){
   if(game.map===map){controls();return}
   if(game.map&&(game.kp.length||game.sf||game.map!=="osm")&&!confirm("Nomainīt karti un noņemt iepriekšējās koordinātas? KP numuri un leģendas paliks."))return;
   if(!await Vault.archive())return;game.finishPoint=null;game.map=map;game.geo=[];game.sf=null;
   for(const k of game.kp)for(const f of ["lat","lng","x","y"])delete k[f];
   game.id="m-"+M.newKey().slice(0,10);game.key=M.newKey();
   if(!map)game.check="qr";
   else if(!modeChosen&&game.check==="qr")game.check="gps";
   renderGameForm();
   if(map&&game.kp.length){adding=false;options("k0")}
 }
 let modeChosen=false;
 el("gCheck").addEventListener("change",()=>{modeChosen=true;controls()});
 el("useOsm").onclick=()=>choose("osm");
 el("noMap").onclick=()=>choose("");
 el("ownMap").onclick=()=>{el("uploadMap").click()};
 el("alignBtn").onclick=()=>{if(el("alignment").hidden)Alignment.mount();else el("alignment").hidden=true};
 el("setFinish").onclick=()=>{adding=false;options("finish")};
 el("setSf").onclick=()=>{adding=false;options("sf")};
 el("addByTap").onclick=()=>{adding=true;draw()};
 el("fitPoints").onclick=()=>TerrainMap.bounds(osm,game);
 el("locate").onclick=()=>{
   if(!navigator.geolocation)return alert("GPS nav pieejams.");
   navigator.geolocation.getCurrentPosition(p=>{if(isOsm())osm.setView([p.coords.latitude,p.coords.longitude],17)},()=>alert("Atrašanās vieta nav pieejama. Izmanto karti vai koordinātas."),{timeout:10000,enableHighAccuracy:true})
 };
 el("goCoord").onclick=()=>Alignment.findPlace(osm,el("jump"));
 function render(){
   const img=el("baseMap");
   controls();
   el("surface").hidden=!game.map||game.map==="osm";
   if(!game.map||game.map==="osm"){img.removeAttribute("src");el("dots").replaceChildren();el("position").textContent=""}
   else if(img.getAttribute("src")!==game.map)img.src=game.map;
   options();refs();questions()
 }
 return {render,validate,taskStep}
})();
