const assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto');
const {GuideRelease:r}=require('../app/release.js');
const {update}=require('../updater.cjs');
assert.equal(r.version,require('../app/appinfo.json').version);
assert.equal(r.id,require('../app/appinfo.json').id);
assert(r.newer('1.10.0','1.9.0')&&!r.newer('1.1.2','1.10.0')&&!r.valid('1.0.1-beta'));
const bytes=Buffer.from('!<arch>\nsynthetic'),file=r.id+'_1.0.1_all.ipk';
const url='https://github.com/'+r.repo+'/releases/download/v1.0.1/'+file;
const asset={browser_download_url:url,state:'uploaded',name:file,size:bytes.length,digest:'sha256:'+crypto.createHash('sha256').update(bytes).digest('hex')};
const release={tag_name:'v1.0.1',assets:[asset]};
let v='1.0.0',running=false,corrupt=false,writes=0;
global.fetch=async address=>{
  if(address===url)return new Response(corrupt?Buffer.alloc(bytes.length):bytes);
  assert.equal(address,'https://api.github.com/repos/'+r.repo+'/releases/latest');
  return Response.json(release);
};
function run(cmd,arg){
 if(cmd==='launch')return running?r.id:'[Info] idle';
 if(arg==='-F')return 'id : unrelated\nversion : 0.0.2\nid : '+r.id+'\ntitle : Dinbox Guide\nversion : '+v+'\n';
 assert.deepEqual(fs.readFileSync(arg),bytes);writes++;v='1.0.1';
}
(async()=>{
  release.prerelease=true;await assert.rejects(update(run),/Invalid release/);release.prerelease=false;
  asset.browser_download_url='https://example.test/extra';await assert.rejects(update(run),/checksum/);
  asset.browser_download_url=url;running=true;assert.match(await update(run),/^Waiting/);
  running=false;corrupt=true;await assert.rejects(update(run),/verification/);corrupt=false;
  assert.match(await update(run,true),/available/);assert.equal(writes,0);
  assert.match(await update(run),/^Installed/);assert.equal(writes,1);
  assert.match(await update(run),/current/);assert.equal(writes,1);
  console.log('PASS release checks, wrong URL, tampered IPK, playback guard, upgrade and current version');
})().catch(e=>{console.error(e);process.exitCode=1;});
