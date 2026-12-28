'use strict';
// Shared by the TV notifier and the paired-computer installer.
(function(root){
 const repo='r0gu3ptm/Dinbox-TV-LG',id='uk.co.mihaipopa.app.dinboxguide',version='1.1.0';
 const valid=v=>typeof v==='string'&&/^(?:0|[1-9]\d{0,3})(?:\.(?:0|[1-9]\d{0,3})){2}$/.test(v);
 function newer(a,b){
   if(!valid(a)||!valid(b))return false;
   const x=a.split('.'),y=b.split('.');
   for(let i=0;i<3;i++)if(x[i]!==y[i])return +x[i]>+y[i];
   return false;
 }
 async function latest(){
   const control=new AbortController(),timer=setTimeout(()=>control.abort(),10000);
   try{
     const r=await fetch('https://api.github.com/repos/'+repo+'/releases/latest',{
       credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',signal:control.signal});
     if(!r.ok)throw Error('GitHub returned HTTP '+r.status);
     const data=await r.json(),tag=data.tag_name,v=String(tag).slice(1);
     if(data.draft||data.prerelease||!valid(v)||tag!=='v'+v)throw Error('Invalid release');
     const file=id+'_'+v+'_all.ipk';
     const url='https://github.com/'+repo+'/releases/download/'+tag+'/'+file;
     const asset=data.assets.find(x=>x.name===file&&x.browser_download_url===url&&x.state==='uploaded');
     if(!asset||!/^sha256:[a-f0-9]{64}$/.test(asset.digest)||!Number.isSafeInteger(asset.size)||
        asset.size<1||asset.size>100*1024*1024)throw Error('Release package or checksum missing');
     return {version:v,file,url,size:asset.size,hash:asset.digest.slice(7)};
   }finally{clearTimeout(timer);}
 }
 root.GuideRelease={version,repo,id,latest,newer,valid};
})(typeof window==='undefined'?module.exports:window);
