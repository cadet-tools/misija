"use strict";
const Transfer=(()=>{
 const el=id=>document.getElementById(id);
 // QR secība tiek veidota un nolasīta pašā ierīcē.
 let timer,frames=[],frame=0,receiving=false,parts=[],count=0,tag="",total=0,generation=0;
 function stop(){
   generation++;clearInterval(timer);timer=null;frames=[];
 }
 addEventListener("pagehide",stop);
 const note=s=>el("shareNote").textContent=s;
 function display(url){
   el("startQr").hidden=false;el("copyStart").disabled=false;startUrl=url;el("startLink").textContent=url;
   el("startQr").innerHTML=M.qrSvg(url,"L")
 }
 function reset(){
   stop();el("sequence").hidden=true;
   startUrl="";el("startLink").textContent="";el("startQr").replaceChildren();el("startQr").hidden=true;
   el("copyStart").disabled=el("printStart").disabled=true;
   note("Izvēlies, kā nodot spēli dalībniekiem.")
 }
 function storeGame(g,key){
   if(!M.validGame(g)||g.v!==8||(key!=null&&M.packageKey(g)!==key))throw Error();
   g.phone=M.phone(g.phone);localStorage.setItem("misija_game",JSON.stringify(g))
 }
 function resume(){stop();location.replace(location.pathname+"#resume")}
 function draw(i){
   if(!frames.length)return;
   frame=(i+frames.length)%frames.length;
   el("frameQr").innerHTML=M.qrSvg(frames[frame],"L");
   el("frameNo").value=frame+1;
   el("outOf").textContent=" / "+frames.length
 }
 function play(){
   if(timer){clearInterval(timer);timer=null;el("pauseSeq").textContent="Turpināt";return}
   timer=setInterval(()=>draw(frame+1),650);el("pauseSeq").textContent="Pauze"
 }
 async function sequence(){
   reset();display(base()+"#file="+M.packageKey(game));el("printStart").disabled=false;
   const current=generation,key=M.packageKey(game),packet=await M.pack(game);
   if(current!==generation||el("tStart").classList.contains("hidden")||key!==M.packageKey(game))return;
   if(timer)clearInterval(timer);timer=null;
   if(!packet||packet.length>740*5500){reset();note("QR secībai dati ir par lielu. Izmanto spēles failu.");return}
   const chunks=packet.match(/.{1,740}/g);
   frames=chunks.map((chunk,i)=>"MQ1."+key+"."+chunks.length+"."+i+"."+chunk);
   el("frameNo").max=frames.length;
   el("sequence").hidden=false;el("startQr").hidden=true;
   note("Atver spēles skeneri un turi telefonu pret ekrānu. Secība atkārtojas. Viens aplis aizņem ap "+Math.ceil(frames.length*.65)+" s.");
   draw(0);play()
 }
 async function scan(raw){
   if(receiving)return;
   const m=/^MQ1\.([a-z0-9]{1,14})\.(\d{1,4})\.(\d{1,4})\.([A-Za-z0-9_-]{1,740})$/.exec(raw);
   if(!m)return;
   const [,key,n,i,chunk]=m,info=el("joinInfo");
   if(+n<1||+n>5500||+i>=+n)return;
   if(location.hash.startsWith("#file=")&&location.hash.slice(6)!==key){info.textContent="Šī secība ir citai spēlei.";return}
   if(tag!==key||total!==+n){parts=[];count=0;tag=key;total=+n}
   if(!parts[+i]){parts[+i]=chunk;count++}
   if(count<total){info.textContent="Saņemts "+count+" / "+total+" · gaida "+(parts.findIndex(x=>!x)+1||parts.length+1)+". daļu";return}
   receiving=true;
   try{const g=await M.unpack(parts.join(""));storeGame(g,key);closeJoin();resume()}
   catch{receiving=false;tag="";info.textContent="Datus nevar ielādēt. Pārbaudi brīvo vietu un skenē atkārtoti."}
 }
 if(el("multi")){
   el("multi").onclick=sequence;el("pauseSeq").onclick=play;
   el("frameNo").onfocus=()=>{if(timer)play()};
   el("frameNo").onchange=()=>draw(Math.max(0,Math.min(frames.length-1,Math.floor(+el("frameNo").value)-1)));
   el("nextFrame").onclick=()=>{if(timer)play();draw(frame+1)};
   el("endSeq").onclick=reset
 }
 return {stop,scan,reset}
})();
