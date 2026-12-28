'use strict';
// Only an encrypted session goes into localStorage. The non-exportable key stays
// in this installation's IndexedDB. Never substitute plaintext on older TVs.
window.GuideSession=(()=>{
 const name='guideSessionV1';
 function forget(){
   try{localStorage.removeItem(name);return true;}catch(_){return false;}
 }
 async function key(create){
   const store=await new Promise((resolve,reject)=>{
     const req=indexedDB.open('guideKeys',1);
     req.onupgradeneeded=()=>req.result.createObjectStore('keys');
     req.onsuccess=()=>resolve(req.result);
     req.onerror=req.onblocked=()=>reject(Error());
   });
   try{
     function use(op){
       return new Promise((resolve,reject)=>{
         const tx=store.transaction('keys','readwrite'),req=op(tx.objectStore('keys'));
         tx.oncomplete=()=>resolve(req.result);
         tx.onabort=()=>reject(Error());
       });
     }
     const saved=await use(s=>s.get(name));
     if(saved||!create)return saved;
     const k=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
     await use(s=>s.add(k,name));
     return k;
   }finally{store.close();}
 }
 const encode=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes)));
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const options=(iv,id)=>({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(id)});
 async function save(id,session,auth,valid){
   const iv=crypto.getRandomValues(new Uint8Array(12));
   const data=new TextEncoder().encode(JSON.stringify({session,auth}));
   const encrypted=await crypto.subtle.encrypt(options(iv,id),await key(true),data);
   if(valid())localStorage.setItem(name,encode(iv)+'.'+encode(encrypted));
 }
 async function read(id){
   let stored;
   try{
     stored=localStorage.getItem(name);
     if(!stored)return null;
     const [iv,data]=stored.split('.').map(decode);
     const raw=await crypto.subtle.decrypt(options(iv,id),await key(false),data);
     const value=JSON.parse(new TextDecoder().decode(raw));
     if(Number.isInteger(value.session)&&typeof value.auth==='string'&&value.auth)return value;
   }catch(_){}
   if(stored)forget();
   return null;
 }
 return {save,read,forget};
})();
