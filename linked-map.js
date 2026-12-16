"use strict";
// Keep the editor's local JPEG. The start QR carries the public source and fingerprint.
const LinkedMap=(()=>{
 function safe(value){
   const u=new URL(value);
   if(u.protocol!=="https:"||u.username||u.password||u.href.length>1600||u.port||
      /(^localhost$|\.localhost$|\.local$|^\[|^\d+\.\d+\.\d+\.\d+$)/i.test(u.hostname))throw Error();
   u.hash="";return u
 }
 function sources(value){
   const u=safe(value);
   if(u.hostname==="drive.google.com"){
     const id=u.pathname.match(/\/file\/d\/([\w-]+)/)?.[1]||u.searchParams.get("id");
     if(!id||!/^[-\w]{8,160}$/.test(id))throw Error();
     const key=u.searchParams.get("resourcekey"),q=key?"&resourcekey="+encodeURIComponent(key):"";
     return ["https://drive.usercontent.google.com/download?export=download&id="+id+q,
       "https://lh3.googleusercontent.com/d/"+id+"=w3200",
       "https://drive.google.com/thumbnail?sz=w3200&id="+id+q]
   }
   if(["www.dropbox.com","dropbox.com"].includes(u.hostname)){
     u.hostname="dl.dropboxusercontent.com";u.searchParams.delete("dl");u.searchParams.delete("raw")
   }
   return [u.href]
 }
 async function convert(file){
   if(!/^image\/(png|jpeg|webp)$/.test(file.type))throw Error();
   const img=await createImageBitmap(file),c=document.createElement("canvas");
   const ratio=Math.min(1,3200/Math.max(img.width,img.height));
   c.width=Math.round(img.width*ratio);c.height=Math.round(img.height*ratio);
   const ctx=c.getContext("2d");ctx.fillStyle="white";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);img.close();
   let src;for(let q=.92;q>.3;q-=.08){src=c.toDataURL("image/jpeg",q);if(src.length<1450000)break}
   if(src.length>=1450000||!c.width||!c.height)throw Error();
   return {src,w:c.width,h:c.height}
 }
 async function download(url,expected){
   const limit=20*1024*1024;
   const res=await fetch(safe(url),{mode:"cors",credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(20000)});
   if(!res.ok||Number(res.headers.get("content-length"))>limit)throw Error();
   const reader=res.body.getReader(),parts=[];let size=0;
   while(true){
     const {done,value}=await reader.read();if(done)break;
     size+=value.length;if(size>limit){await reader.cancel();throw Error()}
     parts.push(value)
   }
   const bytes=await new Blob(parts).arrayBuffer(),a=new Uint8Array(bytes);
   const type=a[0]===255&&a[1]===216&&a[2]===255?"jpeg":a[0]===137&&a[1]===80&&a[2]===78&&a[3]===71?"png":String.fromCharCode(...a.slice(8,12))==="WEBP"?"webp":"";
   if(!type)throw Error();
   const hash=M.b64e(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)));
   if(expected&&expected.hash!==hash)throw Error();
   const {src,w,h}=await convert(new Blob([bytes],{type:"image/"+type}));
   if(expected&&(expected.w!==w||expected.h!==h))throw Error();
   return {src,link:{url,hash,w,h}}
 }
 async function load(value){
   for(const url of sources(value)){
     try{return await download(url)}catch{}
   }
   throw Error()
 }
 async function receive(g){
   const link=g.mapLink,u=safe(link.url);
   if(!confirm("Lejupielādēt karti no "+u.hostname+"? Pakalpojums redzēs tavu IP adresi. Karte saglabāsies šajā pārlūkā."))return false;
   const {src}=await download(u.href,link);
   g.map=src;delete g.mapLink;return true
 }
 return {convert,load,receive}
})();
