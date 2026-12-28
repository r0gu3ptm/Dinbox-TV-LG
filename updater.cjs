'use strict';
// Runs on a computer that the owner has already paired with the TV using LG's CLI.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync,execSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const {GuideRelease:r}=require('./app/release.js');
const {setTimeout:delay}=require('node:timers/promises');
function cliFolder(){
  const bin='@webos-tools/cli/bin';
  const local=path.join(__dirname,'tools/node_modules',bin);
  if(fs.existsSync(path.join(local,'ares-install.js')))return local;
  const globalDir=execSync('npm root -g',{encoding:'utf8'}).trim();
  const dir=path.join(globalDir,bin);
  if(!fs.existsSync(path.join(dir,'ares-install.js')))throw Error('Install LG tools first with npm install -g @webos-tools/cli@3.2.6');
  return dir;
}
function paired(device){
  if(!/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,62}$/.test(device))throw Error('Invalid TV alias');
  const bin=cliFolder();
  return (command,...args)=>{
    try{
      return execFileSync(process.execPath,[path.join(bin,'ares-'+command+'.js'),'-d',device,...args],
        {encoding:'utf8',timeout:120000,maxBuffer:8388608,stdio:['ignore','pipe','pipe'],windowsHide:true});
    }catch(_){throw Error('LG command failed. Check the TV alias, power, network and Developer Mode.');}
  };
}
function installed(run){
  const rows=run('install','-F').split(/^\s*id\s*:\s*/m).slice(1);
  const app=rows.find(s=>s.split(/\r?\n/)[0].trim()===r.id);
  const v=app&&app.match(/^\s*version\s*:\s*(\S+)/m);
  if(!v||!r.valid(v[1]))throw Error('No installed Dinbox Guide version found. Install the IPK first.');
  return v[1];
}
function busy(run){
  const result=run('launch','-r');
  if(!result.trim()||/error|failed/i.test(result))throw Error('Could not check running apps.');
  return result.includes(r.id);
}
async function download(release){
  let url=release.url;
  const signal=AbortSignal.timeout(90000);
  for(let i=0;i<4;i++){
    const u=new URL(url);
    if(u.protocol!=='https:'||u.username||u.password||u.port||
      !['github.com','release-assets.githubusercontent.com','objects.githubusercontent.com'].includes(u.hostname))
      throw Error('Unexpected GitHub download host');
    const res=await fetch(url,{redirect:'manual',signal,credentials:'omit'});
    if([301,302,303,307,308].includes(res.status)){
      await res.body?.cancel();
      url=new URL(res.headers.get('location'),url).href;continue;
    }
    if(!res.ok)throw Error('Download failed. HTTP '+res.status);
    const bytes=Buffer.alloc(release.size);
    let cursor=0;
    for await(const chunk of res.body){
      if(cursor+chunk.length>bytes.length)throw Error('Package too large');
      bytes.set(chunk,cursor);cursor+=chunk.length;
    }
    if(cursor!==release.size||createHash('sha256').update(bytes).digest('hex')!==release.hash||
       bytes.toString('ascii',0,8)!=='!<arch>\n')throw Error('IPK verification failed');
    return bytes;
  }
  throw Error('Too many redirects');
}
async function update(run,check=false){
  const release=await r.latest(),current=installed(run);
  console.log('TV '+current+'  |  GitHub '+release.version);
  if(!r.newer(release.version,current))return 'Already current';
  if(check)return 'Update available';
  if(busy(run))return 'Waiting for Dinbox Guide to close';
  const bytes=await download(release);
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'dinbox-lg-'));
  const target=path.join(temp,release.file);
  try{
    fs.writeFileSync(target,bytes,{flag:'wx',mode:0o600});
    if(installed(run)!==current||busy(run))return 'Waiting for Dinbox Guide to close';
    run('install',target);
    if(installed(run)!==release.version)throw Error('LG did not confirm the new version');
    return 'Installed '+release.version;
  }finally{
    if(fs.existsSync(target))fs.unlinkSync(target);
    fs.rmdirSync(temp);
  }
}
async function main(){
  const args=process.argv.slice(2),watch=args.includes('--watch'),check=args.includes('--check');
  const device=args.find(a=>!a.startsWith('--'))||'lg-tv';
  if(args.some(a=>a.startsWith('--')&&!['--watch','--check'].includes(a)))throw Error('Use --watch or --check');
  const run=paired(device);
  if(watch)console.log('Automatic updates on. Keep this window open. Ctrl+C stops monitoring.');
  do{
    let minutes=10;
    try{
      const status=await update(run,check);
      console.log(status);
      if(!status.startsWith('Waiting'))minutes=360;
    }catch(e){if(!watch)throw e;console.error(e.message);}
    if(watch)await delay(minutes*60000);
  }while(watch);
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={download,installed,update};
