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
   if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type))throw Error();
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
   const type=String.fromCharCode(...a.slice(0,3))==="GIF"?"gif":a[0]===255&&a[1]===216&&a[2]===255?"jpeg":a[0]===137&&a[1]===80&&a[2]===78&&a[3]===71?"png":String.fromCharCode(...a.slice(8,12))==="WEBP"?"webp":"";
   if(!type)throw Error();
   const hash=M.b64e(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)));
   if(expected&&expected.hash!==hash)throw Error();
   const {src,w,h}=await convert(new Blob([bytes],{type:"image/"+type}));
   if(expected&&(expected.w!==w||expected.h!==h))throw Error();
   return {src,link:{url,hash,w,h}}
 }
 // Sites such as LOF allow image display but do not grant JavaScript access to pixels.
 const imageCache="cadet-misija-images-v1";
 const views=new Map();
 function valid(link){
   try{return link?.kind==="image"&&safe(link.url).href===link.url&&
     Number.isInteger(link.w)&&Number.isInteger(link.h)&&link.w>0&&link.h>0&&link.w*link.h<=64000000}
   catch{return false}
 }
 function probe(src){
   return new Promise((resolve,reject)=>{
     const img=new Image(),timer=setTimeout(()=>{img.removeAttribute("src");reject(Error())},20000);
     img.referrerPolicy="no-referrer";
     img.onload=()=>{clearTimeout(timer);resolve({w:img.naturalWidth,h:img.naturalHeight})};
     img.onerror=()=>{clearTimeout(timer);reject(Error())};
     img.src=src
   })
 }
 function key(link){return link.url+"|"+link.w+"x"+link.h}
 function src(g){return g.map==="external"?views.get(key(g.mapLink))||"":g.map}
 async function cachePath(link){
   const hash=M.b64e(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(key(link)))));
   return new URL("./__map_cache__/"+hash,location.href).href
 }
 async function cached(link){
   if(!valid(link)||!navigator.serviceWorker?.controller||!window.caches)return false;
   try{
     const path=await cachePath(link);
     const cache=await caches.open(imageCache);
     if(!await cache.match(path))return false;
     const size=await probe(path);
     if(size.w!==link.w||size.h!==link.h)return false;
     views.set(key(link),path);return true
   }catch{return false}
 }
 async function image(url,expected){
   const u=safe(url);
   if(u.origin===location.origin)throw Error();
   const {w,h}=await probe(u.href);
   const link={url:u.href,w,h,kind:"image"};
   if(!valid(link)||(expected&&(w!==expected.w||h!==expected.h)))throw Error();
   views.set(key(link),link.url);
   try{
     const path=await cachePath(link);
     const cache=await caches.open(imageCache);
     const res=await fetch(u,{mode:"no-cors",credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(20000)});
     if(res.type==="opaque"){
       await cache.put(path,res);
       await cached(link)
     }
   }catch{ /* The image may still be used online. */ }
   return {src:"external",link}
 }
 async function load(value){
   const urls=sources(value);
   for(const url of urls){
     if(/^https:\/\/(www\.)?lof\.lv\/uploads\/kartes\//i.test(url))return image(url);
     try{return await download(url)}catch(e){
       if(e instanceof TypeError){
         try{return await image(url)}catch{}
       }
     }
   }
   throw Error()
 }
 async function restore(link){
   if(!valid(link))return false;
   if(await cached(link))return true;
   if(!confirm("Ielādēt karti no "+safe(link.url).hostname+"? Vietne redzēs tavu IP adresi."))return false;
   await image(link.url,link);return true
 }
 async function receive(g){
   const link=g.mapLink,u=safe(link.url);
   if(!confirm("Lejupielādēt karti no "+u.hostname+"? Pakalpojums redzēs tavu IP adresi."))return false;
   if(link.kind==="image"){
     if(!valid(link))throw Error();
     await image(u.href,link);g.map="external";return true
   }
   const {src}=await download(u.href,link);
   g.map=src;delete g.mapLink;return true
 }
 return {convert,load,receive,valid,src,restore,cached}
})();
