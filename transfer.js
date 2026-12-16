"use strict";
const Transfer=(()=>{
 const el=id=>document.getElementById(id);
 let peer,timer,frames=[],frame=0,timeout,receiving=false,parts=[],count=0,tag="",total=0;
 const newPeer=()=>new Peer("misija-"+M.newKey()+M.newKey(),{secure:true,config:{iceServers:[{urls:"stun:stun.l.google.com:19302"}]}});
 function stop(){
   clearInterval(timer);clearTimeout(timeout);timer=null;
   const old=peer;peer=null;old?.destroy();frames=[];
 }
 addEventListener("pagehide",stop);
 const note=s=>el("shareNote").textContent=s;
 function display(url){
   startUrl=url;el("startLink").textContent=url;
   el("startQr").innerHTML=M.qrSvg(url,"L")
 }
 function reset(){
   stop();el("sequence").hidden=true;el("startQr").hidden=false;
   el("endLive").hidden=true;el("printStart").disabled=false;
   display(base()+"#file="+M.packageKey(game));note("Šis sākotnējais QR atver skeneri vai faila izvēli. Lai sūtītu karti uzreiz, spied “Kopīgot ar vienu QR”.")
 }
 function live(){
   reset();note("Savieno ar PeerJS…");
   const key=M.packageKey(game),data=JSON.stringify(game);
   let p,delivered=0;
   const fail=()=>{if(peer===p){reset();note("Tiešais savienojums neizdevās. Izmanto QR secību vai failu.")}};
   try{p=peer=newPeer()}catch{reset();note("Pārlūks neatbalsta tiešo savienojumu.");return}
   timeout=setTimeout(fail,18000);
   p.on("open",id=>{
     if(peer!==p)return;
     clearTimeout(timeout);display(base()+"#live="+id+"_"+key);
     el("endLive").hidden=false;el("printStart").disabled=true;
     note("Rādi šo QR dalībniekiem. Atstāj šo cilni atvērtu. Saņēmuši 0.")
   });
   p.on("connection",c=>{
     if(c.metadata!==key){c.close();return}
     c.on("open",()=>c.send(data));
     c.once("data",ok=>{if(peer===p&&ok==="OK")note("Tiešā pārsūtīšana aktīva. Saņēmuši "+(++delivered)+".");c.close()});
   });
   p.on("disconnected",fail);
   p.on("error",e=>{if(e.type==="webrtc"||e.type==="peer-unavailable")note("Vienai ierīcei neizdevās pieslēgties. Pamēģini QR secību.");else fail()});
 }
 function receive(id,key){
   const msg=s=>el("joinInfo").textContent=s;
   const fail=()=>{if(peer===p){stop();msg("Neizdevās saņemt spēli. Pārbaudi internetu un noskenē vēlreiz vai izmanto QR secību.")}};
   let p;
   try{p=peer=newPeer()}catch{msg("Izmanto QR secību vai failu.");return}
   msg("Saņem spēli no vadītāja…");
   timeout=setTimeout(fail,35000);
   p.on("error",fail);
   p.on("open",()=>{
     if(p!==peer)return;
     const c=p.connect(id,{reliable:true,metadata:key});
     c.on("error",fail);
     c.once("data",s=>{
       if(peer!==p)return;
       try{
         if(typeof s!=="string"||s.length>3000000)throw Error();
         storeGame(JSON.parse(s),key);clearTimeout(timeout);c.send("OK");
         setTimeout(resume,350)
       }catch{fail()}
     })
   })
 }
 function storeGame(g,key){
   if(!M.validGame(g)||g.v!==8||M.packageKey(g)!==key)throw Error();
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
   reset();
   const key=M.packageKey(game),packet=await M.pack(game);
   if(peer||el("tStart").classList.contains("hidden")||key!==M.packageKey(game))return;
   if(timer)clearInterval(timer);timer=null;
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
 if(el("live")){
   el("live").onclick=live;el("endLive").onclick=reset;
   el("multi").onclick=sequence;el("pauseSeq").onclick=play;
   el("frameNo").onfocus=()=>{if(timer)play()};
   el("frameNo").onchange=()=>draw(Math.max(0,Math.min(frames.length-1,Math.floor(+el("frameNo").value)-1)));
   el("nextFrame").onclick=()=>{if(timer)play();draw(frame+1)};
   el("endSeq").onclick=reset
 }
 return {stop,receive,scan,reset}
})();
