'use strict';
// A time-shifted recording is often delivered as a succession of finite HLS
// snapshots. Only publish an append-only timeline to the decoder. Keep signed
// transport URLs in memory and do not expose them through diagnostics.
(function(global){
  function invalid(reason){throw Object.assign(new Error('Archive unavailable'),{reason});}
  function secure(url,base){
    const u=new URL(url,base);
    if(u.protocol!=='https:'||u.username||u.password)invalid('transport');
    return u.href;
  }
  function parse(text,base){
    if(!/^#EXTM3U/.test(text.trim()))invalid('playlist');
    if(/^#EXT-X-(?:KEY|MAP|DISCONTINUITY|BYTERANGE|GAP|I-FRAMES-ONLY|PART|SKIP|SESSION-KEY)[:,\s]/m.test(text))
      invalid('format');
    const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    const variants=[],parts=[];
    let variant=false,duration=0,utc=null;
    for(const l of lines){
      if(l.startsWith('#EXT-X-STREAM-INF:')){
        if(/(?:AUDIO|VIDEO)=/.test(l))invalid('separate-tracks');
        variant=true;
      }else if(l.startsWith('#EXTINF:')){
        duration=Number(l.slice(8).split(',')[0]);
        if(!(duration>0&&duration<=20))invalid('duration');
      }else if(l.startsWith('#EXT-X-PROGRAM-DATE-TIME:')){
        const t=Date.parse(l.slice(l.indexOf(':')+1));
        if(!Number.isFinite(t))invalid('date');
        if(utc!==null&&Math.abs(t-utc)>250)invalid('time-gap');
        utc=t;
      }else if(l[0]!=='#'){
        const url=secure(l,base);
        if(variant){variants.push(url);variant=false;continue;}
        if(!duration)invalid('media');
        parts.push({url,duration,utc});
        if(utc!==null)utc+=Math.round(duration*1000);
        duration=0;
      }
    }
    if(variants.length){
      if(variants.length!==1||parts.length)invalid('variants');
      return {variant:variants[0]};
    }
    if(!parts.length)invalid('empty');
    return {parts};
  }

  function match(a,b){
    if(!a||!b||Math.abs(a.duration-b.duration)>0.05)return false;
    if(a.utc!==null&&b.utc!==null)return Math.abs(a.utc-b.utc)<150;
    return a.url===b.url;
  }
  class Timeline{
    constructor(){this.parts=[];this.seconds=0;this.done=false;this.target=0;}
    append(incoming,done=false){
      const old=this.parts;
      let first=0;
      if(old.length){
        const tail=old[old.length-1];
        const at=incoming.findIndex(p=>match(tail,p));
        if(at<0)return false;
        for(let n=0;n<Math.min(at+1,old.length);n++){
          if(!match(old[old.length-1-n],incoming[at-n]))return false;
        }
        first=at+1;
      }
      // The last fragment can still be growing. Wait for its successor.
      const last=done?incoming.length:incoming.length-1;
      if(!this.target)this.target=Math.ceil(Math.max(...incoming.map(p=>p.duration)));
      for(let i=first;i<last;i++){
        const p=incoming[i];
        if(Math.round(p.duration)>this.target)return false;
        old.push({...p,from:this.seconds});
        this.seconds+=p.duration;
      }
      if(done&&old.length)this.done=true;
      return true;
    }
    render(){
      const lines=['#EXTM3U','#EXT-X-VERSION:3','#EXT-X-PLAYLIST-TYPE:EVENT',
        '#EXT-X-TARGETDURATION:'+this.target,'#EXT-X-MEDIA-SEQUENCE:0'];
      for(const p of this.parts)lines.push('#EXTINF:'+p.duration.toFixed(3)+',',p.url);
      if(this.done)lines.push('#EXT-X-ENDLIST');
      return lines.join('\n')+'\n';
    }
  }
  if(typeof module!=='undefined'&&module.exports){module.exports={Timeline,parse};return;}

  function start({video,url,base,end,now,renew,report,ready,fallback}){
    const H=global.Hls;
    const line=new Timeline(), requests=new Set();
    let player=null,dead=false,media='',clock=0,started=false,refreshing=false,timer=null;
    let attempts=0,unchanged=0,updates=0,edge=0,shift=0,initial=0;
    const stats={engine:'growing',updates:0,segments:0,firstEnd:0,bufferedTo:0,errors:0,edge:0,joins:0};
    function publish(){if(!dead)report({...stats});}
    function close(){
      if(dead)return;dead=true;clearTimeout(timer);
      for(const req of requests)req.abort();
      if(player)player.destroy();
    }
    function stop(reason){
      if(dead)return;
      const elapsed=started?Math.max(0,video.currentTime-shift):0;
      close();fallback(reason,elapsed);
    }
    async function get(href){
      if(dead)invalid('closed');
      const controller=new AbortController();
      requests.add(controller);
      const timeout=setTimeout(()=>controller.abort(),6000);
      try{
        const res=await fetch(secure(href),{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal});
        if(!res.ok)invalid('playlist-'+res.status);
        const body=await res.text();
        if(body.length>2000000)invalid('oversize');
        return {href:secure(res.url||href),...parse(body,res.url||href)};
      }finally{clearTimeout(timeout);requests.delete(controller);}
    }
    async function read(href){
      let data=await get(href);
      if(data.variant)data=await get(data.variant);
      if(!data.parts)invalid('variant');
      return data;
    }
    function ingest(data){
      const list=data.parts;
      const before=line.seconds;
      if(!before&&list[0].utc!=null){
        const lead=base-list[0].utc/1000;
        if(lead>=0&&lead<list[0].duration+1)shift=lead;
      }
      const done=now()>=end+line.target+4;
      if(!line.append(list,done))invalid('overlap');
      media=data.href;
      if(line.seconds>before){
        if(!edge){
          edge=list.reduce((s,p)=>s+p.duration,0);
          initial=edge;stats.firstEnd=+initial.toFixed(2);
        }else{updates++;stats.updates=updates;}
        unchanged=0;
      }else unchanged++;
      stats.edge=Math.round(line.seconds*100)/100;stats.segments=line.parts.length;
      publish();
    }
    // Refresh snapshots independently of HLS.js. Its playlist loader sees the
    // latest committed timeline immediately, including during an upstream retry.
    async function pump(){
      if(dead||line.done||refreshing)return;
      refreshing=true;
      try{
        const ahead=line.seconds-video.currentTime;
        if(!started||ahead<60){
          let data;
          if(unchanged>=3||attempts>=2){
            // New URL for an overlapping window if the original snapshot is fixed.
            const overlap=Math.max(base,Math.floor(base-shift+line.seconds-30));
            data=await read(await renew(overlap));
            unchanged=0;
          }else data=await read(media||url);
          if(dead)return;
          ingest(data);attempts=0;
          if(!player&&line.parts.length&&line.seconds-shift>=Math.min(8,line.target*1.5))mount();
          if(!player&&Date.now()-clock>14500)invalid('too-short');
          if(started&&line.seconds-video.currentTime<0.5&&Date.now()-clock>15000&&!line.done)invalid('late');
        }
      }catch(e){
        if(dead)return;
        stats.errors++;stats.lastError=e.reason||'manifest';attempts++;publish();
        if(!player||attempts>=4)stop(e.reason||'manifest');
      }finally{
        refreshing=false;
        if(!dead&&!line.done)timer=setTimeout(pump,!player?1000:attempts?1100:Math.min(3500,line.target*500));
      }
    }
    function mount(){
      class SnapshotLoader extends H.DefaultConfig.loader{
        load(ctx,cfg,cb){
          const stats=this.stats;
          this.context=ctx;
          stats.loading.start=performance.now();
          Promise.resolve().then(()=>{
            if(dead||stats.aborted)return;
            const data=line.render();
            stats.loaded=stats.total=data.length;stats.chunkCount=1;
            stats.loading.first=stats.loading.end=performance.now();
            cb.onSuccess({url:ctx.url,data,code:200},stats,ctx,null);
          });
        }
      }
      player=new H({pLoader:SnapshotLoader,enableWorker:false,enableSoftwareAES:false,
        lowLatencyMode:false,startPosition:shift,initialLiveManifestSize:1,
        liveDurationInfinity:true,liveSyncDurationCount:3,maxLiveSyncPlaybackRate:1,
        backBufferLength:18,maxBufferLength:36,maxMaxBufferLength:60,
        xhrSetup:x=>{x.withCredentials=false;}});
      player.on(H.Events.ERROR,(_,d)=>{
        if(dead)return;
        stats.errors++;stats.lastError=String(d.details||'decoder').slice(0,48);publish();
        if(d.fatal)stop(String(d.details||'decoder').slice(0,48));
      });
      player.on(H.Events.FRAG_BUFFERED,(_,d)=>{
        if(dead)return;
        const through=d.frag.start+d.frag.duration;
        stats.bufferedTo=Math.max(stats.bufferedTo,Math.round(through*100)/100);
        publish();
      });
      player.on(H.Events.FRAG_CHANGED,(_,d)=>{
        if(dead)return;
        if(d.frag.start>=initial-0.1)stats.joins++;
        publish();
      });
      player.on(H.Events.MANIFEST_PARSED,()=>{
        if(dead||started)return;
        started=true;ready(shift);
      });
      player.attachMedia(video);
      player.loadSource(media);
    }
    clock=Date.now();publish();pump();
    return {close};
  }
  global.ContinuousTV={start};
})(typeof window!=='undefined'?window:globalThis);
