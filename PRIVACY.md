# Dinbox Guide · Privacy notice / Informare privind confidențialitatea

**LG Content Store · webOS · 1.1.1**

[English](#english) · [Română](#română)

## English

This notice covers the LG Store edition of Dinbox Guide, published by Mihai Popa. Dinbox provides the subscription and TV service. This edition connects directly to Dinbox and its streaming infrastructure. It does not check GitHub for updates.

### What leaves the TV

| When | Information and purpose |
| --- | --- |
| Opening the app | The app contacts Dinbox to load service settings. It supplies a random installation identifier, the device platform, brand and TV model when available, and session information. These identify the installation and configure service access. |
| Signing in | Dinbox receives your subscriber number and password to authenticate your subscription. Its interface uses an HTTPS request with these values in the request URL. The receiving server could log that URL. The app does not save the password. |
| Using the guide | Dinbox receives session information, the time zone offset and requests for channel and programme schedules. Search text is filtered on your TV. |
| Watching live TV or recordings | Dinbox receives the selected channel and, as needed, programme identifiers, playback times and pause requests. Streaming servers receive media requests, including temporary playback links. Servers can see your network IP address. |

The Store edition has no separate developer analytics, advertising tracker or developer-operated relay for your login. Its requests support sign-in, the guide and playback. Without a valid subscription and a network connection these features are unavailable.

### What stays on the TV

The TV stores a language preference, a random installation ID and, where supported, an encrypted session with a local encryption key. Anyone using the TV may be able to watch while the session is valid. Closing the app does not sign you out. Choose **Sign out** in the guide to remove the saved session. The app also removes an unreadable session or one rejected during restoration. The language, installation ID and local key can remain until app data is cleared. Signing out does not delete your Dinbox account or provider records.

### Playback choices

The app tries HTTPS first. For some UHD channels, if HTTPS fails, the app may offer an unencrypted HTTP stream. Accepting can expose the temporary link and video to others on the network. You can decline and return to the guide. Sign-in stays on HTTPS.

### Questions and requests

Contact [Mihai Popa](mailto:mihai@mihaipopa.co.uk) about the app or to request access, correction or deletion of information held by the publisher. For account records, server logs, retention, sharing or processing locations, contact [Dinbox](https://dinbox.tv/) directly. This notice describes the app’s behaviour and does not set Dinbox’s own practices. Never include passwords, PINs or playback links in support requests.

## Română

Această informare se aplică ediției Dinbox Guide pentru LG Content Store, publicată de Mihai Popa. Dinbox furnizează abonamentul și serviciul TV. Aplicația se conectează direct la Dinbox și la serverele de redare. Această ediție nu verifică actualizări pe GitHub.

### Ce transmite televizorul

| Moment | Informații și scop |
| --- | --- |
| Pornirea aplicației | Aplicația solicită de la Dinbox configurarea serviciului. Trimite un identificator aleatoriu al instalării, platforma, marca și modelul televizorului când sunt disponibile, precum și informații de sesiune. Acestea permit identificarea instalării și configurarea accesului. |
| Autentificarea | Dinbox primește numărul de abonat și parola pentru a verifica abonamentul. Interfața Dinbox transmite aceste date în adresa unei cereri HTTPS. Serverul destinatar poate înregistra adresa în jurnale. Aplicația nu salvează parola. |
| Folosirea ghidului | Dinbox primește informații de sesiune, diferența de fus orar și cereri pentru programul canalelor. Căutarea filtrează lista local, pe televizor. |
| Vizionarea în direct sau din arhivă | Dinbox primește canalul selectat și, după caz, identificatorul emisiunii, poziția de redare și solicitările de pauză. Serverele de redare primesc cererile pentru conținut, inclusiv legături temporare. Serverele pot vedea adresa IP a conexiunii. |

Ediția pentru magazin nu include un sistem separat de analiză al dezvoltatorului, instrumente de urmărire publicitară sau un server al dezvoltatorului care să intermedieze autentificarea. Aplicația folosește cererile pentru autentificare, ghid și redare. Aceste funcții necesită un abonament valabil și o conexiune la internet.

### Ce rămâne pe televizor

Televizorul păstrează limba aleasă, un identificator aleatoriu al instalării și, când funcția este disponibilă, o sesiune criptată cu o cheie locală. Cât timp sesiunea este valabilă, alte persoane care folosesc televizorul pot avea acces la abonament. Închiderea aplicației păstrează sesiunea. Alege **Deconectare** din ghid pentru a o șterge. Aplicația șterge și o sesiune pe care nu o poate citi sau pe care serviciul o respinge la restaurare. Limba, identificatorul și cheia locală pot rămâne până la ștergerea datelor aplicației. Deconectarea nu șterge contul Dinbox sau înregistrările furnizorului.

### Opțiuni de redare

Aplicația încearcă mai întâi HTTPS. Pentru anumite canale UHD, dacă HTTPS nu funcționează, poți alege o transmisie HTTP necriptată. Alte persoane din rețea ar putea vedea legătura temporară și fluxul video. Poți refuza și reveni în ghid. Autentificarea folosește în continuare HTTPS.

### Întrebări și solicitări

Pentru întrebări despre aplicație sau pentru a solicita accesul la datele deținute de editor, corectarea ori ștergerea acestora, scrie-i lui [Mihai Popa](mailto:mihai@mihaipopa.co.uk). Pentru cont, jurnalele serverelor, durata păstrării, partajare sau locurile de prelucrare, contactează direct [Dinbox](https://dinbox.tv/). Această informare descrie comportamentul aplicației. Dinbox își stabilește propriile practici. Nu trimite parole, coduri PIN sau legături de redare în solicitările de asistență.
