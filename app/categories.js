'use strict';
window.GuideCategories=function(db,apply){
  const {t}=GuideLanguage;
  const $=id=>document.getElementById(id);
  const panel=$('categoryPanel'), menu=$('categoryList'), trigger=$('categories');
  const status=$('categoryStatus'), back=$('categoryBack');
  let stations=[], active=null, groups=[], complete=false, loading=false, generation=0, previous;

  // Only fill known gaps after every portal group was read successfully.
  // Never infer a category from a display number or override a portal assignment.
  const films='Filme și seriale';
  const gaps={
    117:['DW HD ENG','Știri'],86:['AMC',films],185:['AMC HD',films],87:['AXN',films],
    95:['Cinemaraton',films],96:['Cinemax',films],97:['Cinemax 2',films],99:['Diva',films],
    102:['Film Now',films],247:['FILMBOX+comedy',films],580:['FILMBOX+love&crime',films],
    104:['Film Cafe',films],579:['Film Cafe HD',films],110:['DIZI',films],112:['Warner TV',films],
    113:['Viasat Kino',films],876:['Viasat Kino HD',films],284:['Pro Cinema',films],
    315:['Prima Comedy',films],872:['Food Network HD','Lifestyle'],285:['Maria TV','Religie']
  };
  function fillGaps(){
    const assigned=new Set();
    groups.forEach(g=>g.ids.forEach(id=>assigned.add(id)));
    const key=s=>s.normalize('NFC').trim().toUpperCase();
    for(const c of stations){
      const rule=gaps[c.id];
      if(!rule||c.locked||assigned.has(c.id)||key(c.name)!==key(rule[0]))continue;
      const targets=groups.filter(g=>key(g.name)===key(rule[1]));
      if(targets.length===1)targets[0].ids.add(c.id);
    }
  }
  function label(){
    $('categoryLabel').textContent=active?active.name:t('Categories');
    trigger.classList.toggle('filtered',!!active);
    trigger.setAttribute('aria-label',t('Categories')+' · '+(active?active.name:t('All channels')));
  }
  function close(restore=true){
    panel.hidden=true;trigger.setAttribute('aria-expanded','false');
    $('guide').removeAttribute('inert');
    if(restore)(previous&&previous.isConnected?previous:trigger).focus();
  }
  function clear(){
    generation++;stations=[];groups=[];active=previous=null;loading=complete=false;
    menu.textContent=status.textContent='';close(false);label();
  }
  function select(group){
    active=group;close(false);label();apply();
  }
  function row(name,count,action,selected){
    const b=document.createElement('button'),text=document.createElement('span');
    text.className='one';text.textContent=name;b.appendChild(text);
    if(count!==null){
      const num=document.createElement('small');num.textContent=count;b.appendChild(num);
      b.setAttribute('aria-pressed',String(selected));
    }
    b.onclick=action;
    b.onfocus=()=>{
      const top=b.getBoundingClientRect().top-menu.getBoundingClientRect().top;
      if(top<6)menu.scrollTop+=top-6;
      else if(top+b.offsetHeight>menu.clientHeight-6)menu.scrollTop+=top+b.offsetHeight-menu.clientHeight+6;
    };
    menu.appendChild(b);
  }
  function draw(){
    if(panel.hidden)return;
    menu.textContent='';
    row(t('All channels'),stations.length,()=>{$('search').value='';select(null);},!active);
    if(loading)status.textContent=t('Loading categories…');
    else{
      status.textContent=t(complete?'↑ ↓   Choose a category     OK   Apply':
        groups.length?'Some categories could not load.':'Categories unavailable. Try again.');
      for(const g of groups){
        if(g.ids&&g.ids.size)row(g.name,g.ids.size,()=>select(g),!!active&&active.id===g.id);
      }
      if(!complete)row(t('Try again'),null,load,false);
    }
    if(document.activeElement!==back)
      (menu.querySelector('[aria-pressed=true]')||menu.firstChild).focus({preventScroll:true});
  }
  async function load(){
    if(loading)return;
    const run=++generation, allowed=new Set(stations.map(c=>c.id));
    loading=true;complete=false;draw();
    try{
      const next=await db.categories();
      if(run!==generation)return;
      let index=0,finished=0;
      async function read(){
        while(run===generation&&index<next.length){
          const g=next[index++];
          try{
            const ids=await db.members(g.id);
            g.ids=new Set([...ids].filter(id=>allowed.has(id)));
          }catch(_){ /* Retain other groups, but suppress gap filling. */ }
          if(run===generation)status.textContent=t('Loading categories… {0} / {1}',++finished,next.length);
        }
      }
      await Promise.all([read(),read()]);
      if(run!==generation)return;
      groups=next;complete=groups.length>0&&groups.every(g=>g.ids);
      if(complete)fillGaps();
    }catch(_){if(run===generation)groups=[];}
    if(run!==generation)return;
    if(active){
      const replacement=groups.find(g=>g.id===active.id);
      if(complete||(replacement&&replacement.ids)){
        active=replacement&&replacement.ids.size?replacement:null;
        label();apply(true);
      }
    }
    loading=false;draw();
  }
  function open(channels){
    if(!panel.hidden)return;
    stations=channels;previous=document.activeElement;
    $('guide').setAttribute('inert','');panel.hidden=false;trigger.setAttribute('aria-expanded','true');
    if(!loading&&!complete)load();else draw();
  }
  function key(k,repeat){
    if(panel.hidden)return false;
    const buttons=[back,...menu.children],i=buttons.indexOf(document.activeElement);
    if(k===461||k===27||k===405){if(!repeat)close();}
    else if(k===13){if(!repeat&&i>=0)buttons[i].click();}
    else{
      const delta=({38:-1,40:1,33:-7,34:7,427:-7,428:7,37:-7,39:7,9:1})[k];
      if(delta)buttons[Math.max(0,Math.min(buttons.length-1,i+delta))].focus({preventScroll:true});
    }
    return true;
  }
  back.onclick=()=>close();
  panel.onclick=e=>{if(e.target===panel)close();};
  function invalidate(){
    generation++;loading=complete=false;groups=[];
    if(active)load();
  }
  return {open,key,clear,label,invalidate,visible:()=>!panel.hidden,includes:c=>!active||active.ids.has(c.id),
    filtered:()=>!!active,reset:()=>select(null)};
};
