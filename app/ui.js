'use strict';
(function(){
 const $=id=>document.getElementById(id), db=Dinbox.client();
 const {t}=GuideLanguage;
 const make=(tag,cls,text)=>{const x=document.createElement(tag);x.className=cls;if(text!=null)x.textContent=text;return x;};
 const focus=x=>x.focus({preventScroll:true});
 const n2=n=>('0'+n).slice(-2);
 const time=t=>{let d=new Date(t*1000);return n2(d.getHours())+':'+n2(d.getMinutes());};
 function clock(){
  $('clock').textContent=time(db.now());
  $('date').textContent=new Date(db.now()*1000).toLocaleDateString(GuideLanguage.locale,{weekday:'short',day:'numeric',month:'short'});
 }
 const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'');
 function logo(title){
  const key=normalize(title);
  if(logos[key])return logos[key];
  if(/\b(UHD|4K)\b/i.test(title))return '';
  let k=normalize(title.replace(/\b(HD|SD)\b/gi,''));
  k=({B1TV:'B1',ANTENA3CNN:'ANTENA3',VIASATEPICDRAMA:'EPICDRAMA',ATOMICTV:'ATOMIC'})[k]||k;
  return logos[k]||logos[k+'HD'];
 }
 function artwork(){
   ['AXN DIGI24HD TVR1HD HISTORYHD KISSTV','DISCOVERYHD HBOHD EUROSPORT1HD BBCWORLDNEWS HBO2HD','HBO3 PROTVHD ANIMALPLANETHD VIASATHISTORYHD MTVLIVEHD'].forEach((ids,i)=>{
     const stack=make('div','stack');
     ids.split(' ').forEach((id,j)=>{
       const tile=make('div','tile'+(i===1&&j===2?' warm':(i+j)%3===1?' blue':''));
       const im=make('img','');im.src='logos/'+logos[id];im.alt='';tile.appendChild(im);stack.appendChild(tile);
     });$('art').appendChild(stack);
   });
 }
 let channels=[],list=[],selected=0,view='welcome',epoch=0,busy=false,stage='',current=null,epgNote='',version=0;
 let restoring=false,savePending=false,storageWarning=false;
 const pageSize=7;
 const updates=GuideUpdates();
 const categories=GuideCategories(db,preserve=>filter(!preserve||$('rows').contains(document.activeElement),preserve));
 function adjacentChannel(channel,step){
   // Search locates a starting station. Zapping follows the active category.
   const group=channels.filter(categories.includes);
   const index=group.indexOf(channel);
   // An HD alternative can be outside the current category.
   const start=index>=0?index:(step>0?-1:0);
   for(let i=1;i<=group.length;i++){
     const next=(start+step*i+group.length)%group.length;
     if(group[next]===channel||group[next].locked)continue;
     $('search').value='';list=group;selected=next;
     return group[next];
   }
   return null;
 }
 const player=LiveTV({db,logo,time,adjacentChannel,returnToGuide(){
   view='guide';$('guide').hidden=false;clock();render(true);
 }});
 function watch(c){
   if(view!=='guide'||current||!c)return;
   if(c.locked){open(c);return;}
   view='live';$('guide').hidden=true;player.tune(c);
 }
 let statusText='',errorText='';
 function state(text,ok){statusText=text;$('state').textContent=t(text);$('health').className=ok?'ready':'';}
 function display(value){return typeof value==='function'?value():t(value);}
 function err(e){return e.localized||'The request could not be completed';}
 function messageText(value){errorText=value;$('error').textContent=display(value);}
 function waiting(text){busy=true;state(text,false);$('form').hidden=$('retry').hidden=true;$('cancel').hidden=false;messageText(()=>t(text)+'…');focus($('cancel'));}
 function reset(){
   categories.clear();
   if(!$('updates').hidden)updates.close();
   player.close(true);
   restoring=savePending=storageWarning=false;
   epoch++;version++;db.clear();busy=false;view='welcome';stage='';list=[];channels=[];selected=0;current=null;epgNote='';
   $('search').value=$('pass').value=$('account').value='';
   $('detail').hidden=$('guide').hidden=$('cancel').hidden=$('retry').hidden=true;
   messageText('');$('rows').textContent=$('shows').textContent=$('station').textContent=$('counts').textContent='';
   $('welcome').hidden=$('form').hidden=false;state('Signed out',false);focus($('account'));
 }
 async function connect(signedOut=false,message=''){
   const run=++epoch;
   const start=stage;
   try{
    if(!start){
     stage='setup';waiting('Checking Dinbox');await db.setup();if(run!==epoch)return;
     restoring=!signedOut&&await db.restore();
     if(run!==epoch)return;
     if(!restoring){
       stage='login';busy=false;$('form').hidden=false;$('cancel').hidden=true;
       messageText(message);state('Connected to Dinbox',true);focus($('account'));return;
     }
     stage='channels';
    }
    if(start==='login'){
     const num=$('account').value.trim();if(!/^\d+$/.test(num)||!$('pass').value){messageText('Enter your subscriber number and password.');focus(!/^\d+$/.test(num)?$('account'):$('pass'));return;}
     waiting('Signing in');const req=db.login(num,$('pass').value);$('pass').value='';await req;
     if(run!==epoch)return;$('account').value='';stage='channels';savePending=true;
    }
    waiting(restoring?'Restoring your session':'Signed in. Loading your channels');
    const result=await db.load();if(run!==epoch)return;
    if(!result.channels.length)throw {localized:()=>t('Signed in. No visible subscribed channels out of {0} returned.',result.returned)};
    if(savePending){
      try{await db.remember();}catch(_){if(run===epoch)storageWarning=true;}
      if(run!==epoch)return;
      savePending=false;
    }
    restoring=false;
    channels=result.channels;list=channels;selected=0;view='guide';busy=false;
    $('welcome').hidden=true;$('guide').hidden=false;clock();render(true);refresh();updates.check();
   }catch(e){
    if(run!==epoch)return;
    if(restoring&&(e.code||/HTTP (401|403)\b/.test(e.message))){
      GuideSession.forget();reset();connect(true,'Dinbox declined the saved session. Please sign in again.');return;
    }
    busy=false;state(stage==='channels'?'Signed in':'Connection check',false);
    messageText(err(e));$('pass').value='';
    $('form').hidden=stage!=='login';$('cancel').hidden=stage==='login';$('retry').hidden=stage==='login';
    if(stage==='setup')stage='';
    focus(stage==='login'?$('pass'):$('retry'));
   }
 }
 async function refresh(){
   if(busy||view!=='guide')return;
   const run=epoch;busy=true;epgNote='Loading EPG…';state('Loading TV guide',true);counts();
   try{const n=await db.guide(channels);if(run!==epoch)return;epgNote=n?'':'No additional listings';}
   catch(e){if(run!==epoch)return;epgNote=err(e);}
   busy=false;state(storageWarning?'Session not saved':epgNote?'Partial guide':'Signed in',!epgNote&&!storageWarning);
   render($('rows').contains(document.activeElement));if(current)card();
 }
 function counts(){
   const now=db.now();let shown=0,total=0;
   channels.forEach(c=>{const n=c.shows.filter(p=>p.end>now).length;if(n)shown++;total+=n;});
   const summary=categories.filtered()||$('search').value?t('{0} of {1} channels',list.length,channels.length):GuideLanguage.summary(channels.length,shown,total);
   $('counts').textContent=summary+(epgNote?'  ·  '+display(epgNote):'');
   $('counts').dataset.subscribed=channels.length;$('counts').dataset.epg=shown;$('counts').dataset.listings=total;
 }
 function cell(p,now,empty){
   const div=make('div','show');div.appendChild(make('span','one',p?p.title:empty));
   if(p){const tm=make('div','time',time(p.start)+' – '+time(p.end));
     if(p.start<=now&&p.end>now){const track=make('span','track'),bar=make('b','');bar.style.width=((now-p.start)*100/(p.end-p.start))+'%';track.appendChild(bar);tm.appendChild(track);}
     div.appendChild(tm);
   }return div;
 }
 function render(move){
   const now=db.now(),from=Math.floor(selected/pageSize)*pageSize;
   $('rows').textContent='';$('empty').hidden=!!list.length;$('empty').textContent=t('No matching channels');
   $('page').textContent=list.length?(selected+1)+' / '+list.length:'';
   list.slice(from,from+pageSize).forEach((c,k)=>{
     const row=make('button','row channel');row.dataset.idx=from+k;
     const name=make('div','name'),badge=make('span','badge'),file=logo(c.name);
     if(file){const im=make('img','');im.src='logos/'+file;im.alt='';badge.appendChild(im);}else badge.textContent=c.name.slice(0,2);
     name.appendChild(make('small','',c.num));name.appendChild(badge);name.appendChild(make('span','one',c.name));row.appendChild(name);
     const cur=c.shows.find(p=>p.start<=now&&p.end>now),next=c.shows.find(p=>p.start>now);
     row.appendChild(cell(cur,now,t(c.locked?'PIN protected':'No listing')));row.appendChild(cell(next,now,'—'));
     row.onfocus=()=>{selected=from+k;$('page').textContent=(selected+1)+' / '+list.length;};
     row.onclick=()=>{selected=from+k;watch(c);};$('rows').appendChild(row);
   });counts();
   if(move)focus($('rows').children[selected-from]||$('search'));
 }
 let records=[],selectedRecord=-1,archiveMessage='',archiveLoading=false;
 function choose(i){
   if(!records.length)return;
   selectedRecord=Math.min(records.length-1,Math.max(0,i));
   const list=$('shows'),button=list.children[selectedRecord];
   if(!button)return;
   focus(button);
   const y=button.getBoundingClientRect().top-list.getBoundingClientRect().top;
   if(y<0||y+button.offsetHeight>list.clientHeight)list.scrollTop+=y-list.clientHeight/2+button.offsetHeight/2;
 }
 function replay(i){
   const c=current,p=records[i];
   if(!c||!p||c.locked)return;
   close();view='live';$('guide').hidden=true;player.tune(c,p,p.start);
 }
 function dayJump(dir){
   const day=p=>new Date(p.start*1000).toDateString();
   const d=day(records[selectedRecord]);
   let i=selectedRecord;
   while(records[i+dir]&&day(records[i+dir])===d)i+=dir;
   choose(i+dir);
 }
 function card(){
   $('station').textContent=current.name;
   const shows=$('shows'),now=db.now(),old=shows.scrollTop;
   shows.textContent='';
   $('archiveInfo').textContent=archiveLoading?t('Checking Dinbox recordings…'):
     archiveMessage?display(archiveMessage):GuideLanguage.recordings(records.length);
   records.forEach((p,i)=>{
     const b=make('button','record'),day=new Date(p.start*1000);
     b.appendChild(make('span','stamp',day.toLocaleDateString(GuideLanguage.locale,{weekday:'short',day:'numeric',month:'short'})+'   '+time(p.start)));
     b.appendChild(make('span','one',p.title));
     const on=p.end>now;
     b.appendChild(make('strong',on?'on':'',t(on?'Start over':'Replay')));
     b.onclick=()=>replay(i);b.onfocus=()=>{selectedRecord=i;};
     shows.appendChild(b);
   });
   current.shows.filter(p=>p.end>now&&!records.some(r=>r.start===p.start)).slice(0,9).forEach(p=>{
     const div=make('div','program');
     div.appendChild(make('span','',time(p.start)));
     div.appendChild(make('div','one',p.title));shows.appendChild(div);
   });
   if(!shows.children.length)shows.textContent=t(current.locked?'This is a PIN-protected channel.':archiveLoading?'Loading schedule…':'No listings available.');
   shows.scrollTop=old;
   if(records.length)choose(selectedRecord<0?records.length-1:selectedRecord);
 }
 async function open(c){
   if(current||view!=='guide')return;
   current=c;const id=++version;
   records=[];selectedRecord=-1;archiveMessage='';archiveLoading=!c.locked;
   $('detail').hidden=false;$('guide').setAttribute('inert','');$('shows').scrollTop=0;
   if(c.locked)archiveMessage='Archive unavailable';
   card();focus($('close'));
   if(c.locked)return;
   if(!c.checked&&c.shows.length<6)db.detail(c).then(()=>{
     if(version===id&&current===c){c.checked=true;card();counts();}
   }).catch(()=>{});
   try{
     const items=await db.archive(c);
     if(id!==version||current!==c)return;
     records=items;
     if(!items.length)archiveMessage='No recordings available for this channel.';
   }catch(e){if(id!==version||current!==c)return;archiveMessage=err(e);}
   archiveLoading=false;card();
 }
 function close(){
   current=null;records=[];version++;$('detail').hidden=true;
   $('guide').removeAttribute('inert');render(true);
 }
 function scheduleKey(e,k,back){
   if(back){e.preventDefault();close();return;}
   if(records.length&&[37,38,39,40,33,34,427,428].includes(k)){
     e.preventDefault();
     if(k===37||k===39)dayJump(k===37?-1:1);
     else choose(selectedRecord+(k===38?-1:k===40?1:[33,427].includes(k)?-6:6));
   }else if(!records.length&&(k===38||k===40)){e.preventDefault();$('shows').scrollTop+=k===38?-155:155;}
   else if(k===13&&records.length&&document.activeElement!==$('close')){e.preventDefault();replay(selectedRecord);}
 }
 function jump(step){selected=Math.max(0,Math.min(list.length-1,selected+step));render(true);}
 $('language').onclick=e=>{
   if(player.active()||current||categories.visible()||!$('updates').hidden)return;
   if(e.target.lang===document.documentElement.lang)return;
   GuideLanguage.toggle();clock();updates.badge();categories.label();
   $('state').textContent=t(statusText);messageText(errorText);
   if(view==='guide')render(false);
 };
 $('form').onsubmit=e=>{e.preventDefault();if(!busy&&stage==='login')connect();};
 $('retry').onclick=()=>{if(!busy)connect();};
 function signOut(){
   const cleared=GuideSession.forget();reset();
   connect(true,cleared?'':'Unable to clear storage. Please clear this app’s data on the TV.');
 }
 $('cancel').onclick=$('out').onclick=signOut;
 $('refresh').onclick=()=>{categories.invalidate();refresh();};$('close').onclick=close;
 $('schedule').onclick=()=>{if(list[selected])open(list[selected]);};
 function filter(move,preserve=false){
   const previous=preserve?list[selected]:null;
   const q=normalize($('search').value);
   list=channels.filter(c=>categories.includes(c)&&(!q||normalize(c.name).includes(q)||String(c.num)===q));
   selected=preserve?Math.max(0,list.indexOf(previous)):0;render(move);
 }
 $('categories').onclick=()=>categories.open(channels);
 $('search').oninput=()=>filter(false);
 document.addEventListener('keydown',e=>{
  const k=e.keyCode,el=document.activeElement,back=k===461||k===27;
  if(updates.key(k)){e.preventDefault();return;}
  if(player.active()){
    e.preventDefault();
    player.key(e.key==='ChannelUp'?427:e.key==='ChannelDown'?428:k,e.repeat);return;
  }
  if(current){scheduleKey(e,k,back);return;}
  if(categories.key(k,e.repeat)){e.preventDefault();return;}
  if(view==='guide'&&k===405){e.preventDefault();if(!e.repeat)categories.open(channels);return;}
  if(el===$('language')){
    if(k===13||k===37||k===39){
      e.preventDefault();
      if(!e.repeat&&(k===13||(k===37?'en':'ro')!==document.documentElement.lang))el.click();
    }else if(k===40||back){
      e.preventDefault();
      if(view==='guide')focus($('search'));
      else focus(['account','retry','cancel'].map($).find(x=>x.offsetWidth>0)||el);
    }
    return;
  }
  if(back){
    e.preventDefault();
    if(view==='guide'){
     if($('search').value){$('search').value='';$('search').oninput();render(true);}
     else if(categories.filtered())categories.reset();
     else if(el!==$('out'))focus($('out'));else if(window.PalmSystem)window.close();
    }else if(busy||!$('retry').hidden){signOut();}
    else if(window.PalmSystem)window.close();
    return;
  }
  if(view==='welcome'){
    const seq=['language','account','pass','login','retry','cancel'].map($).filter(x=>x.offsetWidth>0),i=seq.indexOf(el);
    if(k===38||k===40||(k===13&&el===$('account'))){e.preventDefault();focus(seq[Math.max(0,Math.min(seq.length-1,i+(k===38?-1:1)))]);}
    return;
  }
  if((k===404||k===457||k===73)&&el!==$('search')){
    e.preventDefault();if(list[selected])open(list[selected]);return;
  }
  const toolbar=[$('categories'),$('search'),$('refresh'),$('updateButton'),$('out')];
  const i=toolbar.indexOf(el);
  if(i>=0){
    if(k===38){e.preventDefault();focus($('language'));}
    else if(k===40||(k===13&&el===$('search'))){e.preventDefault();render(true);}
    else if(k===37||k===39){if(el===$('search')&&(k===37?el.selectionStart>0:el.selectionEnd<el.value.length))return;e.preventDefault();focus(toolbar[Math.min(toolbar.length-1,Math.max(0,i+(k===37?-1:1)))]);}
  }else if([37,38,39,40,33,34,427,428].includes(k)){
    e.preventDefault();
    if(k===38&&selected===0)focus($('search'));
    else jump(k===38?-1:k===40?1:[37,33,427].includes(k)?-pageSize:pageSize);
  }
 });
 window.addEventListener('wheel',e=>{if(view==='guide'&&!current&&!categories.visible()&&list.length&&$('updates').hidden)jump(e.deltaY>0?7:-7);});
 setInterval(()=>{if(view==='guide'&&!document.hidden)updates.check();},600000);
 window.addEventListener('pagehide',reset);
 artwork();clock();setInterval(()=>{clock();if(view==='guide'&&!current&&!categories.visible())render($('rows').contains(document.activeElement));},30000);
 reset();connect();
})();
