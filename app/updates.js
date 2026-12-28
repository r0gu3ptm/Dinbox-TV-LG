'use strict';
window.GuideUpdates=function(){
 const $=id=>document.getElementById(id),panel=$('updates'),button=$('updateButton');
 const {version,repo,newer,latest}=GuideRelease;
 let pending=null,found='',later='',checked=0;
 const skipped='skipGuideRelease';
 function badge(){
   let skip='';
   try{skip=localStorage.getItem(skipped);}catch(_){}
   const notify=found&&found!==skip&&later!==found;
   button.textContent=notify?'Update '+found:'Updates';
   button.classList.toggle('upgrade',!!notify);
 }
 async function check(manual=false){
   if(!manual&&Date.now()-checked<6*3600000)return;
   checked=Date.now();
   if(!pending)pending=latest();
   try{
     const result=await pending;
     found=newer(result.version,version)?result.version:'';
     badge();
     if(!manual||panel.hidden)return;
     $('updateTitle').textContent=found?'Version '+found+' is available':'You’re up to date';
     $('updateInfo').textContent=found?'Close Dinbox Guide and run Update-LG.cmd on your paired PC. Or install the latest .ipk with webOS Dev Manager.':'Installed version '+version+' · Stable releases are checked automatically.';
     $('skip').hidden=!found;$('laterUpdate').textContent=found?'Later':'Close';
   }catch(_){
     checked=Date.now()-5*3600000;
     if(manual&&!panel.hidden){
       $('updateTitle').textContent='Couldn’t check for updates';
       $('updateInfo').textContent='Version '+version+' is installed. Try again later or check GitHub on your computer.';
     }
   }finally{pending=null;}
 }
 function close(){
   panel.hidden=true;$('guide').removeAttribute('inert');button.focus();
 }
 button.onclick=()=>{
   panel.hidden=false;$('guide').setAttribute('inert','');
   $('updateTitle').textContent='Checking GitHub…';$('updateInfo').textContent='Installed version '+version;
   $('releasePath').textContent='github.com/'+repo+'/releases/latest';
   $('skip').hidden=true;$('laterUpdate').textContent='Close';$('laterUpdate').focus();check(true);
 };
 $('laterUpdate').onclick=()=>{later=found;badge();close();};
 $('skip').onclick=()=>{
   try{localStorage.setItem(skipped,found);}catch(_){later=found;}
   badge();close();
 };
 function key(k){
   if(panel.hidden)return false;
   if(k===461||k===27)close();
   else if(k===37||k===39)$(k===39&&!$('skip').hidden?'skip':'laterUpdate').focus();
   else if(k===13)(document.activeElement===$('skip')?$('skip'):$('laterUpdate')).click();
   return true;
 }
 return {check,key,close};
};
