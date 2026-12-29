'use strict';
// Never log URLs, account data or response bodies.
window.Dinbox = (function () {
  const origin='https://portal.dinbox.tv';
  function fault(step, detail, code) {
    const error=new Error(step+' · '+(code===undefined?detail:detail.replace('{0}',code)));
    error.localized=()=>GuideLanguage.t(step)+' · '+GuideLanguage.t(detail,code);
    error.display=true; error.step=step;
    return error;
  }
  function uid(){
    let key='guideDevice', v;
    try { v=localStorage.getItem(key); } catch (_) {}
    if (v && /^[a-f0-9-]{36}$/i.test(v)) return v;
    let a=crypto.getRandomValues(new Uint8Array(16));
    a[6]=(a[6]&15)|64; a[8]=(a[8]&63)|128;
    v=Array.from(a,(x,i)=>([4,6,8,10].includes(i)?'-':'')+('0'+x.toString(16)).slice(-2)).join('');
    try { localStorage.setItem(key,v); } catch (_) {}
    return v;
  }
  function model(){
    try { return String(JSON.parse(window.PalmSystem.deviceInfo).modelName||'').slice(0,64); }
    catch(_){return '';}
  }
  function clean(v){return v==null?'':String(v).trim();}
  function yes(x){return x===true||x===1||/^(true|1)$/i.test(clean(x));}
  function field(row,key){
    if(!row)return '';
    if(!row.nodeType)return clean(row[key]);
    const x=Array.from(row.children).find(n=>n.localName===key);
    return x?x.textContent.trim():'';
  }
  function rows(row,key){
    if(!row)return [];
    if(row.nodeType){
      const x=Array.from(row.children).find(n=>n.localName===key);
      return x?Array.from(x.children):[];
    }
    const a=row[key];if(Array.isArray(a))return a;
    if(a&&typeof a==='object')return Object.values(a);
    return [];
  }
  function decode(step,body){
    let root;
    try{
      const s=body.trim();
      if(s[0]==='<'){
        if(/<!DOCTYPE|<!ENTITY|<html[\s>]/i.test(s))throw Error();
        root=new DOMParser().parseFromString(s,'application/xml').documentElement;
        if(!root||root.localName==='parsererror')throw Error();
      }else root=JSON.parse(s);
      if(!root || typeof root!=='object')throw Error();
    }catch(_){throw fault(step,'Unexpected response from Dinbox');}
    const code=field(root,'error');
    if(code&&!/^(0|false)$/i.test(code)){
      const e=fault(step,/^-?\d{1,6}$/.test(code)?'Dinbox error {0}':'Dinbox declined the request',code);
      e.code=code;throw e;
    }
    return root;
  }
  function plain(v){return clean(v).replace(/&(?:amp|lt|gt|quot|apos|#39|nbsp);/g,s=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'",'&#39;':"'",'&nbsp;':' '})[s]);}
  function listing(row,prefix){
    const title=plain(field(row,prefix+'name'));
    let start=Number(field(row,prefix+'begin_time')),end=Number(field(row,prefix+'end_time'));
    if(start>1e12){start/=1000;end/=1000;}
    if(!title||!(start>0&&end>start&&end<253402300799))return null;
    return {title,start,end,desc:plain(field(row,prefix+'description')).slice(0,520)};
  }
  function add(ch,p){
    if(!p)return;
    const old=ch.shows.find(t=>t.start===p.start);
    if(old){Object.assign(old,p,{desc:p.desc||old.desc});return;}
    ch.shows.push(p);ch.shows.sort((a,b)=>a.start-b.start);
  }
  function catalogue(r){
    const all=rows(r,'channels'), map=new Map();
    all.forEach(c=>{
      const id=field(c,'id'),name=plain(field(c,'name'));
      if(!/^[1-9]\d*$/.test(id)||!name||map.has(id)||yes(field(c,'is_hidden'))||!yes(field(c,'has_subscription')))return;
      const locked=yes(field(c,'is_parent_control'))||yes(field(c,'parent_control'))||yes(field(c,'blocked'));
      const channel={id,name,locked,num:+field(c,'lcn_number')||+field(c,'number')||map.size+1,shows:[]};
      const shift=Number(field(c,'timeshift_offset'));
      channel.shift=Number.isFinite(shift)&&Math.abs(shift)<=24?Math.round(shift*3600):0;
      if(!locked){add(channel,listing(c,'program_'));add(channel,listing(c,'next_program_'));}
      map.set(id,channel);
    });
    return {channels:Array.from(map.values()),returned:all.length};
  }
  function merge(channels,root){
    const map=new Map(channels.map(c=>[c.id,c]));
    let count=0;
    rows(root,'channels').forEach(c=>{
      const channel=map.get(field(c,'id'));
      if(!channel||channel.locked)return;
      rows(c,'programs').forEach(x=>{let p=listing(x,'')||listing(x,'program_');if(p){add(channel,p);count++;}});
    });return count;
  }
  function client(){
    let key='', config=null, serial=0, clockOffset=0, available=new Set();
    const id=uid(), tvModel=model();
    const newSession=()=>crypto.getRandomValues(new Uint32Array(1))[0]%1000000;
    let session=newSession();
    const pending=new Set();
    function clear(){serial++;key='';session=newSession();config=null;clockOffset=0;available.clear();pending.forEach(c=>c.abort());pending.clear();}
    async function restore(){
      const seq=serial,saved=await GuideSession.read(id);
      if(seq!==serial||!saved)return false;
      session=saved.session;key=saved.auth;return true;
    }
    function remember(){
      const seq=serial;
      return GuideSession.save(id,session,key,()=>serial===seq&&!!key);
    }
    const now=()=>Math.floor(Date.now()/1000)+clockOffset;
    async function request(step,path,post){
      const abort=new AbortController(),seq=serial;
      pending.add(abort);
      let timeout=setTimeout(()=>abort.abort(),step==='EPG'?30000:18000);
      try{
        const r=await fetch(origin+path,{method:post?'POST':'GET',body:post?'':undefined,
          headers:post?{'Content-Type':'application/x-www-form-urlencoded'}:{},
          credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:abort.signal});
        if(!r.ok)throw fault(step,'HTTP '+r.status);
        const text=await r.text();
        if(seq!==serial||text.length>25165824)throw fault(step,'Response unavailable');
        return text;
      }catch(e){if(e.display)throw e; throw fault(step,abort.signal.aborted?'Request timed out':'Cannot reach Dinbox over HTTPS');}
      finally{pending.delete(abort);clearTimeout(timeout);}
    }
    async function api(step,path,extra,post){
      if(!config)throw fault(step,'Please sign in again');
      const params=Object.assign({client_id:config.id,api_key:config.key,device:'lg_webos',device_uid:id,
        lang:'en',sess_key:session,authkey:key},extra);
      const query=Object.keys(params).map(k=>k+'='+encodeURIComponent(params[k])).join('&');
      return decode(step,await request(step,'/api/tvmiddleware/api/'+path+'/?'+query,post));
    }
    async function setup(){
      const js=await request('Configuration','/client.js');
      const pick=k=>{let m=js.match(new RegExp('["\']?\\b'+k+'["\']?\\s*:\\s*["\']?([\\w./-]+)'));return m?m[1]:'';};
      const cid=pick('client_id'),pub=pick('api_key');
      if(!/^\d+$/.test(cid)||!pub||pick('api_url').replace(/\/$/,'')!=='/api')throw fault('Configuration','Portal settings unavailable');
      config={id:cid,key:pub};
      const info={brand:'LG',model:tvModel};
      if(tvModel){
        try{await api('Settings','portal/settings/list',Object.assign({device:'lg_webos_'+tvModel},info));return;}
        catch(e){if(e.code!=='2')throw e;}
      }
      await api('Settings','portal/settings/list',info);
    }
    async function login(account,password){
      const r=await api('Login','login',{abonement:account,password,brand_name:'LG',device_model:tvModel,app_build_version:1});
      key=field(r,'authkey');
      if(!key)throw fault('Login','No active session returned');
      const utc=+field(r,'utc_time');
      if(utc>1e9&&utc<1e10)clockOffset=utc-Math.floor(Date.now()/1000);
    }
    async function load(){
      if(!key)throw fault('Login','Please sign in again');
      await api('Applications','application/list',{template:'impuls'});
      const account=await api('Account','account/status',{device_model:tvModel});
      const utc=+field(account,'utc_time');
      if(utc>1e9&&utc<1e10)clockOffset=utc-Math.floor(Date.now()/1000);
      const r=await api('Channels','channel/list',{icon_width:140,icon_height:80,timezone:-new Date().getTimezoneOffset()/60});
      const result=catalogue(r);
      available=new Set(result.channels.filter(c=>!c.locked));
      return result;
    }
    // The TV menu is an overlapping set of programme groups. The single
    // category_id in channel/list belongs to a different catalogue.
    async function categories(){
      const r=await api('Categories','program/category/list');
      const groups=new Map();
      const items=rows(r,'categories');
      if(!items.length&&r.nodeType)items.push(...r.getElementsByTagName('item'));
      for(const row of items){
        const id=field(row,'id'),name=plain(field(row,'name'));
        if(/^[1-9]\d*$/.test(id)&&name&&!groups.has(id))groups.set(id,{id,name});
      }
      return Array.from(groups.values());
    }
    async function members(id){
      const r=await api('Categories','program/category/channel/list',{category_id:id});
      const key=['programs','channels'].find(k=>r.nodeType?
        Array.from(r.children).some(x=>x.localName===k):r[k]&&typeof r[k]==='object');
      if(!key)throw fault('Categories','Unexpected response from Dinbox');
      const result=new Set();
      for(const row of rows(r,key)){
        const cid=field(row,'id');
        if(!/^[1-9]\d*$/.test(cid))throw fault('Categories','Unexpected response from Dinbox');
        if(!yes(field(row,'is_hidden')))result.add(cid);
      }
      return result;
    }
    function matchingHD(c){
      if(!available.has(c)||c.locked)return null;
      const brand=/^Eurosport\s*4K$/i.test(c.name)?/^Eurosport\s*\d*\s*HD$/i:
        /^Prima\s*4K$/i.test(c.name)?/^Prima Sport\s*\d+\s*HD$/i:null;
      if(!brand)return null;
      const at=now(),current=x=>x.shows.find(p=>p.start<=at&&p.end>at);
      const show=current(c);
      if(!show||!show.title.trim())return null;
      const matches=Array.from(available).filter(x=>{
        if(x.locked||!brand.test(x.name))return false;
        const other=current(x);
        return other&&show.start===other.start&&show.end===other.end&&
          show.title.trim().toUpperCase()===other.title.trim().toUpperCase();
      });
      return matches.length===1?matches[0]:null;
    }
    async function live(c){
      if(!key||!available.has(c)||c.locked)throw fault('Live TV','Channel unavailable');
      const r=await api('Live TV','channel/url',{cid:c.id,redirect:0,timezone:-new Date().getTimezoneOffset()/60,timeshift:0});
      return stream(r,c);
    }
    function stream(r,liveChannel){
      if(field(r,'lock_banner'))throw fault('Live TV','This channel is restricted');
      const drm=r.nodeType?r.querySelector('drm'):r.drm;
      if(field(drm,'license_url'))throw fault('Live TV','This stream requires a licensed player');
      let u;
      try{u=new URL(field(r,'uri'));}catch(_){throw fault('Live TV','Dinbox did not return a playable link');}
      if(!['http:','https:'].includes(u.protocol)||u.username||u.password)
        throw fault('Live TV','Unsupported link');
      // Keep only an original HTTP HLS URL on a public DNS name for live UHD.
      const fallback=liveChannel&&/(?:4K|\bUHD)\b/i.test(liveChannel.name)&&
        u.protocol==='http:'&&!u.port&&/\.m3u8$/i.test(u.pathname)&&
        /\.[a-z]{2,}$/i.test(u.hostname)&&!/\.(local|internal|localhost|lan|home)$/i.test(u.hostname)?u.href:null;
      u.protocol='https:';
      return liveChannel?{secure:u.href,fallback}:u.href;
    }
    // Use server UTC times for all archive calls. Channel offsets apply only
    // when comparing the original recording with the broadcast on the TV.
    const access=new WeakMap();
    async function archive(c){
      if(!key||!available.has(c)||c.locked)throw fault('Archive','Channel unavailable');
      const end=now()-c.shift, start=end-7*86400;
      const r=await api('Archive','program/list',{cid:c.id,time_from:start,time_to:end});
      const entries=new Map();
      rows(r,'programs').forEach(row=>{
        const p=listing(row,''),id=field(row,'id'),cid=field(row,'channel_id');
        if(!p||!/^\d+$/.test(id)||+id<=0||p.start<start||p.start>end||
            (cid&&cid!=='-1'&&cid!==c.id)||!yes(field(row,'has_record'))||
            !yes(field(row,'has_subscription'))||yes(field(row,'blocked'))||
            yes(field(row,'is_parent_control')))return;
        p.id=id;p.start+=c.shift;p.end+=c.shift;
        access.set(p,c);entries.set(id,p);
      });
      return Array.from(entries.values()).sort((a,b)=>a.start-b.start);
    }
    async function recording(c,p,point){
      const at=Math.floor(point);
      if(!key||!available.has(c)||c.locked||access.get(p)!==c||!Number.isFinite(at)||
         at<p.start||at>=p.end||at>now()||p.start<now()-7*86400)
        throw fault('Archive','This recording is unavailable');
      // With both pid and time, pid takes precedence and can restart the show.
      // Match the LG portal's time-only requests for pause and in-show seeks.
      const q={cid:c.id,time:at-c.shift,redirect:0,tv_pause:p.end>now()&&now()-at<300?1:0};
      if(at===p.start&&p.end<=now())q.pid=p.id;
      return stream(await api('Archive','program/url',q));
    }
    async function guide(channels){
      const from=now()-60;
      const r=await api('EPG','channel/list/programs',{programs_from_ts:from,programs_to_ts:from+4*3600},true);
      return merge(channels,r);
    }
    async function detail(c){
      if(c.locked||!key)return;
      const r=await api('Programme','channel/programs',{cid:c.id,limit:8});
      rows(r,'programs').forEach(p=>add(c,listing(p,'program_')||listing(p,'')));
    }
    return {setup,login,restore,remember,load,categories,members,guide,detail,live,archive,recording,matchingHD,clear,now};
  }
  return {client};
})();
