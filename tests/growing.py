"""Offline test of a growing archive with real media. Do not contact Dinbox."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,time,datetime,json
root=Path(__file__).resolve().parents[1]
work=root/'tools'/'hls-fixture'
work.mkdir(exist_ok=True,parents=True)
subprocess.run(['ffmpeg','-v','error','-y','-f','lavfi','-i','testsrc2=s=640x360:r=25',
    '-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-t','34','-c:v','libx264',
    '-preset','ultrafast','-g','50','-sc_threshold','0','-c:a','aac','-f','hls',
    '-hls_list_size','0','-hls_time','2','feed.m3u8'],check=True,cwd=work)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',headless=True)
    p=browser.new_page(viewport={'width':1920,'height':1080})
    p.on('pageerror',lambda e:print('error:',str(e)[:250]))
    opened=time.monotonic()
    reads=[]
    def reply(route):
        path=route.request.url.split('/')[-1]
        if path=='guide.m3u8':
            data='#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=1200000\nfeed.m3u8\n'
        elif path=='feed.m3u8':
            n=min(17,5+int((time.monotonic()-opened)//2))
            if len(reads) in [1,4]:n=reads[-1]
            reads.append(n)
            data='#EXTM3U\n#EXT-X-VERSION:3\n#EXT-X-TARGETDURATION:2\n#EXT-X-MEDIA-SEQUENCE:0\n#EXT-X-PLAYLIST-TYPE:VOD\n'
            data+='#EXT-X-PROGRAM-DATE-TIME:2026-12-28T10:01:00.000Z\n'
            data+=''.join('#EXTINF:2,\nfeed'+str(i)+'.ts\n' for i in range(n))+'#EXT-X-ENDLIST\n'
        elif path.startswith('feed') and path.endswith('.ts'):
            data=(work/path).read_bytes()
        else:data="{}"
        route.fulfill(body=data,content_type='video/mp2t' if path.endswith('.ts') else 'application/vnd.apple.mpegurl',headers={'Access-Control-Allow-Origin':'*'})
    p.route('https://**/*',reply)
    p.goto((root/'app/index.html').as_uri())
    p.evaluate("""()=>{
        const start=Date.parse('2026-12-28T10:01:00Z')/1000;
        const d={now:()=>start+40,recording:async()=> 'https://video.example.test/guide.m3u8'};
        document.querySelector('#live').hidden=false;
        window.t=LiveTV({db:d,logo:()=>'',time:String,returnToGuide:()=>{}});
        t.tune({name:'Fixture',num:1,shows:[]},{start,end:start+600,title:'Growing replay'},start);
    }""")
    samples=[]
    for i in range(24):
        p.wait_for_timeout(1000)
        data=p.evaluate("""()=>{const v=document.querySelector('#stream'), r=document.querySelector('#live');
            return [r.dataset.mode, v&&v.currentTime,JSON.parse(r.dataset.health)]}""")
        mode,clock,s=data
        if i in [0,3,11,19] or mode=='failed':print(mode,clock,s,flush=True)
        if mode=='failed' or s['engine']!='growing':raise AssertionError(data)
        if clock:samples.append(clock)
        if clock and clock>18:break
    assert clock>18 and s['joins']>=3 and s['updates']>2 and s['firstEnd']==10,(data,reads)
    assert not any(s[k] for k in ('waits','stalls','restarts','skips')),s
    assert all(b>a for a,b in zip(samples,samples[1:]))
    p.evaluate('()=>t.close()')
    assert not p.locator('#stream').count()
    print('PASS',data)
    browser.close()
