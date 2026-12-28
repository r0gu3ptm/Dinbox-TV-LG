// Synthetic decoder comparison on a paired webOS developer TV. No network video.
const {execFileSync}=require('node:child_process');
function sample(size){
  return execFileSync('ffmpeg',['-loglevel','error','-f','lavfi','-i',
    'color=c=0x102033:size='+size+':rate=25,drawbox=x=100:y=100:w=300:h=100:color=orange:t=fill',
    '-frames:v','40','-an','-c:v','libx265','-preset','ultrafast','-x265-params',
    'log-level=error:pools=3:bframes=0','-tag:v','hvc1','-movflags','frag_keyframe+empty_moov+default_base_moof',
    '-f','mp4','pipe:1'],{windowsHide:true}).toString('base64');
}
async function run(samples){
  if(document.getElementById('stream')||!document.getElementById('guide').offsetWidth)return 'Open guide first';
  const results=[];
  for(const [size,level,data] of samples){
    const type='video/mp4; codecs="hvc1.1.6.L'+level+'.B0"';
    const r={size,mse:MediaSource.isTypeSupported(type)};
    results.push(r);
    if(navigator.mediaCapabilities){
      try{const q=await navigator.mediaCapabilities.decodingInfo({type:'file',video:{
        contentType:type,width:size,height:size*9/16,bitrate:8000000,framerate:25}});
        r.supported=q.supported;r.smooth=q.smooth;
      }catch(_){}
    }
    const mse=new MediaSource(),v=document.createElement('video');
    const url=URL.createObjectURL(mse);
    v.muted=true;v.style.cssText='position:absolute;right:100px;top:70px;width:360px;height:203px;z-index:99';
    document.body.appendChild(v);
    const done=await new Promise(resolve=>{
      setTimeout(()=>resolve('timeout'),4700);
      v.onerror=()=>resolve('video error '+v.error.code);
      v.onended=()=>resolve('ended');
      v.onplaying=()=>{r.started=true;};
      mse.onsourceopen=()=>{
        try{
          const buf=mse.addSourceBuffer(type);
          buf.onerror=()=>resolve('buffer error');
          buf.onupdateend=()=>{if(mse.readyState==='open')mse.endOfStream();};
          buf.appendBuffer(Uint8Array.from(atob(data),c=>c.charCodeAt(0)));
        }catch(e){resolve(e.name);}
      };
      v.src=url;v.play().catch(e=>resolve(e.name));
    });
    Object.assign(r,{done,width:v.videoWidth,height:v.videoHeight,time:v.currentTime,decoded:v.webkitDecodedFrameCount});
    v.pause();v.removeAttribute('src');v.load();v.remove();URL.revokeObjectURL(url);
    await new Promise(resolve=>setTimeout(resolve,350));
  }
  return results;
}
module.exports=()=> '('+run.toString()+')('+JSON.stringify([[1920,120,sample('1920x1080')],[3840,150,sample('3840x2160')]])+').then(JSON.stringify)';
