# Dinbox Guide for LG webOS  ·  1.2.1

**[Install in English](INSTALL-EN.md) · [Instalare în română](INSTALL-RO.md) · [Download the latest IPK](https://github.com/r0gu3ptm/Dinbox-TV-LG/releases/latest)**

An independent app for Dinbox subscribers with an LG webOS TV. Browse your channels, watch live TV, pause, rewind and replay available recordings using your remote. Requires a subscription and LG Developer Mode. The package ID is `uk.co.mihaipopa.app.dinboxguide`.

## English / Română

Choose **English** or **Română** at the top of sign-in or the guide. Press **Up** from the subscriber number or channel search field, then **Left** for English or **Right** for Romanian. **OK** toggles the language and **Down** returns to the screen. The app uses Romanian when the TV reports Romanian on first use and English otherwise. Your selection stays on this TV after restart and sign-out. Channel names, programme titles and audio come from Dinbox.

Alege **English** sau **Română** în partea de sus a ecranului de autentificare sau a ghidului TV. Apasă **Sus** din câmpul pentru numărul de abonat sau din cel de căutare, apoi **Stânga** pentru engleză sau **Dreapta** pentru română. Cu **OK** schimbi limba, iar cu **Jos** revii la ecranul anterior. Televizorul păstrează limba aleasă și după repornire sau deconectare. Denumirile canalelor, titlurile emisiunilor și sunetul provin de la Dinbox.

## Categories / Categorii

**Channel categories.** In the guide, press the **yellow** button or choose **Categories** beside search. From the first channel, press **Up**, then **Left** and **OK**. Use **Up/Down** to browse and **OK** to select. Search works within the selected category. **Back** closes the menu without changing the filter. In the guide, **Back** clears search first and then the category. Choose **All channels** to clear both at once.

**Categorii de canale.** În ghid, apasă butonul **galben** sau alege **Categorii** lângă căutare. De la primul canal, apasă **Sus**, apoi **Stânga** și **OK**. Navighează cu **Sus/Jos** și alege categoria cu **OK**. Căutarea se limitează la categoria aleasă. **Înapoi** închide meniul fără să schimbe filtrul. În ghid, **Înapoi** șterge întâi căutarea și apoi categoria. Alege **Toate canalele** pentru a elimina ambele filtre dintr-o dată.

The menu uses Dinbox programme categories and shows only channels in your guide. A channel can be in several groups. **Refresh** reloads the active group and guide. Categories are cached only for this session. If a group fails to load, use **Try again** or **All channels**. Once all groups load, the app can place 21 known missing stations in existing groups, matching the service ID and name. A Dinbox assignment in any group takes priority.

Meniul folosește categoriile de programe Dinbox și include doar canalele din ghidul tău. Un canal poate apărea în mai multe categorii. **Reîncarcă** actualizează categoria activă și ghidul. Aplicația păstrează categoriile doar pe durata sesiunii. Dacă o categorie nu se încarcă, alege **Încearcă din nou** sau **Toate canalele**. După încărcarea tuturor categoriilor, aplicația poate încadra 21 de posturi cunoscute care lipsesc, pe baza identificatorului și a numelui. Încadrarea făcută de Dinbox are prioritate.

## Updates and compatibility

The app checks this repository for stable releases when the guide opens and periodically while the guide is visible. Choose **Updates** to check manually. **Later** hides the reminder for this run. **Skip this version** hides that version’s reminder on this TV. The optional PC updater works independently and installs the latest stable version while the app is closed. Stop its watch mode to postpone installation. The TV sends no Dinbox details to GitHub.

Version 1.2.1 passed offline channel switching tests in English and Romanian with 354 simulated channels. Physical remote behaviour on the LG B4 still needs confirmation.

Earlier builds were tested on an LG 43LQ60006LA running webOS 7.6. The guide loaded 354 subscribed channels and restored a valid session after a restart. Digi 24 HD played through multiple recording extensions. **4K playback remains unverified on a UHD TV.** On the Full HD test set both Eurosport 4K and Prima 4K timed out over HTTPS and HTTP. A separate HEVC decoder test played 1080p and failed at 2160p. [LG video specifications](https://webostv.developer.lge.com/develop/specifications/video-audio-220).

## Use the guide

1. Open **Dinbox Guide** and wait for **Connected to Dinbox**. This means the setup request worked. It does not mean your subscription is signed in yet.
2. Select the subscriber field, enter your number and password on the TV and choose **Sign in**. Dinbox may count the new installation as a device.
3. Check the summary above the guide. The first count covers visible subscribed channels. The second counts channels with at least one current or upcoming listing. The third counts listings. The app hides listings on PIN-protected channels.
4. Use Up and Down for channels and Left and Right to move by seven rows. Up at the first channel goes to search. Type a channel name or number, then press Down. Back clears the filter.
5. **OK** or a click on a channel opens live TV full screen. The green remote button, Info or the on-screen **Schedule** button opens the highlighted channel's programme list. Back closes the schedule.
6. **Refresh** requests four hours of EPG data. **Sign out** clears this app's local session.

## Watch live

Press **Green** for the previous channel or **Yellow** for the next, even with the controls hidden. With Magic Remote, roll up for the next channel or down for the previous one. You can also click the coloured buttons on the player. [LG reserves the physical CH +/− keys](https://forum.webostv.developer.lge.com/t/cannot-press-channel-up-down-to-trigger-an-event/18008).

Switching channels leaves pause or replay and starts live TV. It clears the search text, stays in the selected category, skips PIN-protected channels and wraps at either end. Back highlights your last selection in the guide.

During playback the channel and programme overlay disappears after four seconds. Press OK or click the picture to toggle it. Back, Stop or the on-screen **TV guide** button releases the stream and returns to the selected row. Switching away from the app also stops playback. If startup fails, **Try again** requests a fresh link.

The app requests a new channel URL from the signed-in Dinbox session. Live TV and completed recordings use native playback. PIN-protected stations stay locked. This prototype does not implement DRM licence handling.

## 4K live TV

Search for **4K** or **UHD** and select a channel. Each selection tries HTTPS first. If startup fails and Dinbox originally supplied an eligible HTTP playlist, the TV offers **Allow HTTP for this channel**. Press Right and OK to accept, or Back to cancel. HTTP exposes the playback link and video to others on the network. The app remembers approval for that channel until the channel list is replaced, you sign out or the app closes. The playback overlay shows the reported video dimensions when available and the selected transport.

The app never constructs an HTTP link from an HTTPS-only address. Login, guide requests and archive links stay on HTTPS. Decoding depends on the TV, including codec and resolution limits. A 4K title alone does not guarantee 4K output.

For Eurosport 4K and Prima 4K, press Down and OK on the HTTP prompt or a playback failure to select **Same listing on …** when available. This tunes a separate subscribed HD channel using HTTPS. It only appears for a unique, unlocked channel of the same brand with the same current title, start and end time. The app rechecks the match before switching. Guide information can differ from the actual broadcast.

## Replay and time controls

Highlight a channel and press **Green** or **Info**, or click **Schedule & archive**. The app asks Dinbox for up to seven days of recordings. Only programmes marked recorded, subscribed and unblocked appear as replay buttons. Use Up and Down to browse, Left and Right to change day, and OK to play. The current recording offers **Start over**. Back returns to the channel guide.

| During playback | Remote | On screen |
|---|---|---|
| Show or hide controls | OK | Click the picture |
| Previous / next channel | Green / Yellow | Previous channel / Next channel |
| Pause or resume | Down, Pause or Play | Pause / Resume |
| Rewind or advance 30 seconds | Left or Right | −30s / +30s |
| Select a broadcast time | Hold Left or Right, then release | Click the timeline |
| Play from the beginning | Blue | Start over |
| Return to the live feed | Red or Up | Go live |
| Close the player | Back or Stop | TV guide |

Live pause freezes the picture and prepares a Dinbox recording link. Resume opens that link, requesting a new one for a longer pause. A recording already playing can be paused directly. The current broadcast time is estimated when the TV does not expose media timestamps. Actual start points can differ by the stream's delay and the granularity of the recording. Seeking is bounded by the programme start and the earlier of its end or the live point. Live pause and rewind require a current Dinbox recording. There is no local DVR.

## Privacy

The app requests Dinbox's public client configuration at runtime and reads fields as data. Account access uses the Dinbox HTTPS API. Its login request includes the password in the HTTPS URL, which the provider or a network debugging tool could log. Do not share network captures. The app never saves your password or subscriber number.

After a successful login the TV saves a session key and authorization token encrypted with AES-GCM. The non-exportable key is held in the app's IndexedDB. Local storage holds the installation ID and encrypted session. If encrypted storage is unavailable the app keeps playback available for the current run and displays **Session not saved**. Reopening the app checks the saved session with Dinbox. Expired sessions require a new sign-in. Anyone with access to the TV can use an active session. Choose **Sign out** to remove the saved session from this TV. This does not remove the device from your Dinbox account.

## Continuing an in-progress recording

For compatible HLS replays, the player keeps the video element and decoder open. It refreshes the recording playlist before the available video runs out, matches overlapping fragments, and appends new fragments once. It holds the newest fragment back while Dinbox may still be writing it. A short pause can therefore take longer to start. A user seek or a return to live TV still starts a new playback timeline.

Continuous playback depends on access to the playlist and media segments over HTTPS, compatible tracks and a usable overlap. The app retains native playback for unsupported recordings and as a fallback. That path can still reopen short recordings. No subscriber URL, login or media data is written into the package.

The app includes hls.js 1.7.5. See [its licence notice](app/hls-LICENSE.txt) and [Apache License 2.0](app/Apache-2.0.txt). Dinbox and station trademarks belong to their respective owners. The guide uses the [Windows channel artwork collection](https://github.com/r0gu3ptm/Dinbox-TV/blob/main/SignalTV-v3-WebView2/Logo-sources.md) and an icon based on [Dinbox for Windows](https://github.com/tassadaru/Dinbox-Windows).

## Build and verification

Use LG's webOS CLI 3.2.6. From this folder run `ares-package --no-minify -o dist app` and `python tests/verify.py`. The latter checks the package against local app files. To install, select the resulting IPK in webOS Dev Manager on a paired TV with Developer Mode enabled. This prototype is for local development.

The desktop checks use Python Playwright, Chrome on Windows and FFmpeg. Run `python tests/check.py` to test XML and JSON with synthetic responses and a generated video. Run `node tests/update.cjs` for offline update checks. Sample channels are confined to the tests. The optional TV status helper expects a local LG CLI under tools/node_modules and a paired device named lg-tv. Use `node tests/tv-status.cjs status` to inspect playback timing and dimensions. The `digi` action selects Digi 24 HD and `back` returns from that station to the guide. No developer tools are needed to use the installed guide.

Run `node tests/timeline.cjs` to check the playlist overlap logic and `python tests/growing.py` to play a synthetic growing archive offline. During a TV test, `node tests/tv-status.cjs health` reports the player type, tune number, media time, original recording duration, newly buffered duration and playback interruptions. A stall is counted if the media clock stops advancing for over 750 ms during active playback. This cannot detect every brief visual or audio glitch.

Run `python tests/uhd.py` for synthetic 4K startup, consent, session restore, expiry and sign-out tests. These simulate native player events. They do not test a physical decoder.

With the guide open, `node tests/tv-status.cjs decoder` uses FFmpeg to generate two short, silent HEVC samples in memory for a physical decoder test. The TV plays them using Media Source Extensions. This is independent of native HLS playback.

[API manual](https://microimpuls.github.io/smarty-tvmw-api-docs/) · [LG webOS TV tools](https://webostv.developer.lge.com/develop/tools/cli-dev-guide)
