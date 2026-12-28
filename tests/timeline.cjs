const assert=require('node:assert/strict');
const {Timeline,parse}=require('../app/continuous.js');
const origin='https://example.test/media/master.m3u8';
function section(first,last,key='a'){
  const start=new Date(Date.UTC(2026,0,1)+6000*first).toISOString();
  let list='#EXTM3U\n#EXT-X-PLAYLIST-TYPE:VOD\n#EXT-X-PROGRAM-DATE-TIME:'+start+'\n';
  for(let i=first;i<=last;i++)list+='#EXTINF:6,\nseg'+i+'.ts?k='+key+'\n';
  return parse(list+'#EXT-X-ENDLIST\n',origin).parts;
}
const t=new Timeline();
assert(t.append(section(0,5)));
assert.equal(t.seconds,30);
assert(t.append(section(0,5)));
assert.equal(t.seconds,30);
assert(t.append(section(2,9,'b')));
assert.equal(t.seconds,54);
assert.equal(t.parts.length,9);
assert(!t.render().includes('ENDLIST'));
assert(!t.append(section(11,15)));
assert.equal(t.seconds,54);
assert(t.append(section(7,12,'c'),true));
assert.equal(t.seconds,78);
assert(t.render().includes('ENDLIST'));
for(let i=0;i<t.parts.length;i++)assert(t.parts[i].url.includes('/seg'+i+'.ts'));
for(const extra of ['#EXT-X-DISCONTINUITY','#EXT-X-KEY:METHOD=AES-128','#EXT-X-MAP:URI="init.mp4"']){
 assert.throws(()=>parse('#EXTM3U\n'+extra+'\n#EXTINF:6,\n1.ts\n',origin));
}
assert.throws(()=>parse('#EXTM3U\n#EXTINF:6,\nhttp://example.test/1.ts\n',origin));
console.log('PASS repeat, overlap, rotating links, missing interval, end, unsupported manifest and HTTPS guards');
