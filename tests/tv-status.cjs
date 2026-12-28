// Read the prototype's status or exercise test channels through the guide.
// No network events, stream links, DOM dumps or credential fields.
const {spawn}=require('node:child_process');
const path=require('node:path');
const id='uk.co.mihaipopa.app.dinboxguide';
function checkLive(action){
  const byId=k=>document.getElementById(k);
  const normalize=s=>s.toUpperCase().replace(/[^A-Z0-9]/g,'');
  const names={digi:'Digi 24 HD',eurosport:'Eurosport 4K',prima:'Prima 4K'};
  const match=(s,name)=>normalize(s).replace(/^\d+/,'')===normalize(name);
  const target=s=>match(s,names.digi);
  const key=keyCode=>document.dispatchEvent(new KeyboardEvent('keydown',{keyCode,bubbles:true,cancelable:true}));
  const guide=byId('guide'),live=byId('live'),filter=byId('search');
  if(!live)return {updateRequired:true};
  if(action==='alternates'&&guide.offsetWidth&&byId('detail').hidden){
    const prev=filter.value;
    const find=text=>{
      filter.value=text;filter.dispatchEvent(new Event('input',{bubbles:true}));
      return Array.from(document.querySelectorAll('#rows .channel')).map(el=>({
        channel:el.querySelector('.name .one').textContent,
        title:el.querySelector('.show .one').textContent,slot:el.querySelector('.time')?.textContent
      }));
    };
    const result={};
    for(const brand of ['Eurosport','Prima']){
      const list=brand==='Prima'?[4,5,6].flatMap(n=>find('Prima Sport '+n)):find(brand);
      const source=find(brand+' 4K').find(row=>match(row.channel,brand+' 4K'));
      result[brand]=list.map(row=>({name:row.channel,sameListing:!!source?.slot&&row.title===source.title&&row.slot===source.slot}));
    }
    find(prev);
    try{
      const info=JSON.parse(PalmSystem.deviceInfo);
      result.uhd=String(info.uhd);result.uhd2=String(info.uhd2);
    }catch(_){}
    return result;
  }
  if(action==='capabilities')return {crypto:!!window.crypto?.subtle,idb:!!window.indexedDB,secure:isSecureContext,
    hevc:document.createElement('video').canPlayType('video/mp4; codecs="hvc1.1.6.L153.B0"')};
  if(Object.keys(names).includes(action)&&guide.offsetWidth&&!byId('detail').offsetWidth){
    const prev=filter.value;
    if(!match(document.activeElement.querySelector('.name')?.textContent||'',names[action])){
      filter.value=names[action];filter.dispatchEvent(new Event('input',{bubbles:true}));
    }
    const row=Array.from(document.querySelectorAll('#rows .channel')).find(el=>match(el.querySelector('.name').textContent,names[action]));
    if(!row){filter.value=prev;filter.dispatchEvent(new Event('input'));return {match:false};}
    row.focus();row.click();
  }
  const selected=Object.keys(names).find(k=>match(byId('channelName').textContent,names[k]));
  if(!live.hidden&&selected){
    if(action==='back')key(461);
    if(action==='allow4k'&&selected!=='digi'&&live.dataset.mode==='consent')byId('allowHttp').click();
    if(action==='play'&&live.dataset.mode==='blocked')byId('again').click();
    if(action==='retry'&&live.dataset.mode==='failed')byId('again').click();
    if(action==='pause'&&live.dataset.mode==='playing')key(19);
    if(action==='resume'&&live.dataset.mode==='paused')key(415);
    if(action==='rewind'&&live.dataset.mode==='playing')key(37);
    if(action==='start'&&live.dataset.mode==='playing')key(406);
    if(action==='live')key(403);
  }
  if(action==='schedule'&&guide.offsetWidth&&byId('detail').hidden&&
     target(document.activeElement.querySelector('.name')?.textContent||''))key(404);
  if(!byId('detail').hidden&&target(byId('station').textContent)){
    if(action==='past'){
      const rows=Array.from(document.querySelectorAll('#shows .record')).filter(b=>!b.querySelector('.on'));
      if(rows.length)rows[rows.length-1].click();
    }
    if(action==='dismiss')key(461);
  }
  const v=byId('stream');
  const frame=v&&v.getVideoPlaybackQuality?v.getVideoPlaybackQuality():null;
  if(action==='engine')return {mse:typeof MediaSource==='function',hls:!!(window.Hls&&Hls.isSupported()),
    avc:typeof MediaSource==='function'&&MediaSource.isTypeSupported('video/mp4; codecs="avc1.640028"'),
    audio:typeof MediaSource==='function'&&MediaSource.isTypeSupported('audio/mp4; codecs="mp4a.40.2"')};
  if(action==='health')return {digi:target(byId('channelName').textContent),mode:live.dataset.mode,source:live.dataset.source,
    clock:v?+v.currentTime.toFixed(2):null,position:+live.dataset.position,health:JSON.parse(live.dataset.health||'{}')};
  return {state:byId('state').textContent,guide:!!guide.offsetWidth,selected,
    count:byId('counts').dataset.subscribed,focusedDigi:target(document.activeElement.querySelector('.name')?.textContent||''),
    digi:target(byId('channelName').textContent),mode:live.dataset.mode,source:live.dataset.source,
    health:JSON.parse(live.dataset.health||'{}'),
    at:+live.dataset.position,offset:+live.dataset.offset,available:live.dataset.available,prepared:live.dataset.prepared,
    schedule:!byId('detail').hidden?byId('archiveInfo').textContent:undefined,
    kind:!live.hidden?byId('kind').textContent:undefined,
    issue:!live.hidden&&!byId('notice').hidden?byId('message').textContent.slice(0,100):undefined,
    video:v?{protocol:v.currentSrc.split(':')[0].slice(0,5),network:v.networkState,width:v.videoWidth,height:v.videoHeight,full:v.offsetWidth===innerWidth&&v.offsetHeight===innerHeight,
      seconds:Math.round(v.currentTime*100)/100,ready:v.readyState,paused:v.paused,muted:v.muted,
      duration:Math.round(v.duration),seekEnd:v.seekable.length?Math.round(v.seekable.end(v.seekable.length-1)):null,
      frames:frame?frame.totalVideoFrames:v.webkitDecodedFrameCount,dropped:frame?frame.droppedVideoFrames:undefined,
      audio:v.audioTracks?v.audioTracks.length:undefined,audioBytes:v.webkitAudioDecodedByteCount}:null};
}
const action=process.argv[2];
const decoder=action==='decoder'?require('./decoder.cjs')():null;
const cmd=path.resolve('tools/node_modules/@webos-tools/cli/bin/ares-inspect.js');
const p=spawn(process.execPath,[cmd,'-d','lg-tv','-a',id],{windowsHide:true});
const deadline=setTimeout(()=>done('Status check timed out'),18000);
let finished=false;
function done(msg){if(finished)return;finished=true;clearTimeout(deadline);console.log(msg);p.kill();process.exitCode=msg.startsWith('TV:')?0:1;}
let ready=false;
p.stdout.on('data',async data=>{
  const hit=data.toString().match(/http:\/\/(?:localhost|127\.0\.0\.1):(\d+)/);
  if(!hit||ready)return;
  ready=true;
  try{
    const base='127.0.0.1:'+hit[1];
    const pages=await (await fetch('http://'+base+'/json/list')).json();
    const tv=pages.find(el=>el.url.includes('/'+id+'/index.html')&&el.webSocketDebuggerUrl);
    if(!tv)return done('Prototype view is not available');
    const socket=new WebSocket('ws://'+base+new URL(tv.webSocketDebuggerUrl).pathname);
    socket.onopen=()=>socket.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:decoder?{
      expression:decoder,awaitPromise:true,returnByValue:true}:action?{
      expression:'JSON.stringify(('+checkLive.toString()+')('+JSON.stringify(action)+'))',returnByValue:true}:{
      expression:"JSON.stringify({labels:['state','error','counts'].map(function(k){return document.getElementById(k).textContent.slice(0,140)}),size:[innerWidth,innerHeight,devicePixelRatio],style:document.styleSheets.length,body:getComputedStyle(document.body).width,form:document.getElementById('form').offsetWidth,button:document.getElementById('login').offsetWidth,js:[typeof window.logos,typeof window.Dinbox,typeof AbortController,typeof fetch,typeof crypto],imgs:document.images.length,protocol:location.protocol})",returnByValue:true}}));
    socket.onerror=()=>done('TV status unavailable');
    socket.onmessage=event=>{
      const x=JSON.parse(event.data);if(x.id!==1)return;socket.close();
      if(!x.result||!x.result.result.value)return done('Status labels not found');
      done('TV: '+x.result.result.value);
    };
  }catch(e){done('Cannot read the prototype labels');}
});
p.on('exit',()=>{if(!ready)done('The LG inspector could not locate the prototype');});
