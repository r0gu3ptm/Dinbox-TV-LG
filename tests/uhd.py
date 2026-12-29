"""Synthetic account, native media events and app restarts. No provider traffic."""
from pathlib import Path
from urllib.parse import urlsplit,parse_qs
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',headless=True)
    p=browser.new_page(viewport={'width':1920,'height':1080})
    errors=[]; logins=[]; expired=False;version='1.10.0'
    p.on('pageerror',lambda e:errors.append(str(e)))
    def reply(route):
        u=urlsplit(route.request.url)
        if u.hostname=='api.github.com':
            assert not u.query and not route.request.headers.get('authorization')
            repo='r0gu3ptm/Dinbox-TV-LG'
            assert u.path=='/repos/'+repo+'/releases/latest'
            file='uk.co.mihaipopa.app.dinboxguide_'+version+'_all.ipk'
            data={'tag_name':'v'+version,'assets':[dict(name=file,state='uploaded',size=99,digest='sha256:'+'a'*64,
                browser_download_url='https://github.com/'+repo+'/releases/download/v'+version+'/'+file)]}
            route.fulfill(json=data,headers={'Access-Control-Allow-Origin':'*'})
            return
        assert u.scheme=='https' and u.hostname=='portal.dinbox.tv'
        q=parse_qs(u.query); r={}
        if u.path.endswith('/login/'):
            logins.append(q['sess_key'])
            r={'authkey':'fixture-key'}
        elif u.path.endswith('/application/list/'):
            assert q['authkey']==['fixture-key'] and q['sess_key']==logins[-1]
            if expired:r={'error':403}
        elif u.path.endswith('/channel/list/'):
            r={'channels':[dict(id=i,name=n,has_subscription=1) for i,n in enumerate(
                ['Eurosport 4K','Prima 4K','Digi 24 HD','Other UHD','Protected 4K','Local 4K','Valid 4K',
                 'Eurosport 1 HD','Prima Sport 1 HD'],1)]}
        elif u.path.endswith('/channel/list/programs/'):
            import time
            now=int(time.time())
            r={'channels':[dict(id=i,programs=[dict(name='Live event',begin_time=now-60,end_time=now+600+(i==9))]) for i in (1,2,8,9)]}
        elif u.path.endswith('/channel/url/'):
            i=q['cid'][0]
            r={'uri':('https' if i=='4' else 'http')+'://'+('localhost' if i=='6' else 'media.example.test')+'/'+i+'.m3u8?play=test'}
            if i=='5':r['drm']={'license_url':'https://example.test'}
        txt="var config={client_id:1,api_key:'sample',api_url:'/api'};" if u.path=='/client.js' else json.dumps(r)
        route.fulfill(body=txt,headers={'Access-Control-Allow-Origin':'*'})
    p.route('http://**/*',reply);p.route('https://**/*',reply)
    p.add_init_script("""(()=>{
      window.sources=[];
      const proto=HTMLMediaElement.prototype;
      Object.defineProperty(proto,'src',{set(x){this.uri=x;sources.push(x)},get(){return this.uri||''}});
      proto.play=function(){
        const ok=this.src.startsWith('http:')||this.src.includes('/7.m3u8');
        if(!ok)Object.defineProperty(this,'error',{value:{code:4}});
        setTimeout(()=>this.dispatchEvent(new Event(ok?'playing':'error')),5);
        return Promise.resolve();
      };
    })()""")
    p.set_default_timeout(4500)
    p.goto((root/'app/index.html').as_uri())
    def login():
        p.fill('#account','1111');p.fill('#pass','synthetic-password');p.click('#login');p.wait_for_selector('#guide')
    login()
    p.wait_for_selector('#updateButton.upgrade')
    p.click('#updateButton');p.wait_for_selector('#skip')
    assert version in p.inner_text('#updateTitle')
    p.keyboard.press('ArrowRight');p.keyboard.press('Enter')
    assert p.is_hidden('#updates') and p.inner_text('#updateButton')=='Updates'
    data=p.evaluate('localStorage.guideSessionV1')
    assert data and 'fixture-key' not in data and 'synthetic-password' not in data
    p.reload();p.wait_for_selector('#guide')
    p.wait_for_timeout(150)
    assert p.inner_text('#updateButton')=='Updates'
    version='1.11.0'
    p.click('#updateButton');p.wait_for_selector('#skip')
    assert version in p.inner_text('#updateButton')
    p.keyboard.press('Enter')
    assert p.inner_text('#updateButton')=='Updates'
    print('PASS update badge, skip, next release and later')
    assert len(logins)==1
    p.click('#language [lang=ro]')
    assert p.inner_text('#updateButton')=='Actualizări'
    p.reload();p.wait_for_selector('#guide')
    assert p.get_attribute('html','lang')=='ro' and len(logins)==1
    p.click('#updateButton');p.wait_for_selector('#skip')
    assert 'este disponibilă' in p.inner_text('#updateTitle')
    assert p.inner_text('#skip')=='Omite această versiune'
    p.keyboard.press('Escape')
    def select(i,mode):
        p.locator('.channel').nth(i-1).click()
        p.wait_for_selector('#live[data-mode="'+mode+'"]')
    def back():p.keyboard.press('Escape')
    select(1,'consent')
    assert p.inner_text('#httpTitle')=='Încerci redarea fără criptare?'
    assert 'Aceeași emisiune' in p.inner_text('#consentHD')
    assert 'Eurosport 1 HD' in p.inner_text('#consentHD')
    assert p.evaluate('document.activeElement.id')=='declineHttp'
    p.evaluate("document.dispatchEvent(new KeyboardEvent('keydown',{keyCode:405}))")
    assert p.is_visible('#permission') and p.evaluate('document.activeElement.id')=='declineHttp'
    p.keyboard.press('Enter')
    assert p.evaluate('sources')==['https://media.example.test/1.m3u8?play=test']
    select(1,'consent');p.keyboard.press('ArrowRight');p.keyboard.press('Enter')
    p.wait_for_selector('#live[data-mode="playing"]')
    assert p.evaluate('sources.at(-1)')=='http://media.example.test/1.m3u8?play=test'
    back();select(1,'playing')
    assert p.evaluate('sources.slice(-2).map(x=>new URL(x).protocol)')==['https:','http:']
    back();select(2,'consent');assert p.is_hidden('#consentHD');back()
    select(1,'playing');back()
    for i in [3,4,5,6]:
        select(i,'failed');back()
    select(7,'playing');back()
    assert p.evaluate('sources.filter(s=>s.startsWith("http:")).length')==3
    p.reload();p.wait_for_selector('#guide');select(1,'consent')
    p.keyboard.press('ArrowDown');p.keyboard.press('Enter')
    p.wait_for_selector('#live[data-mode="failed"]')
    assert 'Eurosport 1 HD' in p.inner_text('#channelName') and p.evaluate('sources.at(-1)').startswith('https://media.example.test/8.')
    back()
    expired=True;p.reload();p.wait_for_selector('#account')
    assert 'Sesiunea salvată' in p.inner_text('#error')
    p.click('#language [lang=en]')
    assert 'Dinbox declined' in p.inner_text('#error')
    assert not p.evaluate('localStorage.guideSessionV1') and len(logins)==1
    expired=False;login();p.click('#out');p.wait_for_selector('#account')
    p.reload();p.wait_for_selector('#account')
    assert len(logins)==2 and not p.evaluate('localStorage.guideSessionV1') and not errors,errors
    print('PASS session restore, expiry, sign out, HTTPS first, consent, original HTTP only, HD, DRM, local host')
    browser.close()
