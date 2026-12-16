"use strict";
const Hosted=(()=>{
 const el=id=>document.getElementById(id);
 const encode=s=>M.b64e(new TextEncoder().encode(s));
 const decode=s=>new TextDecoder().decode(M.b64d(s));
 const ref=()=> "misija_hosted_"+M.packageKey(game);
 function fileURL(value){
   const u=new URL(value);
   if(u.protocol!=="https:"||u.username||u.password||u.hash||u.href.length>900)throw Error();
   return u
 }
 function key(raw){return crypto.subtle.importKey("raw",raw,"AES-GCM",false,["encrypt","decrypt"])}
 async function open(url,raw){
   const r=await fetch(url,{credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",signal:AbortSignal.timeout(30000)});
   if(!r.ok||Number(r.headers.get("content-length"))>3000028)throw Error();
   const a=new Uint8Array(3000028),reader=r.body.getReader();
   let n=0;
   while(true){
     const {done,value}=await reader.read();if(done)break;
     if(n+value.length>a.length){await reader.cancel();throw Error()}
     a.set(value,n);n+=value.length
   }
   const data=await crypto.subtle.decrypt({name:"AES-GCM",iv:a.slice(0,12)},await key(raw),a.slice(12,n));
   const g=JSON.parse(new TextDecoder().decode(data));
   if(g.v!==8||!M.validGame(g))throw Error();
   return g
 }
 async function receive(token){
   const msg=el("joinInfo");
   try{
     const [secret,path]=[token.slice(0,43),token.slice(43)];
     const url=fileURL(decode(path));
     if(!confirm("Lejupielādēt šifrētu distanci no "+url.hostname+"? Turpini, ja uzticies vadītājam.")){msg.textContent="Lejupielāde atcelta.";return}
     msg.textContent="Lejupielādē un atšifrē karti…";
     const g=await open(url,M.b64d(secret));
     g.phone=M.phone(g.phone);localStorage.setItem("misija_game",JSON.stringify(g));
     location.replace(location.pathname+"#resume")
   }catch{msg.textContent="Neizdevās atvērt karti. Pārbaudi internetu un palūdz vadītājam pārbaudīt saiti."}
 }
 function init(){
   el("hosting").open=false;
   const state=JSON.parse(localStorage.getItem(ref())||"{}");
   el("webUrl").value=state.url||"";
   el("webInfo").textContent=state.secret?"Šai versijai šifrētais fails jau sagatavots.":"";
   el("verifyWeb").disabled=!state.secret
 }
 if(el("hosting")){
   el("makeFile").onclick=async()=>{
     const store=ref();
     try{
       const bytes=new TextEncoder().encode(JSON.stringify(game));
       if(bytes.length>3000000)throw Error();
       const raw=crypto.getRandomValues(new Uint8Array(32)),iv=crypto.getRandomValues(new Uint8Array(12));
       const cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv},await key(raw),bytes);
       if(store!==ref())return;
       const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([iv,cipher],{type:"application/octet-stream"}));
       a.download="misija-"+M.packageKey(game)+"-"+M.b64e(iv)+".bin";
       localStorage.setItem(store,JSON.stringify({secret:M.b64e(raw)}));
       a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
       el("verifyWeb").disabled=false;el("webUrl").value="";el("webInfo").textContent="Augšupielādē šo .bin failu un ievieto tā tiešo HTTPS saiti."
     }catch{el("webInfo").textContent="Neizdevās šifrēt failu. Izvēlies mazāku karti."}
   };
   el("verifyWeb").onclick=async()=>{
     const store=ref(),state=JSON.parse(localStorage.getItem(store)||"{}");
     el("webInfo").textContent="Pārbauda saiti un karti…";
     try{
       const url=fileURL(el("webUrl").value.trim()),g=await open(url,M.b64d(state.secret));
       if(store!==ref()||M.packageKey(g)!==M.packageKey(game)||el("tStart").classList.contains("hidden"))throw Error();
       const link=base()+"#web="+state.secret+encode(url.href);
       const svg=M.qrSvg(link,"L");
       Transfer.reset();startUrl=link;el("startLink").textContent=link;el("startQr").innerHTML=svg;
       el("startQr").hidden=el("printStart").disabled=el("copyStart").disabled=false;
       localStorage.setItem(store,JSON.stringify({...state,url:url.href}));
       el("shareNote").textContent="Interneta QR gatavs. Saglabā saiti vai izdrukā QR. Vari aizvērt paneli.";
       el("webInfo").textContent="✓ Fails ir pieejams un atbilst šai distancei."
     }catch{el("webInfo").textContent="Pārbaudi tiešo HTTPS saiti bez pāradresācijas, CORS atļauju un faila versiju."}
   }
 }
 return {init,receive}
})();
