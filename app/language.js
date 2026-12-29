'use strict';
// English source strings are the keys. Provider titles, names and codes are
// inserted after translation, as plain text.
window.GuideLanguage=(()=>{
 const ro={
   'TV guide':'Ghid TV',
   'Switch to Romanian':'Schimbă limba în engleză',
   'Welcome back.':'Bine ai revenit!',
   'Sign in to see your channels and TV guide.':'Autentifică-te pentru a vedea canalele și ghidul TV.',
   'Subscriber number':'Număr de abonat',
   'Your number':'Numărul tău de abonat',
   'Password':'Parolă',
   'Your password':'Parola ta',
   'Sign in':'Autentificare',
   'Sign out':'Deconectare',
   'Try again':'Încearcă din nou',
   'Cancel':'Anulează',
   'This TV remembers your session until it expires or you sign out. Your password is never saved.':'Televizorul păstrează sesiunea până când expiră sau te deconectezi. Parola nu se salvează.',
   'Connecting':'Conectare',
   'Signed out':'Deconectat',
   'Checking Dinbox':'Se verifică legătura cu Dinbox',
   'Connected to Dinbox':'Conectat la Dinbox',
   'Enter your subscriber number and password.':'Introdu numărul de abonat și parola.',
   'Signing in':'Autentificare',
   'Restoring your session':'Se reia sesiunea',
   'Signed in. Loading your channels':'Autentificare reușită. Se încarcă lista de canale',
   'Signed in. No visible subscribed channels out of {0} returned.':'Autentificare reușită. Niciun canal vizibil în abonament din cele {0} primite.',
   'Dinbox declined the saved session. Please sign in again.':'Sesiunea salvată nu mai este validă. Autentifică-te din nou.',
   'Signed in':'Autentificat',
   'Connection check':'Verificarea conexiunii',
   'Session not saved':'Sesiunea nu s-a salvat',
   'Unable to clear storage. Please clear this app’s data on the TV.':'Ștergerea nu a reușit. Șterge datele aplicației din setările televizorului.',
   'Your channels':'Canalele tale',
   'Categories':'Categorii',
   'All channels':'Toate canalele',
   'Loading categories…':'Se încarcă lista de categorii…',
   'Loading categories… {0} / {1}':'Se încarcă lista de categorii… {0} / {1}',
   'Categories unavailable. Try again.':'Categoriile nu sunt disponibile. Încearcă din nou.',
   'Some categories could not load.':'Unele categorii nu s-au încărcat.',
   '↑ ↓   Choose a category     OK   Apply':'↑ ↓   Alege categoria     OK   Aplică',
   '{0} of {1} channels':'{0} din {1} canale',
   'Find a channel':'Caută un canal',
   'Refresh':'Reîncarcă',
   'Channel':'Canal',
   'On now':'Acum',
   'Up next':'Urmează',
   '↑ ↓   Channels     ← →   Page     OK   Watch live':'↑ ↓   Canale     ← →   Pagină     OK   Vezi în direct',
   'Loading EPG…':'Se încarcă programul…',
   'Loading TV guide':'Se încarcă ghidul TV',
   'No additional listings':'Nicio emisiune nouă',
   'Partial guide':'Ghid incomplet',
   'No matching channels':'Niciun canal găsit',
   'No listing':'Program indisponibil',
   'PIN protected':'Protejat cu PIN',
   'Schedule & archive':'Program și arhivă',
   'SCHEDULE & ARCHIVE':'PROGRAM ȘI ARHIVĂ',
   '← Back to guide':'← Înapoi la ghid',
   '↑ ↓  Browse  ·  ← →  Day  ·  OK  Play':'↑ ↓  Navigare  ·  ← →  Zi  ·  OK  Redare',
   'Checking Dinbox recordings…':'Se verifică arhiva Dinbox…',
   'Start over':'De la început',
   'Replay':'Redare',
   'This is a PIN-protected channel.':'Acest canal este protejat cu PIN.',
   'Loading schedule…':'Se încarcă programul…',
   'No listings available.':'Program indisponibil.',
   'Archive unavailable':'Arhivă indisponibilă',
   'No recordings available for this channel.':'Acest canal nu are înregistrări disponibile.',
   'Live TV':'TV în direct',
   'Previous channel':'Canalul anterior',
   'Next channel':'Canalul următor',
   'No other unlocked channel in this category.':'Nu există alt canal deblocat în această categorie.',
   '4K LIVE TV':'TV 4K ÎN DIRECT',
   'Try unencrypted playback?':'Încerci redarea fără criptare?',
   'This channel didn’t start over HTTPS. Using HTTP can expose your temporary playback link and video to others on your network. Sign-in stays on HTTPS.':'Canalul nu a pornit prin HTTPS. Prin HTTP, alte persoane din rețea pot vedea linkul temporar și transmisia. Autentificarea rămâne pe HTTPS.',
   'Back to guide':'Înapoi la ghid',
   'Allow HTTP for this channel':'Permite HTTP pe acest canal',
   '← TV guide':'← Ghid TV',
   'UP NEXT':'URMEAZĂ',
   'Go live':'În direct',
   'Live broadcast':'Transmisie în direct',
   'PAUSED':'PAUZĂ',
   'ARCHIVE':'ARHIVĂ',
   'REPLAY':'RELUARE',
   'LIVE':'ÎN DIRECT',
   'Resume':'Reia',
   'Pause':'Pauză',
   'Live':'În direct',
   '{0}s behind live':'cu {0} s în urmă',
   'Play':'Redă',
   'Same listing on {0}  →':'Aceeași emisiune pe {0}  →',
   'The 4K stream did not start. Check the connection and whether this TV can decode 2160p video.':'Transmisia 4K nu a pornit. Verifică rețeaua și dacă televizorul poate reda conținut 2160p.',
   'The stream is taking too long to respond.':'Transmisia nu răspunde la timp.',
   'Starting replay…':'Se pornește reluarea…',
   'Starting 4K over HTTP…':'Se pornește transmisia 4K prin HTTP…',
   'Starting live TV…':'Se pornește transmisia în direct…',
   'Press OK to start playback.':'Apasă OK pentru a porni redarea.',
   'The TV could not start this stream.':'Televizorul nu a putut porni transmisia.',
   'Opening recording…':'Se deschide înregistrarea…',
   'Connecting to {0}…':'Conectare la {0}…',
   'Buffering…':'Se încarcă…',
   'The live stream ended.':'Transmisia în direct s-a încheiat.',
   'This 4K stream could not play on this TV. Try an HD channel in the guide.':'Televizorul nu a putut reda transmisia 4K. Încearcă un canal HD din ghid.',
   'The connection to the channel was lost.':'Conexiunea la canal s-a întrerupt.',
   'The TV could not decode this stream.':'Televizorul nu a putut decoda transmisia.',
   'The stream is unavailable or unsupported on this TV.':'Transmisia este indisponibilă sau incompatibilă cu televizorul.',
   'Could not play this channel.':'Canalul nu a putut fi redat.',
   'Preparing replay…':'Se pregătește reluarea…',
   'Unable to open this channel.':'Canalul nu a putut fi deschis.',
   'Preparing recording…':'Se pregătește înregistrarea…',
   'Pause is unavailable for this programme.':'Pauza nu este disponibilă pentru această emisiune.',
   'No Dinbox recording for this programme.':'Emisiunea nu este disponibilă în arhiva Dinbox.',
   'Updates':'Actualizări',
   'Update {0}':'Actualizare {0}',
   'Checking GitHub…':'Se verifică versiunea pe GitHub…',
   'Installed version {0}':'Versiunea instalată este {0}',
   'Version {0} is available':'Versiunea {0} este disponibilă',
   'You’re up to date':'Ai cea mai nouă versiune',
   'Close Dinbox Guide and run Update-LG.cmd on your paired PC. Or install the latest .ipk with webOS Dev Manager.':'Închide Dinbox Guide și rulează Update-LG.cmd pe calculatorul asociat. Poți instala și cel mai nou fișier .ipk cu webOS Dev Manager.',
   'Installed version {0} · Stable releases are checked automatically.':'Versiunea instalată este {0}. Aplicația caută automat versiuni stabile noi.',
   'Later':'Mai târziu',
   'Close':'Închide',
   'Skip this version':'Omite această versiune',
   'Couldn’t check for updates':'Verificarea actualizărilor a eșuat',
   'Version {0} is installed. Try again later or check GitHub on your computer.':'Versiunea instalată este {0}. Încearcă mai târziu sau verifică pe GitHub de pe calculator.',
   'Configuration':'Configurare',
   'Settings':'Setări',
   'Login':'Autentificare',
   'Applications':'Aplicații',
   'Account':'Cont',
   'Channels':'Canale',
   'Archive':'Arhivă',
   'Programme':'Emisiune',
   'The request could not be completed':'Cererea nu a putut fi finalizată',
   'Unexpected response from Dinbox':'Răspuns neașteptat de la Dinbox',
   'Dinbox error {0}':'Eroare Dinbox {0}',
   'Dinbox declined the request':'Dinbox a refuzat cererea',
   'Response unavailable':'Răspuns indisponibil',
   'Request timed out':'Timpul de așteptare a expirat',
   'Cannot reach Dinbox over HTTPS':'Conexiunea la Dinbox prin HTTPS nu a reușit',
   'Please sign in again':'Autentifică-te din nou',
   'Portal settings unavailable':'Setările portalului sunt indisponibile',
   'No active session returned':'Dinbox nu a returnat o sesiune activă',
   'Channel unavailable':'Canal indisponibil',
   'This channel is restricted':'Accesul la acest canal este restricționat',
   'This stream requires a licensed player':'Transmisia necesită un player cu licență',
   'Dinbox did not return a playable link':'Dinbox nu a furnizat un link de redare valid',
   'Unsupported link':'Link incompatibil',
   'This recording is unavailable':'Înregistrarea nu este disponibilă'
 };
 const key='guideLanguage';
 let code=/^ro(?:[-_]|$)/i.test(navigator.language)?'ro':'en';
 try{const saved=localStorage.getItem(key);if(saved==='en'||saved==='ro')code=saved;}catch(_){}
 const t=(source,...args)=>{
   const value=code==='ro'&&Object.prototype.hasOwnProperty.call(ro,source)?ro[source]:source;
   return args.length?value.replace(/\{(\d+)\}/g,(_,i)=>args[i]):value;
 };
 const labels=Array.from(document.querySelectorAll('[data-i18n]'),el=>[el,el.textContent]);
 const hints=Array.from(document.querySelectorAll('[placeholder]'),el=>[el,el.placeholder]);
 function apply(){
   document.documentElement.lang=code;
   for(const [el,text] of labels)el.textContent=t(text);
   for(const [el,text] of hints)el.placeholder=t(text);
   document.getElementById('language').setAttribute('aria-label',t('Switch to Romanian'));
   document.getElementById('live').setAttribute('aria-label',t('Live TV'));
 }
 function toggle(){
   code=code==='en'?'ro':'en';
   try{localStorage.setItem(key,code);}catch(_){}
   apply();
 }
 function quantity(n,one,many){
   const de=n!==0&&(n%100===0||n%100>=20);
   return n+(de?' de ':' ')+(n===1?one:many);
 }
 function summary(n,epg,shows){
   if(code==='ro')return quantity(n,'canal','canale')+'  ·  '+epg+' cu EPG  ·  '+quantity(shows,'emisiune','emisiuni');
   return n+' subscribed  ·  '+epg+' with EPG  ·  '+shows+(shows===1?' listing':' listings');
 }
 function recordings(n){
   if(code==='ro')return quantity(n,'înregistrare','înregistrări')+'   ·   Ultimele 7 zile   ·   Mergi în sus pentru emisiunile anterioare';
   return n+(n===1?' recording':' recordings')+'   ·   Last 7 days   ·   Scroll up for earlier programmes';
 }
 apply();
 return {t,toggle,summary,recordings,get locale(){return code==='ro'?'ro-RO':'en-GB';}};
})();
