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
 #dots span{position:absolute;transform:translate(-50%,-50%);background:#20142b;color:white;border:2px solid #ff7bf3;border-radius:30px;min-width:28px;line-height:24px;text-align:center;font:bold 14px/24px monospace}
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
 el("tGame").insertAdjacentHTML("afterbegin",`<div class="shortcuts"><a class="navlink" href="#points">Kontrolpunkti</a><a class="navlink" href="#terrain">Karte un leģendas</a><a class="navlink" href="#questions">Jautājumi</a><a class="navlink" href="#story">Stāsts</a><a class="navlink" href="#saveGame">Saglabāt ↓</a></div>`);
 el("tGame").children[1].insertAdjacentHTML("afterend",`
 <section class="card" id="terrain"><h2>Karte un leģendas</h2>
 <p class="mut small">Izvēlies JPG, PNG vai WebP karti, kuru drīksti izmantot. Sadaļā “Starts” vari kopīgot karti ar QR. Distanci var izveidot arī bez kartes.</p>
 <input id="uploadMap" aria-label="Izvēlēties karti" type="file" accept="image/png,image/jpeg,image/webp">
 <div class="workrow"><label>Atzīmēt kartē<select id="pick"></select></label>
 <button class="btn sec" id="clearPoint">Noņemt atzīmi</button>
 <button class="btn sec" id="newPoint">+ Jauns KP</button>
 <button class="btn sec" id="minus" aria-label="Attālināt">−</button><button class="btn sec" id="plus" aria-label="Tuvināt">+</button></div>
 <div id="surface"><div id="plane"><img id="baseMap" draggable="false" alt="Misijas karte"><div id="dots"></div></div></div>
 <p class="small" id="position" role="status"></p><div id="legendForm" hidden>
 <b id="legendTitle"></b><div class="workrow"><label>Objekts<input id="obj"></label><label>Vieta pie objekta<input id="place"></label></div>
 <label>Ko meklēt<input id="look"></label></div>
 <details id="calibration"><summary style="cursor:pointer">GPS kalibrēšana</summary>
 <p class="mut small">Kartē izvēlies vismaz trīs zināmas vietas tālu citu no citas, kas neveido vienu taisni. Izvēlies “+ Atskaites punkts”, noklikšķini uz vietas un norādi tās platumu un garumu decimālgrādos (WGS84). Ar ceturto punktu pārbaudi kļūdu. Pirms spēles pārbaudi koordinātas dabā.</p>
 <button class="btn" id="addRef">+ Atskaites punkts</button> <button class="btn sec" id="resetRef">Dzēst piesaisti</button>
 <div id="references"></div></details><div role="status" id="quality" class="small"></div>
 <p class="mut small">Tikai QR režīmā GPS nav obligāts. Bez kalibrēšanas attālumu mērīšana nav pieejama.</p>
 <button class="btn sec" data-save>Saglabāt misiju</button></section>
 <section class="card" id="questions"><h2>Operatoru īpašību papildināšana</h2>
 <p class="mut small">Katru jautājumu var atrisināt vienreiz. Norādi mēģinājumu skaitu un piešķiramo īpašības lietošanas reižu skaitu. Jautājumi darbojas, kad ieslēgti operatori.</p>
 <div class="workrow"><label>Jautājumu skaits (0–100)<input type="number" min="0" max="100" step="1" id="countQ"></label><button class="btn sec" id="setCount">Iestatīt skaitu</button></div>
 <div id="bank"></div><div class="workrow"><button id="addQuestion" class="btn">+ Jautājums</button>
 <button class="btn sec" id="noQuestions">Noņemt visus</button><button class="btn sec" id="defaultQuestions">Atjaunot paraugus</button><button class="btn sec" data-save>Saglabāt misiju</button></div></section>`);
 document.querySelectorAll("[data-save]").forEach(b=>b.onclick=()=>{el("saveGame").click();el("saveMsg").scrollIntoView({block:"center"})});
 let zoom=1;
 const picked=()=>el("pick").value;
 const current=()=>picked().startsWith("k")?game.kp[+picked().slice(1)]:null;
 function mapFields(){
   const k=current();el("legendForm").hidden=!k;
   if(k){
     el("legendTitle").textContent="KP "+k.id+" · leģenda";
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
   const im=el("baseMap"),W=im.naturalWidth,H=im.naturalHeight;
   if(!W||!H)return;
   let html="";
   function mark(x,y,title,id,cls=""){
     if(!Number.isFinite(x)||!Number.isFinite(y))return;
     html+='<span class="'+cls+(picked()===id?' selected':'')+'" style="left:'+100*x/W+'%;top:'+100*y/H+'%">'+E(title)+'</span>'
   }
   if(game.sf)mark(game.sf[0],game.sf[1],"S/F","sf");
   game.kp.forEach((k,i)=>mark(k.x,k.y,k.id,"k"+i));
   (game.geo||[]).forEach(([x,y],i)=>mark(x,y,"A"+(i+1),"r"+i,"reference"));
   el("dots").innerHTML=html;
   const k=current(),pos=k&&M.kpLatLng(game,k);
   el("position").textContent=picked()==="add"?"Noklikšķini uz zināmas vietas kartē.":(el("pick").selectedOptions[0]?.textContent||"")+" · "+(pos?pos.map(x=>x.toFixed(6)).join(", "):"Noklikšķini kartē, lai norādītu vietu.");
   quality()
 }
 function options(want=picked()){
   const sel=el("pick");
   sel.replaceChildren(new Option("Starts / finišs","sf"),...game.kp.map((k,i)=>new Option("KP "+k.id+(k.x==null||k.y==null?" · nav vietas":""),"k"+i)),new Option("+ Atskaites punkts","add"),...(game.geo||[]).map((_,i)=>new Option("Atskaites punkts "+(i+1),"r"+i)));
   sel.value=want;if(!sel.value)sel.value="sf";mapFields()
 }
 function refs(){
   const box=el("references");box.replaceChildren();
   (game.geo||[]).forEach((row,i)=>{
     const line=document.createElement("div");line.className="workrow";
     line.innerHTML=`<button class="btn sec">A${i+1}</button><label>Platums<input inputmode="decimal" value="${E(row[2]??"")}"></label><label>Garums<input inputmode="decimal" value="${E(row[3]??"")}"></label><button class="btn sec">Dzēst</button>`;
     line.querySelector("button").onclick=()=>options("r"+i);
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
 el("pick").onchange=mapFields;
 el("addRef").onclick=()=>{options("add");el("surface").scrollIntoView({block:"center"})};
 el("resetRef").onclick=()=>{if(confirm("Dzēst visus atskaites punktus?")){game.geo=[];refs();options("add")}};
 function place(x,y){
   const id=picked(),k=current();
   if(id==="sf")game.sf=x==null?null:[x,y];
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
 el("baseMap").onclick=e=>{
   const im=e.target,b=im.getBoundingClientRect();
   place(Math.round((e.clientX-b.left)*im.naturalWidth/b.width),Math.round((e.clientY-b.top)*im.naturalHeight/b.height))
 };
 el("baseMap").onload=draw;
 el("clearPoint").onclick=()=>place(null,null);
 el("newPoint").onclick=()=>{
   readGameForm();let n=31;while(game.kp.some(k=>k.id===String(n)))n++;
   game.kp.push({id:String(n),p:1,m:"",f:[]});renderGameForm();options("k"+(game.kp.length-1))
 };
 function scale(n){zoom=Math.min(8,Math.max(1,n));el("plane").style.width=100*zoom+"%"}
 el("minus").onclick=()=>scale(zoom/1.5);el("plus").onclick=()=>scale(zoom*1.5);
 el("uploadMap").onchange=async e=>{
   const file=e.target.files[0];e.target.value="";if(!file)return;
   if(!confirm("Jaunā karte aizstās veco karti, koordinātas un leģendas. Turpināt? Nākamajā solī varēsi izvēlēties tukšu distanci."))return;
   try{
     if(!/^image\/(png|jpeg|webp)$/.test(file.type))throw Error();
     const img=await createImageBitmap(file),c=document.createElement("canvas");
     const ratio=Math.min(1,3200/Math.max(img.width,img.height));
     c.width=Math.round(img.width*ratio);c.height=Math.round(img.height*ratio);
     const ctx=c.getContext("2d");ctx.fillStyle="white";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);img.close();
     let src;for(let q=.92;q>.3;q-=.08){src=c.toDataURL("image/jpeg",q);if(src.length<1450000)break}
     if(src.length>=1450000)throw Error();
     readGameForm();
     if((game.kp.length||game.facts.length)&&confirm("Sākt ar tukšu distanci bez parauga KP un stāsta? Izvēlies “Atcelt”, lai saglabātu esošos numurus un ziņas.")){
       game.kp=[];game.facts=[];game.end={full:"",part:"",fail:""};game.bonus=0;
       game.title="Mana distance";game.brief="Izvēlies maršrutu, apmeklē kontrolpunktus un atgriezies finišā noteiktajā laikā.";
     }
     game.map=src;game.geo=[];game.sf=null;game.check="qr";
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
    <label>Jautājums<textarea data-t="q">${E(t.q)}</textarea></label>
    <div class="workrow"><label>Veids<select data-t="type"><option value="text">Teksts</option><option value="num">Skaitlis</option><option value="range">Intervāls</option></select></label>
    <label>Atbilde<input data-t="answer" value="${E(t.answer??(t.type==="range"?atob(t.r):t.type==="num"?M.taskNum(t.show):t.show))}"></label></div>
    <div class="mut small">Teksta varianti ar |, piemēram, zils|zilā. Intervālam raksti abas robežas, piemēram, 2|2,4.</div>
    <label>Norāde<input data-t="hint" value="${E(t.hint||"")}"></label>
    <div class="workrow"><label>Mēģinājumi<input type="number" min="1" max="9" data-t="tries" value="${t.tries}"></label>
    <label>Papildu reizes<input type="number" min="1" max="9" data-t="reward" value="${t.reward}"></label>
    <button class="btn sec">Dzēst</button></div></details>`).join("")||'<p class="mut">Jautājumu nav.</p>';
   el("bank").querySelectorAll("details").forEach((box,i)=>{
     box.querySelector("select").value=list[i].type;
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
 function validate(){

   const im=el("baseMap");
   for(const k of game.kp){
     if((k.x!=null||k.y!=null)&&!(Number.isFinite(k.x)&&Number.isFinite(k.y)&&k.x>=0&&k.y>=0&&k.x<=im.naturalWidth&&k.y<=im.naturalHeight))return "Pārbaudi KP "+k.id+" atrašanās vietu."
   }
   if(game.check!=="qr"){
     if(!M.pxToLatLng(game))return "GPS vajag vismaz trīs derīgus atskaites punktus, kas nav uz vienas taisnes.";
     if(game.kp.some(k=>!M.kpLatLng(game,k)))return "Atzīmē kartē visus KP vai izvēlies tikai QR režīmu.";
   }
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
 function render(){
   const img=el("baseMap");
   el("surface").hidden=!game.map;
   if(!game.map){img.removeAttribute("src");el("dots").replaceChildren();el("position").textContent=""}
   else if(img.getAttribute("src")!==game.map)img.src=game.map;
   options();refs();questions()
 }
 return {render,validate}
})();
