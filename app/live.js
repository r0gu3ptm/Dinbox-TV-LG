'use strict';
// Keep one decoder running across archive updates. All positions outside the media
// element use broadcast timestamps, including selections made during a pause.
window.LiveTV=function({db,logo,time,adjacentChannel,returnToGuide}){
 const {t}=GuideLanguage;
 const $=id=>document.getElementById(id);
 const root=$('live'),overlay=$('overlay'),picture=$('picture');
 let channel=null,video=null,sequence=0,hideTimer,loadTimer,infoTimer,toastTimer,seekTimer;
 let slot=null,recording=false,base=0,hold=null,preview=null,prepared=null,lastRequest=null;
 let catalogue=null,check=null,op=0,pausedAt=0;
 let feed=null,lead=0,tuneCount=0;
 let permit=null,startupFailed=null;
 const allowed=new WeakSet(); // Cleared with the channel list on sign-out.
 const mode=()=>root.dataset.mode;
 const limit=p=>Math.min(db.now(),p.end);
 function livePoint(){
   const now=db.now();
   if(!video)return now;
   try{
     const stamp=video.getStartDate&&Number(video.getStartDate())/1000+video.currentTime;
     if(Number.isFinite(stamp)&&stamp<=now&&stamp>=now-120)return stamp;
     const ranges=video.seekable;
     if(ranges.length&&(!Number.isFinite(video.duration)||video.duration>120)){
       const lag=ranges.end(ranges.length-1)-video.currentTime;
       if(lag>=1&&lag<90)return now-lag;
     }
   }catch(_){}
   return now;
 }
 function point(){
   if(hold!==null)return hold;
   if(!recording)return livePoint();
   return Math.min(limit(slot),base+Math.max(0,(video?video.currentTime:0)-lead));
 }
 function stamp(t){return time(t)+':'+('0'+Math.floor(t)%60).slice(-2);}
 function refresh(){
   if(!channel)return;
   const now=db.now(),pos=preview!==null?preview:point();
   const cur=slot||channel.shows.find(p=>p.start<=now&&p.end>now);
   const next=channel.shows.find(p=>p.start>now);
   const frozen=hold!==null;
   $('channelName').textContent=channel.num+'   '+channel.name;
   $('nowTitle').textContent=cur?cur.title:t('Live broadcast');
   $('airTime').textContent=cur?time(cur.start)+' – '+time(cur.end):'';
   $('later').hidden=!next||recording;
   $('nextTitle').textContent=next?time(next.start)+'   '+next.title:'';
   $('kind').textContent=t(frozen?'PAUSED':recording?(cur.end<=now?'ARCHIVE':'REPLAY'):'LIVE');
   $('toggle').textContent=t(frozen?'Resume':'Pause');
   const ready=['playing','paused'].includes(mode());
   $('toggle').disabled=!ready;
   $('begin').disabled=$('earlier').disabled=!ready;
   $('later30').disabled=!ready||(!recording&&!frozen&&preview===null);
   $('goLive').disabled=!recording&&!frozen&&mode()==='playing'&&preview===null;
   $('rail').style.visibility=cur?'visible':'hidden';
   if(cur){
     const end=limit(cur);
     $('startMark').textContent=time(cur.start);
     $('endMark').textContent=cur.end<=now?time(end):t('Live');
     $('elapsed').style.width=Math.max(0,Math.min(100,100*(pos-cur.start)/Math.max(1,end-cur.start)))+'%';
     $('position').textContent=stamp(pos)+(cur.end>now&&(recording||frozen||preview!==null)?'   ·   '+t('{0}s behind live',Math.max(0,Math.round(now-pos))):'');
   }
   root.dataset.source=recording?'archive':'live';
   root.dataset.position=String(Math.floor(pos));
   root.dataset.available=slot?'yes':catalogue?'no':'checking';
   root.dataset.prepared=prepared?'yes':'no';
   root.dataset.offset=String(Math.round(pos-(slot?slot.start:pos)));
 }
 function show(){
   clearTimeout(hideTimer);overlay.hidden=false;refresh();
   if(mode()==='playing'&&preview===null)hideTimer=setTimeout(()=>{overlay.hidden=true;},4500);
 }
 function notice(state,text){
   clearTimeout(toastTimer);root.dataset.mode=state;
   $('failedHD').hidden=$('consentHD').hidden=true;
   $('message').textContent=t(text);$('notice').hidden=!text;
   $('again').hidden=state!=='failed'&&state!=='blocked';
   $('again').textContent=t(state==='blocked'?'Play':'Try again');
   show();
 }
 function offerHD(button){
   const hd=db.matchingHD(channel);
   if(!hd)return;
   button.textContent=t('Same listing on {0}  →',hd.name);
   button.hidden=false;
   button.onclick=()=>{
     if(button.hidden)return;
     if(db.matchingHD(channel)===hd)tune(hd);
     else{button.hidden=true;$(permit?'declineHttp':'again').focus();}
   };
 }
 function toast(text){
   notice(mode(),text);toastTimer=setTimeout(()=>{$('notice').hidden=true;},3000);
 }
 function release(){
   permit=startupFailed=null;$('permission').hidden=$('quality').hidden=true;
   clearTimeout(loadTimer);clearTimeout(hideTimer);clearTimeout(toastTimer);
   clearTimeout(seekTimer);clearInterval(infoTimer);op++;
   const old=video;video=null;
   if(feed){feed.close();feed=null;}
   lead=0;
   if(old){old.pause();old.removeAttribute('src');old.load();old.remove();}
   hold=null;prepared=null;preview=null;check=null;
 }
 function close(silent=false){
   if(!channel)return;
   sequence++;channel=null;release();slot=catalogue=lastRequest=null;
   root.hidden=true;root.dataset.mode='closed';
   $('channelName').textContent=$('nextTitle').textContent=$('nowTitle').textContent='';
   $('liveLogo').removeAttribute('src');
   if(!silent)returnToGuide();
 }
 function fail(text){
   sequence++;release();notice('failed',text);$('again').focus();
   if(!recording)offerHD($('failedHD'));
 }
 function deadline(){
   clearTimeout(loadTimer);loadTimer=setTimeout(()=>{
     if(startupFailed){startupFailed('timeout');return;}
     if(!recording&&mode()==='loading'&&/(?:4K|\bUHD)\b/i.test(channel.name)){
       fail('The 4K stream did not start. Check the connection and whether this TV can decode 2160p video.');
     }else fail('The stream is taking too long to respond.');
   },startupFailed?12000:25000);
 }
 function play(){
   if(!video)return;
   const v=video;
   notice('loading',recording?'Starting replay…':v.src.startsWith('http:')?'Starting 4K over HTTP…':'Starting live TV…');deadline();root.focus();
   const started=v.play();
   if(started&&started.catch)started.catch(e=>{
     if(video!==v)return;
     if(e.name==='NotAllowedError'){
       clearTimeout(loadTimer);notice('blocked','Press OK to start playback.');$('again').focus();
     }else if(e.name!=='AbortError'){
       if(startupFailed&&e.name==='NotSupportedError')startupFailed('unsupported');
       else fail('The TV could not start this stream.');
     }
   });
 }
 async function findRecording(at){
   if(slot&&at>=slot.start&&at<slot.end)return slot;
   const seq=sequence;
   const pick=()=>catalogue&&catalogue.find(p=>p.start<=at&&p.end>at);
   if(!pick()){
     if(!check)check=db.archive(channel).catch(()=>null);
     const result=await check;
     if(seq!==sequence)return null;
     catalogue=result||[];check=null;
   }
   return pick()||null;
 }
 async function tune(c,item=null,position=0,link=null,nativeReason=''){
   if(!c||c.locked)return;
   const request=++sequence;
   release();channel=c;slot=item;recording=!!item;base=Math.floor(position);
   lastRequest={c,item,position:base};catalogue=null;
   const stats={engine:'native',tune:++tuneCount,waits:0,stalls:0,longestMs:0,restarts:0,skips:0,fallback:nativeReason};
   let tick=0,sample=0,hasPlayed=false,waiting=false;
   const publish=()=>{root.dataset.health=JSON.stringify(stats);};
   publish();
   root.hidden=false;root.focus();
   const icon=logo(c.name);$('liveLogo').hidden=!icon;
   if(icon)$('liveLogo').src='logos/'+icon;
   notice('connecting',recording?'Opening recording…':t('Connecting to {0}…',c.name));
   try{
     const route=!recording&&!link?await db.live(c):null;
     const url=link||(recording?await db.recording(c,item,base):route.secure);
     if(sequence!==request)return;
     stats.transport=url.startsWith('http:')?'HTTP':'HTTPS';
     stats.canFallback=!!(route&&route.fallback);
     publish();
     if(route&&route.fallback){
       startupFailed=reason=>{
         if(request!==sequence||hasPlayed)return;
         release();
         const start=()=>{
           if(sequence!==request)return;
           allowed.add(c);
           tune(c,null,0,route.fallback,'https-'+reason);
         };
         if(allowed.has(c)){start();return;}
         permit=start;notice('consent','');overlay.hidden=true;
         offerHD($('consentHD'));
         $('permission').hidden=false;$('declineHttp').focus();
       };
     }
     const v=document.createElement('video');
     video=v;v.id='stream';v.playsInline=true;v.preload='auto';
     function on(name,fn){v.addEventListener(name,()=>{if(video===v&&sequence===request)fn();});}
     function samplePlayback(){
       const t=performance.now(),pos=v.currentTime;
       if(!tick||v.paused||hold!==null||v.seeking){
         tick=t;sample=pos;return;
       }
       if(pos>sample+0.02){
         if(pos-sample>(t-tick)/1000+0.8)stats.skips++;
         tick=t;sample=pos;waiting=false;
       }else{
         if(pos<sample-0.5){stats.restarts++;tick=t;sample=pos;}
         if(t-tick>750&&!waiting){stats.stalls++;waiting=true;}
         if(waiting)stats.longestMs=Math.max(stats.longestMs,Math.round(t-tick));
       }
       publish();
     }
     on('playing',()=>{
       if(hold!==null){v.pause();return;}
       startupFailed=null;
       const badge=$('quality');
       badge.hidden=stats.transport!=='HTTP'&&!/(?:4K|\bUHD)\b/i.test(c.name);
       badge.textContent=(v.videoWidth?v.videoWidth+' × '+v.videoHeight+'   ·   ':'')+stats.transport;
       hasPlayed=true;tick=performance.now();sample=v.currentTime;waiting=false;
       clearTimeout(loadTimer);notice('playing','');
       clearInterval(infoTimer);infoTimer=setInterval(()=>{
         samplePlayback();
         if(!recording&&slot&&slot.end<=db.now())slot=null;
         refresh();
       },250);
     });
     on('waiting',()=>{if(mode()==='playing'){if(hasPlayed){stats.waits++;publish();}notice('buffering','Buffering…');deadline();}});
     on('ended',()=>{
       if(!recording){fail('The live stream ended.');return;}
       const last=point();
       if(item.end>db.now()&&last<db.now()-12&&last>base+4)tune(c,item,last);
       else if(item.end>db.now())tune(c);
       else close();
     });
     on('error',()=>{
       const code=v.error&&v.error.code;
       stats.mediaError=code;publish();
       if(startupFailed&&(code===2||code===4)){startupFailed('media-'+code);return;}
       if((code===3||code===4)&&/(?:4K|\bUHD)\b/i.test(c.name)){
         fail('This 4K stream could not play on this TV. Try an HD channel in the guide.');return;
       }
       fail(({2:'The connection to the channel was lost.',3:'The TV could not decode this stream.',4:'The stream is unavailable or unsupported on this TV.'})[code]||'Could not play this channel.');
     });
     picture.appendChild(v);
     if(recording&&item.end>db.now()&&!nativeReason&&window.ContinuousTV&&window.Hls&&Hls.isSupported()&&
        /\.m3u8(?:[?#]|$)/i.test(url)){
       notice('loading','Preparing replay…');deadline();
       feed=ContinuousTV.start({video:v,url,base,end:item.end,now:db.now,
         renew:at=>db.recording(c,item,at),
         report:data=>{if(v===video){Object.assign(stats,data);publish();}},
         ready:shift=>{if(v===video){lead=shift;play();}},
         fallback:(reason,elapsed)=>{
           if(v!==video||request!==sequence)return;
           const where=Math.min(item.end-1,base+Math.floor(elapsed));
           tune(c,item,where,where===base?url:null,reason);
         }
       });
     }else{v.src=url;play();}
     if(!recording)findRecording(db.now()).then(p=>{
       if(request===sequence&&!recording&&hold===null){slot=p;refresh();}
     });
   }catch(e){if(request===sequence)fail(e.localized?e.localized():'Unable to open this channel.');}
 }
 // Request the recording as soon as live TV pauses. Hold the current picture
 // until Resume so that the TV never has to decode two streams simultaneously.
 async function prepare(at){
   const token=++op;
   prepared=null;hold=at;pausedAt=Date.now();
   notice('preparing','Preparing recording…');
   try{
     const p=await findRecording(at);
     if(token!==op)return;
     if(!p)throw new Error();
     const link=await db.recording(channel,p,at);
     if(token!==op)return;
     slot=p;prepared={link,at,p};notice('paused','');
   }catch(e){
     if(token!==op)return;
     hold=null;prepared=null;play();
     toast(e.localized?e.localized():'Pause is unavailable for this programme.');
   }
 }
 function pause(){
   if(mode()!=='playing'||!video)return;
   const at=point();
   clearTimeout(seekTimer);preview=null;
   video.pause();
   if(!recording)prepare(Math.floor(at));
   else{hold=at;pausedAt=Date.now();notice('paused','');}
 }
 function resume(){
   if(mode()!=='paused'||!video)return;
   clearTimeout(seekTimer);
   if(preview!==null){const at=preview;preview=null;seek(at,true);return;}
   if(prepared){
     const {link,at,p}=prepared;
     tune(channel,p,at,Date.now()-pausedAt<60000?link:null);
   }else if(recording&&Date.now()-pausedAt>=60000)tune(channel,slot,hold);
   else{hold=null;play();}
 }
 async function seek(target,forcePlay=false){
   if(mode()!=='playing'&&mode()!=='paused')return;
   const token=++op,here=point(),paused=hold!==null&&!forcePlay;
   const p=recording?slot:await findRecording(here);
   if(op!==token)return;
   if(!p){toast('No Dinbox recording for this programme.');return;}
   slot=p;
   const end=limit(p);
   if(target>=end&&p.end>db.now()){tune(channel);return;}
   const at=Math.floor(Math.max(p.start,Math.min(target,end-1)));
   if(paused){prepare(at);return;}
   // A time-based link is valid even when the TV's native buffer has rolled on.
   tune(channel,p,at);
 }
 function jump(delta){
   if(!['paused','playing'].includes(mode()))return;
   const here=preview!==null?preview:point(),p=slot||channel.shows.find(t=>t.start<=here&&here<t.end);
   const end=p?limit(p):db.now();
   const start=p?p.start:0;
   preview=Math.max(start,Math.min(end,here+delta));
   clearTimeout(seekTimer);show();
   seekTimer=setTimeout(()=>{const at=preview;preview=null;seek(at);},550);
 }
 function toggle(){if(mode()==='paused')resume();else pause();}
 function ok(){
   if(mode()==='failed'&&lastRequest)tune(lastRequest.c,lastRequest.item,lastRequest.position);
   else if(mode()==='blocked')play();
   else if(mode()==='paused')resume();
   else if(mode()==='playing'&&!overlay.hidden)overlay.hidden=true;
   else show();
 }
 function zap(step){
   if(!channel||permit||!adjacentChannel)return;
   const next=adjacentChannel(channel,step);
   if(next)tune(next);
   else if(mode()==='playing'||mode()==='paused')toast('No other unlocked channel in this category.');
 }
 // webOS reserves CH +/- on LG remotes. Green and Yellow also work in 5-way mode.
 let wheelAt=-Infinity;
 root.addEventListener('wheel',e=>{
   if(!e.deltaY||permit||!channel)return;
   e.preventDefault();
   const now=performance.now();
   if(now-wheelAt<350)return;
   wheelAt=now;zap(e.deltaY<0?1:-1);
 },{passive:false});
 $('prevChannel').onclick=()=>zap(-1);
 $('nextChannel').onclick=()=>zap(1);
 function key(k,repeat){
   if(permit||mode()==='failed'){
     const option=$(permit?'consentHD':'failedHD');
     if(!option.hidden){
       if(k===40){option.focus();return;}
       if(k===38){$(permit?'declineHttp':'again').focus();return;}
       if(k===13&&document.activeElement===option){if(!repeat)option.click();return;}
     }
   }
   if(permit){
     if(k===461||k===27||k===413)close();
     else if(k===37||k===39)$(k===37?'declineHttp':'allowHttp').focus();
     else if(k===13&&!repeat){if(document.activeElement===$('allowHttp'))permit();else close();}
     return;
   }
   if(k===461||k===27||k===413)close();
   else if(k===37||k===412)jump(-30);
   else if(k===39||k===417)jump(30);
   else if(repeat)return;
   else if(k===404||k===428||k===34)zap(-1);
   else if(k===405||k===427||k===33)zap(1);
   else if(k===19||k===10252||k===32||k===40)toggle();
   else if(k===415){if(mode()==='blocked')play();else resume();}
   else if(k===403||k===38)tune(channel);
   else if(k===406||k===36)seek(0);
   else if(k===13)ok();
   else show();
 }
 $('allowHttp').onclick=()=>{if(permit)permit();};$('declineHttp').onclick=()=>close();
 $('back').onclick=()=>close();$('again').onclick=ok;picture.onclick=()=>{if(!permit)ok();};
 $('toggle').onclick=toggle;$('earlier').onclick=()=>jump(-30);$('later30').onclick=()=>jump(30);
 $('begin').onclick=()=>seek(0);$('goLive').onclick=()=>tune(channel);
 $('rail').onclick=e=>{
   const p=slot||channel.shows.find(t=>t.start<=db.now()&&db.now()<t.end);
   if(!p)return;
   const r=$('progress').getBoundingClientRect();
   const f=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));
   clearTimeout(seekTimer);preview=null;seek(p.start+(limit(p)-p.start)*f);
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)close();});
 return {tune,key,close,active:()=>channel!==null};
};
