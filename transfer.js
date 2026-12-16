"use strict";
const Transfer=(()=>{
 const el=id=>document.getElementById(id);
 let peer,timer,frames=[],frame=0,timeout,receiving=false,parts=[],count=0,tag="",total=0;
 const newPeer=()=>new Peer("misija-"+M.newKey()+M.newKey(),{secure:true,config:{iceServers:[{urls:"stun:stun.l.google.com:19302"}]}});
 function stop(){
   sharing?.abort();sharing=null;
   clearInterval(timer);clearTimeout(timeout);timer=null;
   const old=peer;peer=null;old?.destroy();frames=[];
 }
 addEventListener("pagehide",stop);
 const note=s=>el("shareNote").textContent=s;
 function display(url){
   el("startQr").hidden=false;el("copyStart").disabled=false;startUrl=url;el("startLink").textContent=url;
   el("startQr").innerHTML=M.qrSvg(url,"L")
 }
 function reset(){
   stop();el("sequence").hidden=true;el("startQr").hidden=false;
   el("live").hidden=false;el("endLive").hidden=true;el("printStart").disabled=false;
   startUrl="";el("startLink").textContent="";el("startQr").replaceChildren();el("startQr").hidden=true;
   el("copyStart").disabled=el("printStart").disabled=true;
   note("Spied “Kopīgot ar vienu QR”, lai parādītu starta kodu.")
 }
 // Each scan requests its own encrypted response. The key stays in the QR fragment.
 let sharing=null;
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const bytes=n=>crypto.getRandomValues(new Uint8Array(n));
 async function address(secret,nonce=""){
   const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(secret+"."+nonce));
   return "https://ppng.io/"+M.b64e(new Uint8Array(digest))
 }
 async function channel(url,scope,ms,body,limit){
   const ac=new AbortController(),abort=()=>ac.abort();
   if(scope.signal.aborted)throw Error();
   scope.signal.addEventListener("abort",abort,{once:true});
   const t=setTimeout(abort,ms);
   try{
     const res=await fetch(url,{method:body?"POST":"GET",body,credentials:"omit",referrerPolicy:"no-referrer",signal:ac.signal,cache:"no-store"});
     if(!res.ok)throw Error();
     const reader=res.body.getReader(),out=new Uint8Array(limit);
     let size=0;
     while(true){
       const {done,value}=await reader.read();
       if(done)break;
       if(size+value.length>limit){abort();throw Error()}
       out.set(value,size);size+=value.length
     }
     return out.slice(0,size)
   }finally{clearTimeout(t);scope.signal.removeEventListener("abort",abort)}
 }
 async function share(){
   reset();const scope=sharing=new AbortController();
   try{
     const raw=bytes(32),secret=M.b64e(raw),path=await address(secret);
     const key=await crypto.subtle.importKey("raw",raw,"AES-GCM",false,["encrypt"]);
     const iv=bytes(12),data=new TextEncoder().encode(JSON.stringify(game));
     if(data.length>3000000)throw Error();
     const payload=new Blob([iv,await crypto.subtle.encrypt({name:"AES-GCM",iv},key,data)]);
     if(scope.signal.aborted)return;
     display(base()+"#send="+secret);
     el("live").hidden=true;el("endLive").hidden=false;el("printStart").disabled=true;
     let sent=0,active=0;
     const status=()=>{if(!scope.signal.aborted)note("Rādi QR un turi šo cilni atvērtu. Nosūtīts "+sent+" · pārsūta "+active+".")};
     async function reply(nonce){
       active++;status();
       try{
         const done=await channel(await address(secret,nonce),scope,32000,payload,4096);
         if(!new TextDecoder().decode(done).includes("receiver"))throw Error();
         sent++
       }catch{}finally{active--;status()}
     }
     status();
     while(!scope.signal.aborted){
       if(active>=5){await sleep(250);continue}
       const since=Date.now();
       try{
         const nonce=new TextDecoder().decode(await channel(path,scope,55000,undefined,64));
         if(/^[A-Za-z0-9_-]{22}$/.test(nonce))void reply(nonce)
       }catch{
         if(scope.signal.aborted)break;
         if(Date.now()-since<3000){note("Atjauno savienojumu… Ja tas neizdodas, izmanto QR secību.");await sleep(2500)}
       }
     }
   }catch{if(!scope.signal.aborted){reset();note("Nevarēja sagatavot pārsūtīšanu. Izmanto QR secību.")}}
 }
 async function download(secret){
   stop();
   const scope=sharing=new AbortController();
   const msg=s=>el("joinInfo").textContent=s;
   const until=Date.now()+55000;
   msg("Saņem spēli un karti… Atstāj lapu atvērtu.");
   try{
     const key=await crypto.subtle.importKey("raw",M.b64d(secret),"AES-GCM",false,["decrypt"]);
     const path=await address(secret);
     while(!scope.signal.aborted&&Date.now()<until){
       const nonce=M.b64e(bytes(16));
       let data;
       try{
         const ack=await channel(path,scope,8500,nonce,4096);
         if(!new TextDecoder().decode(ack).includes("receiver"))throw Error();
         data=await channel(await address(secret,nonce),scope,32000,undefined,3000028)
       }catch{await sleep(350+Math.random()*1100);continue}
       const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:data.slice(0,12)},key,data.slice(12));
       const g=JSON.parse(new TextDecoder().decode(plain));
       if(scope.signal.aborted)return;
       storeGame(g);resume();return
     }
   }catch{}
   if(!scope.signal.aborted)msg("Spēli neizdevās saņemt. Pārbaudi internetu un palūdz vadītājam atstāt starta QR atvērtu. Tad noskenē vēlreiz.")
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
   el("live").onclick=share;el("endLive").onclick=reset;
   el("multi").onclick=sequence;el("pauseSeq").onclick=play;
   el("frameNo").onfocus=()=>{if(timer)play()};
   el("frameNo").onchange=()=>draw(Math.max(0,Math.min(frames.length-1,Math.floor(+el("frameNo").value)-1)));
   el("nextFrame").onclick=()=>{if(timer)play();draw(frame+1)};
   el("endSeq").onclick=reset
 }
 return {stop,receive,scan,reset,download}
})();
