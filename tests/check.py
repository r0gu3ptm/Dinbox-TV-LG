"""Standalone UI test using synthetic subscriber and EPG fixtures only."""
import pathlib, json, time, urllib.parse, subprocess
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1]
now=int(time.time())
(root/'tools').mkdir(exist_ok=True)
clip=root/'tools/sample.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-f','lavfi','-i','testsrc2=size=640x360:rate=20',
    '-t','12','-an','-c:v','libx264','-preset','veryfast','-movflags','+faststart',str(clip)],check=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',headless=True)
    for isxml in [True,False]:
        locale='en-GB' if isxml else 'ro-RO'
        page=b.new_page(viewport={'width':1920,'height':1080},device_scale_factor=0.5,locale=locale)
        errors=[]; requests=[]; recordings=[]; category_calls=[]; tuned=[]
        category_mode='normal'
        page.on('pageerror',lambda e: errors.append(str(e)[:120]))
        testpw='fake_test_value'
        def handler(route):
            u=urllib.parse.urlsplit(route.request.url)
            path=u.path.rstrip('/').split('/')[-1]
            p=urllib.parse.parse_qs(u.query)
            requests.append(path)
            if path=='client.js':
                txt="var s={'client_id':1,'api_key':'synthetic','api_url':'/api'};"
            elif path=='login':
                assert p['password']==[testpw]
                txt='<response><error>0</error><authkey>tmp-key</authkey></response>' if isxml else '{"error":0,"authkey":"tmp-key"}'
            elif u.path.endswith('/program/category/list/'):
                assert p['authkey']==['tmp-key']
                groups=[(-1,'All'),(7,'Știri'),(7,'Duplicate'),(8,'Filme și seriale'),(9,'HD'),(10,'Empty')]
                groups.extend((n,'Group '+str(n)) for n in range(11,24))
                if category_mode=='offline':
                    txt='{"error":5}'
                elif isxml:
                    txt='<response><categories>'+''.join('<item><id>%d</id><name>%s</name></item>'%g for g in groups)+'</categories></response>'
                else:txt=json.dumps(dict(categories=[dict(id=k,name=v) for k,v in groups]))
            elif u.path.endswith('/program/category/channel/list/'):
                k=int(p['category_id'][0]);category_calls.append(k)
                assert p['authkey']==['tmp-key'] and k>0
                ids={7:[2,2,355,356,999],8:[1],9:[1,2,3],10:[]}.get(k,[k])
                if category_mode=='corrected' and k==9:ids=ids+[86]
                if category_mode=='partial' and k==9:txt='{"error":5}'
                elif isxml:txt='<response><programs>'+''.join('<item><id>%d</id></item>'%n for n in ids)+'</programs></response>'
                else:txt=json.dumps(dict(programs=[dict(id=n) for n in ids]))
            elif u.path.endswith('/channel/list/'):
                assert p['authkey']==['tmp-key']
                channels=[dict(id=str(i),name='PRO TV HD' if i==1 else 'Digi 24 HD' if i==2 else 'TVR 1 HD' if i==3 else 'Test channel '+str(i),has_subscription=int(i!=355),is_hidden=int(i==356),is_parent_control=int(i==354)) for i in range(1,357)]
                channels[85]['name']='AMC'
                channels[86]['name']='Renamed AXN'
                channels[94].update(name='Cinemaraton',is_parent_control=1)
                txt=json.dumps(dict(channels=channels)) if not isxml else '<response><channels>'+''.join('<channel>'+''.join('<%s>%s</%s>'%(k,v,k) for k,v in c.items())+'</channel>' for c in channels)+'</channels></response>'
            elif u.path.endswith('/channel/list/programs/'):
                assert route.request.method=='POST'
                guide=[dict(id=i,programs=[dict(name='Morning edition',begin_time=now-400,end_time=now+1200),dict(name='Next show', begin_time=now+1200,end_time=now+2500)]) for i in range(1,357)]
                txt=json.dumps(dict(channels=guide)) if not isxml else '<response><channels>'+''.join('<channel><id>'+str(c['id'])+'</id><programs>'+''.join('<program>'+''.join('<%s>%s</%s>'%(k,v,k) for k,v in x.items())+'</program>' for x in c['programs'])+'</programs></channel>' for c in guide)+'</channels></response>'
            elif u.path.endswith('/program/list/'):
                assert p['cid']!=['354']
                assert int(p['time_to'][0])-int(p['time_from'][0])==7*86400
                items=[dict(id=i,begin_time=now-400-i*1200,end_time=now-400-(i-1)*1200,
                    name='Morning edition' if i==0 else 'Recorded show '+str(i),has_record=int(i!=4),
                    channel_id=-1 if i!=5 else 999,has_subscription=int(i!=3),blocked=int(i==2)) for i in range(25)]
                for x in items:x['id']+=100
                txt=json.dumps(dict(programs=items)) if not isxml else '<response><programs>'+''.join('<program>'+''.join('<%s>%s</%s>'%(k,v,k) for k,v in x.items())+'</program>' for x in items)+'</programs></response>'
            elif u.path.endswith('/program/url/'):
                assert p['cid']==['2'] and p['redirect']==['0'] and p['authkey']==['tmp-key']
                recordings.append(p)
                uri='https://video.example.test/stream.mp4'
                txt='<response><uri>'+uri+'</uri></response>' if isxml else json.dumps({'uri':uri})
            elif path=='programs':txt='{"programs":[]}'
            elif path=='url':
                assert p['redirect']==['0'] and p['authkey']==['tmp-key']
                tuned.append(int(p['cid'][0]))
                assert tuned[-1] in [1,2,3,353]
                if requests.count('url')==1:txt='{"error":403}'
                else:
                    uri='http://video.example.test/stream.mp4'
                    txt='<response><uri>'+uri+'</uri></response>' if isxml else json.dumps({'uri':uri})
            else:txt='{"error":0}'
            route.fulfill(body=txt,headers={'Access-Control-Allow-Origin':'*','Content-Type':'text/plain'})
        page.route('https://api.github.com/**',lambda r:r.abort())
        page.route('https://portal.dinbox.tv/**',handler)
        page.route('https://video.example.test/stream.mp4',lambda r:r.fulfill(path=str(clip),content_type='video/mp4'))
        page.goto((root/'app/index.html').as_uri())
        page.wait_for_timeout(350)
        if errors or not page.locator('#account').is_visible():raise ValueError((errors,page.locator('#error').text_content(),requests))
        assert page.get_attribute('html','lang')==locale[:2]
        if not isxml:
            assert page.inner_text('h1')=='Bine ai revenit!'
            page.click('#login')
            assert 'Introdu numărul' in page.inner_text('#error')
            page.fill('#account','111')
            page.keyboard.press('ArrowUp')
            assert page.evaluate("document.activeElement.id")=='language'
            page.keyboard.press('Enter')
            assert page.inner_text('h1')=='Welcome back.' and 'Enter your' in page.inner_text('#error')
            page.keyboard.press('ArrowRight')
            page.keyboard.press('ArrowDown')
            assert page.input_value('#account')=='111' and page.inner_text('h1')=='Bine ai revenit!'
            page.reload();page.wait_for_selector('#account')
        page.screenshot(path=str(root/'tools/welcome.png'),scale='device')
        page.fill('#account','111');page.keyboard.press('Enter');page.keyboard.type(testpw);page.keyboard.press('Enter')
        page.wait_for_timeout(570)
        if not page.locator('#guide').is_visible():raise ValueError((page.locator('#error').text_content(),requests,errors))
        assert page.locator('#counts').get_attribute('data-subscribed')=='354'
        assert page.locator('#counts').get_attribute('data-epg')=='352',page.locator('#counts').inner_text()
        if not isxml:
            assert '354 de canale' in page.inner_text('#counts')
            assert page.inner_text('#refresh')=='Reîncarcă'
            assert page.inner_text('#out')=='Deconectare'
            assert page.inner_text('#updateButton')=='Actualizări'
            page.keyboard.press('ArrowUp');page.keyboard.press('ArrowUp')
            assert page.evaluate('document.activeElement.id')=='language'
            page.keyboard.press('ArrowLeft')
            assert page.inner_text('#refresh')=='Refresh'
            page.keyboard.press('Enter');page.keyboard.press('ArrowDown');page.keyboard.press('ArrowDown')
            assert 'PRO TV HD' in page.locator(':focus').inner_text()
        page.screenshot(path=str(root/'tools/guide.png'),scale='device')
        def yellow():
            page.evaluate("document.dispatchEvent(new KeyboardEvent('keydown',{keyCode:405,cancelable:true}))")
        def menu_ready():
            page.wait_for_selector('#categoryList button:nth-child(3)',timeout=5000)
        assert not category_calls
        page.keyboard.press('ArrowUp');page.keyboard.press('ArrowLeft')
        assert page.evaluate('document.activeElement.id')=='categories'
        page.keyboard.press('Enter');menu_ready()
        assert page.locator('#categoryList button').count()==17
        assert sorted(category_calls)==list(range(7,24))
        assert page.locator('#categoryList small').all_text_contents()[:4]==['354','1','2','3']
        assert page.inner_text('#categoryTitle')==('Categories' if isxml else 'Categorii')
        page.keyboard.press('ArrowDown')
        page.screenshot(path=str(root/'tools'/('categories-'+locale+'.png')),scale='device')
        page.keyboard.press('Enter')
        assert page.inner_text('#categoryLabel')=='Știri' and page.inner_text('#page')=='1 / 1'
        assert 'Digi 24 HD' in page.locator(':focus').inner_text()
        page.fill('#search','PRO');assert page.is_visible('#empty')
        page.keyboard.press('Escape');assert page.inner_text('#page')=='1 / 1'
        yellow();menu_ready();page.keyboard.press('PageDown');page.keyboard.press('PageDown')
        assert page.locator('#categoryList').evaluate('el=>el.scrollTop>0')
        page.keyboard.press('Escape')
        assert page.inner_text('#page')=='1 / 1' and len(category_calls)==17
        page.keyboard.press('Escape')
        assert page.inner_text('#page')=='1 / 354'
        yellow();menu_ready();page.locator('#categoryList button').nth(2).click()
        assert page.inner_text('#page')=='1 / 2'
        category_mode='corrected';page.click('#refresh')
        page.locator('#page').filter(has_text='1 / 1').wait_for(timeout=5000)
        assert 'AMC' not in page.inner_text('#rows')
        page.keyboard.press('Escape')
        for category_mode in ['corrected','partial','offline','normal']:
            page.click('#refresh');page.click('#categories')
            if category_mode=='offline':
                page.wait_for_selector('#categoryList button:nth-child(2)')
                assert page.locator('#categoryList button').count()==2
                category_mode='normal';page.locator('#categoryList button').last.click()
            menu_ready()
            counts=page.locator('#categoryList small').all_text_contents()
            assert counts[2]==('2' if category_mode=='normal' else '1')
            if category_mode=='corrected':assert counts[3]=='4'
            if category_mode=='partial':assert page.locator('#categoryList button:not([aria-pressed])').count()==1
            page.locator('#categoryList button').first.click()
        print('OK categories, subscription, overlap, filters, failure, retry, portal corrections and Back')
        assert page.locator('.channel').count()==7
        page.keyboard.press('ArrowRight')
        assert page.locator('#page').inner_text().startswith('8 /')
        page.keyboard.press('i')
        assert page.locator('#detail').is_visible()
        page.keyboard.press('Escape')
        yellow();menu_ready();page.locator('#categoryList button').nth(1).click()
        page.fill('#search','digi')
        if not isxml:
            page.click('#language [lang=en]');page.click('#language [lang=ro]');page.click('#language [lang=ro]')
            assert page.get_attribute('html','lang')=='ro'
            assert page.input_value('#search')=='digi' and requests.count('login')==1
            page.focus('#search')
        assert page.locator('.channel').count()==1
        page.keyboard.press('ArrowDown')
        assert 'Digi 24 HD' in page.locator(':focus').inner_text()
        page.keyboard.press('Enter')
        page.locator('#again').wait_for(timeout=4000)
        assert '403' in page.locator('#message').inner_text()
        if not isxml:assert page.inner_text('#message')=='TV în direct · Eroare Dinbox 403'
        page.keyboard.press('Enter')
        def wait_video():
            for _ in range(50):
                page.wait_for_timeout(120)
                if page.evaluate("document.querySelector('#stream')?.currentTime>0.4"): return
            raise AssertionError(page.locator('#message').text_content())
        wait_video()
        assert page.locator('#stream').bounding_box()==dict(x=0,y=0,width=1920,height=1080)
        assert page.locator('#channelName').inner_text().endswith('Digi 24 HD')
        assert tuned==[2,2]
        yellow()
        assert 'other unlocked' in page.inner_text('#message') if isxml else 'alt canal' in page.inner_text('#message')
        assert tuned==[2,2]
        if not isxml:
            assert page.inner_text('#kind')=='ÎN DIRECT'
            assert page.inner_text('#toggle')=='Pauză'
            assert page.inner_text('#nowTitle')=='Morning edition'
        page.keyboard.press('Enter')
        assert not page.locator('#overlay').is_visible()
        page.evaluate("document.dispatchEvent(new KeyboardEvent('keydown',{keyCode:461}))")
        assert page.locator('#stream').count()==0 and 'Digi 24 HD' in page.locator(':focus').inner_text()
        page.locator('.channel').first.click()
        wait_video()
        def press(code):
            page.evaluate("k=>document.dispatchEvent(new KeyboardEvent('keydown',{keyCode:k,cancelable:true}))",code)
        def wait_mode(mode):
            page.locator('#live[data-mode="'+mode+'"]').wait_for(timeout=6000)
        def seconds():return page.locator('#stream').evaluate('v=>v.currentTime')
        press(19)
        wait_mode('paused')
        if not isxml:assert page.inner_text('#toggle')=='Reia'
        frozen=seconds()
        page.wait_for_timeout(500)
        assert seconds()==frozen and len(recordings)==1 and recordings[-1]['tv_pause']==['1']
        held=int(recordings[0]['time'][0])
        press(415)
        wait_video()
        assert page.locator('#live').get_attribute('data-source')=='archive'
        assert len(recordings)==1 and abs(int(page.locator('#live').get_attribute('data-position'))-held)<3
        page.keyboard.press('ArrowLeft')
        page.wait_for_timeout(800)
        wait_video()
        assert abs(held-int(recordings[-1]['time'][0])-30)<3
        page.screenshot(path=str(root/'tools/replay.png'),scale='device')
        press(406);wait_video()
        assert int(recordings[-1]['time'][0])==now-400
        press(403);wait_video()
        assert page.locator('#live').get_attribute('data-source')=='live'
        page.click('#back')
        press(404)
        page.locator('button.record').last.wait_for(timeout=3000)
        assert page.locator('.record').count()==21
        if not isxml:
            assert '21 de înregistrări' in page.inner_text('#archiveInfo')
            assert page.inner_text('.record .on')=='De la început'
        page.keyboard.press('ArrowUp')
        page.screenshot(path=str(root/'tools/archive.png'),scale='device')
        page.keyboard.press('Enter')
        wait_video()
        assert recordings[-1]['pid']==['101'] and int(recordings[-1]['time'][0])==now-1600
        press(19);wait_mode('paused');frozen=seconds()
        page.wait_for_timeout(400);assert seconds()==frozen
        press(415);wait_mode('playing');page.wait_for_timeout(600);assert seconds()>frozen
        press(461)
        print('OK archive entitlement, live pause, prepared resume, rewind, start over, go live, past replay, archive pause/resume')
        previous=len(requests)
        assert page.inner_text('#categoryLabel')=='Știri'
        yellow();menu_ready();page.locator('#categoryList button').first.click()
        page.fill('#search','channel 354')
        page.locator('.channel').first.click()
        assert 'PIN' in page.locator('#shows').inner_text() and len(requests)==previous
        page.keyboard.press('Escape')
        print('OK full screen, playback, retry, Back, filter & focus restoration, PIN lock')
        page.fill('#search','digi')
        page.locator('.channel').first.click();wait_video()
        def playing(cid):
            wait_mode('playing')
            assert tuned[-1]==cid and page.locator('#stream').count()==1
            assert page.is_hidden('#guide') and page.inner_text('#channelName').split()[0]==str(cid)
            assert page.get_attribute('#live','data-source')=='live'
        assert page.inner_text('#nextChannel')==('Next channel' if isxml else 'Canalul următor')
        page.keyboard.press('Enter');assert page.is_hidden('#overlay')
        press(404);playing(1)
        press(428);playing(353)
        press(427);playing(1)
        page.click('#nextChannel');playing(2)
        press(40);wait_mode('paused')
        yellow();playing(3)
        page.click('#prevChannel');playing(2)
        press(406);wait_mode('playing')
        assert page.get_attribute('#live','data-source')=='archive'
        page.mouse.move(800,500);page.mouse.wheel(0,-100)
        page.wait_for_function("document.querySelector('#channelName').textContent.includes('TVR 1 HD')")
        playing(3)
        press(461)
        assert 'TVR 1 HD' in page.locator(':focus').inner_text() and not page.input_value('#search')
        yellow();menu_ready();page.locator('#categoryList button').nth(3).click()
        assert page.inner_text('#categoryLabel')=='HD'
        page.locator('.channel').last.click();playing(3)
        yellow();playing(1)
        page.evaluate("""[405,405,404].forEach(keyCode=>document.dispatchEvent(new KeyboardEvent('keydown',{keyCode})))""")
        playing(2);page.wait_for_timeout(350);playing(2)
        press(461)
        assert page.inner_text('#page')=='2 / 3' and 'Digi 24 HD' in page.locator(':focus').inner_text()
        print('OK zapping, wrap, locked channels, hidden overlay, paused/replay to live, rapid keys, category and guide focus')
        page.click('#out');page.wait_for_timeout(180)
        assert page.is_hidden('#categoryPanel') and not page.inner_text('#categoryList')
        assert not page.locator('#pass').input_value()
        assert set(page.evaluate('Object.keys(localStorage)'))==({'guideDevice'} if isxml else {'guideDevice','guideLanguage'})
        if not isxml:assert page.inner_text('h1')=='Bine ai revenit!'
        assert not errors,errors
        print('OK', 'XML' if isxml else 'JSON','354 visible, 352 with EPG, remote controls, search, sign-out, storage')
        page.close()
    b.close()
