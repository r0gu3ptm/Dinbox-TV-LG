# Cum instalezi Dinbox Guide pe un televizor LG

[English](INSTALL-EN.md) · [Descarcă fișierele](https://github.com/r0gu3ptm/Dinbox-TV-LG/releases/latest)

Ai nevoie de un televizor LG cu **webOS**, un calculator conectat la aceeași rețea de acasă, un cont LG Developer și un abonament Dinbox activ. Rezervă aproximativ 15 minute pentru prima instalare. Televizorul va reporni o dată.

**Cum alegi limba în Dinbox Guide.** Pe ecranul de autentificare sau în ghid, selectează **English** sau **Română** în partea de sus. Cu telecomanda, apasă **Sus** din câmpul pentru numărul de abonat sau din cel de căutare. Apasă **Dreapta** pentru română sau **Stânga** pentru engleză, apoi **Jos** pentru a reveni. Dacă ești pe primul canal, apasă **Sus** de două ori pentru a ajunge la selectorul de limbă. Televizorul păstrează alegerea ta. Titlurile emisiunilor și sunetul rămân cele oferite de Dinbox.

**Categorii de canale.** În ghid, apasă butonul **galben** sau alege **Categorii** lângă căutare. De la primul canal, apasă **Sus**, apoi **Stânga** și **OK**. Navighează cu **Sus/Jos** și alege categoria cu **OK**. Căutarea se limitează la categoria aleasă. **Înapoi** închide meniul fără să schimbe filtrul. În ghid, **Înapoi** șterge întâi căutarea și apoi categoria. Alege **Toate canalele** pentru a elimina ambele filtre dintr-o dată.

## 1. Descarcă două fișiere pe calculator

1. Deschide [ultima versiune Dinbox Guide](https://github.com/r0gu3ptm/Dinbox-TV-LG/releases/latest). În secțiunea **Assets**, apasă pe fișierul care se termină în **.ipk**. Salvează-l în **Descărcări**. Nu trebuie să-l deschizi. Arhivele ZIP sunt opționale.
2. Deschide [pagina webOS Dev Manager](https://github.com/webosbrew/dev-manager-desktop/releases/latest). Pe majoritatea calculatoarelor cu Windows 10 sau 11, descarcă fișierul **x64 .msi** și rulează-l pentru instalare. Pentru Mac sau Linux, alege fișierul potrivit din [tabelul de descărcări](https://github.com/webosbrew/dev-manager-desktop#readme).

## 2. Pregătește televizorul

1. Intră pe [LG Developer](https://webostv.developer.lge.com/). Autentifică-te sau creează un cont și acceptă condițiile pentru dezvoltatori dacă ți se solicită.
2. Apasă **Home** pe telecomandă. Deschide **Apps** sau **LG Content Store**, caută aplicația **Developer Mode** de la LG și instaleaz-o.
3. Deschide **Developer Mode** și autentifică-te cu datele contului LG Developer. Activează **Dev Mode Status** și așteaptă să repornească televizorul.
4. Redeschide **Developer Mode** și activează **Key Server**. Lasă ecranul deschis. Caută adresa IP a televizorului și codul de șase caractere numit **Passphrase**. Dacă nu vezi adresa IP, caut-o în setările de rețea ale televizorului.

## 3. Conectează calculatorul și instalează aplicația

1. Deschide **webOS Dev Manager** pe calculator. Alege **Add device** sau apasă **+**, apoi selectează conexiunea prin **Developer Mode**.
2. Scrie **lg-tv** la nume. Introdu adresa IP a televizorului și codul **Passphrase** exact cum apare pe ecran. Respectă literele mari și mici. Dacă ți se cer portul și utilizatorul, folosește **9922** și **prisoner**. Păstrează codul confidențial.
3. Salvează și conectează-te. Când apare lista de aplicații a televizorului, intră la **Apps**, apasă **Install** și alege fișierul **.ipk** din **Descărcări**. Așteaptă finalizarea instalării.
4. Pe televizor apasă **Home**, deschide **Dinbox Guide** și așteaptă mesajul **Conectat la Dinbox**. Introdu pe televizor numărul de abonat și parola Dinbox. Apasă **Autentificare**. O instalare nouă poate ocupa un loc în lista de dispozitive a abonamentului.
5. Când apare ghidul TV, alege un canal și apasă **OK**. Cu **Back** revii la ghid. Săgeata **Jos** pune pauză sau reia redarea, săgeata **Stânga** derulează înapoi 30 de secunde, iar butonul **Roșu** te readuce la transmisia în direct, acolo unde funcția este disponibilă. După conectare poți opri **Key Server**. Lasă **Dev Mode Status** activat.

**Schimbarea canalului în timpul redării** (din versiunea 1.2.1)

Apasă **Verde** pentru canalul anterior sau **Galben** pentru următorul, chiar dacă butoanele de pe ecran sunt ascunse. Pe Magic Remote poți folosi rotița în sus pentru canalul următor sau în jos pentru cel anterior. LG rezervă tastele fizice CH +/− pentru televizor.

Schimbarea canalului pornește transmisia în direct, șterge textul căutării și păstrează categoria selectată. Aplicația sare peste canalele cu PIN și continuă de la început după ultimul canal. În ghid, Verde deschide arhiva, iar Galben deschide categoriile.

Televizorul păstrează sesiunea criptată până la expirare. Oricine folosește televizorul poate accesa sesiunea activă. Apasă **Deconectare** pentru a o șterge. Aplicația nu îți salvează parola.

## 4. Cum păstrezi aplicația instalată

Deschide periodic **Developer Mode** și apasă **Extend** înainte ca timpul rămas să ajungă la zero. Ține televizorul conectat la internet. Dacă modul pentru dezvoltatori se dezactivează, LG poate șterge aplicațiile instalate prin această metodă. Dacă dispare pictograma, repetă pașii 2 și 3. [Ghidul LG cu imagini](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app).

## 5. Cum actualizezi aplicația

**Varianta simplă.** Apasă **Actualizări** deasupra ghidului TV. Când apare o versiune nouă, închide aplicația și instalează noul fișier **.ipk** peste cel existent, urmând pasul 3. Nu dezinstala versiunea veche. **Mai târziu** ascunde notificarea până la repornirea aplicației. **Omite această versiune** ascunde notificarea doar pentru versiunea respectivă.

**Instalare automată de pe un calculator cu Windows, opțională.** Pentru instalarea pachetelor în modul pentru dezvoltatori, LG folosește un calculator asociat televizorului. Pentru actualizări automate, trebuie să asociezi televizorul o singură dată și prin instrumentele LG de mai jos, chiar dacă webOS Dev Manager funcționează deja.

1. Instalează [Node.js LTS](https://nodejs.org/en/download), versiunea 22 sau mai nouă. Din meniul Start deschide **Command Prompt**. Introdu comenzile următoare, una câte una, apăsând Enter după fiecare.

   ```bat
   npm install -g @webos-tools/cli@3.2.6
   ares-config --profile tv
   ares-setup-device
   ```

2. Alege **add**, scrie **lg-tv** la nume, introdu adresa IP a televizorului, portul **9922** și utilizatorul **prisoner**, apoi salvează. Dacă **lg-tv** există deja și adresa este corectă, păstrează configurația. Activează **Key Server** în Developer Mode. Rulează comanda următoare și introdu codul **Passphrase** de pe televizor.

   ```bat
   ares-novacom --device lg-tv --getkey
   ```

3. Descarcă **DinboxGuide-Updater.zip** din secțiunea [Assets](https://github.com/r0gu3ptm/Dinbox-TV-LG/releases/latest). Apasă clic dreapta pe arhivă, alege **Extragere totală** sau **Extract All** și deschide dosarul rezultat. Păstrează fișierele împreună.
4. Dă dublu clic pe **Update-LG.cmd**. Apasă **3** doar pentru verificare, **1** pentru o singură actualizare sau **2** pentru actualizări automate. Pe Mac sau Linux, după asocierea prin [LG CLI](https://webostv.developer.lge.com/develop/tools/cli-dev-guide), rulează `node updater.cjs --watch` în dosarul extras.
5. Pentru actualizări automate, lasă calculatorul pornit, fără să intre în repaus, și fereastra deschisă. Programul verifică imediat, apoi la fiecare șase ore. Dacă televizorul este oprit sau aplicația e deschisă când există o actualizare, încearcă din nou peste zece minute. Verifică suma de control SHA-256 de pe GitHub înainte de instalare. Închide fereastra ca să oprești actualizările automate. **Mai târziu** și **Omite această versiune** de pe televizor controlează doar notificările.

## Dacă întâmpini probleme

| Problemă | Ce poți încerca |
| --- | --- |
| Calculatorul nu găsește televizorul | Verifică adresa IP și opțiunea Key Server. Conectează ambele dispozitive la aceeași rețea. O rețea Wi-Fi pentru oaspeți poate bloca legătura dintre ele. |
| Parola este respinsă | În Developer Mode folosește contul LG. În Dinbox Guide folosește datele Dinbox. Verifică dacă ai introdus spații din greșeală. |
| Actualizarea așteaptă | Închide complet Dinbox Guide. Aplicația poate rămâne în fundal după ce apeși Home. Închide-o din lista aplicațiilor recente sau repornește televizorul. |
| Canalul 4K nu pornește | Încearcă un canal HD. Dacă alegi **Permite HTTP pe acest canal**, alte persoane din rețea pot vedea linkul temporar și transmisia. Un televizor care nu poate decoda 4K poate avea aceeași problemă și prin HTTP. Dacă apare **Aceeași emisiune pe**, apasă Jos și OK pentru emisiunea corespunzătoare în HD. |
| Pauza nu funcționează | Emisiunea curentă trebuie să aibă o înregistrare accesibilă în arhiva Dinbox. |

[Comenzile telecomenzii și confidențialitatea](README.md) · [Instrucțiunile LG](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app)
