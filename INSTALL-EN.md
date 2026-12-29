# Install Dinbox Guide on an LG TV

[Română](INSTALL-RO.md) · [Download files](https://github.com/r0gu3ptm/Dinbox-TV-LG/releases/latest)

You need an LG **webOS** TV, a computer on the same home network, an LG Developer account and an active Dinbox subscription. Allow about 15 minutes for the first setup. The TV restarts once.

**Choose the language in Dinbox Guide.** On the sign-in screen or in the guide, point to **English** or **Română** at the top and click. With the remote, press **Up** from the subscriber number or search field. Press **Left** for English, **Right** for Romanian, then **Down** to return. From the first channel, press **Up** twice to reach the language selector. Your choice is saved on this TV. The original programme titles and audio stay the same.

**Channel categories.** In the guide, press the **yellow** button or choose **Categories** beside search. From the first channel, press **Up**, then **Left** and **OK**. Use **Up/Down** to browse and **OK** to select. Search works within the selected category. **Back** closes the menu without changing the filter. In the guide, **Back** clears search first and then the category. Choose **All channels** to clear both at once.

## 1. Download two files on the computer

1. Open the [Dinbox Guide release](https://github.com/r0gu3ptm/Dinbox-TV-LG/releases/latest). Under **Assets**, click the file ending in **.ipk**. Save it in Downloads and leave it unopened. The ZIP files are optional.
2. Open [webOS Dev Manager releases](https://github.com/webosbrew/dev-manager-desktop/releases/latest). On a typical Windows 10 or 11 PC, download the **x64 .msi** installer and run it. Mac and Linux users can choose their system’s file from the [download table](https://github.com/webosbrew/dev-manager-desktop#readme).

## 2. Prepare the TV

1. Sign in or register at [LG Developer](https://webostv.developer.lge.com/). Accept the developer terms if prompted.
2. Press **Home** on the remote. Open **Apps** or **LG Content Store**, search for **Developer Mode** by LG and install it.
3. Open **Developer Mode**. Sign in with the LG Developer account. Turn **Dev Mode Status** on and let the TV restart.
4. Open **Developer Mode** again. Turn on **Key Server**. Keep this screen open. Look for the TV’s IP address and six-character **Passphrase**. If the address is missing, check the TV’s network settings.

## 3. Connect and install

1. On the computer, open **webOS Dev Manager**. Choose **Add device** or **+**, then the **Developer Mode** connection.
2. Name it **lg-tv**. Enter the TV’s IP address and the passphrase exactly as displayed. If asked for port and username, use **9922** and **prisoner**. Keep the passphrase private.
3. Save and connect. When the TV’s apps appear, open **Apps**, choose **Install** and select the **.ipk** from Downloads. Wait for installation to finish.
4. On the TV press **Home**, open **Dinbox Guide** and wait for **Connected to Dinbox**. Enter your Dinbox subscriber number and password on the TV. Select **Sign in**. A new installation can count toward your device limit.
5. When the guide appears, highlight a channel and press **OK**. **Back** returns to the guide. **Down** pauses or resumes, **Left** rewinds 30 seconds and **Red** returns to live TV where supported. You can switch off **Key Server** after pairing. Keep **Dev Mode Status** on.

**Switching channels during playback** (from version 1.2.1)

Press **Green** for the previous channel or **Yellow** for the next, even when the controls are hidden. On Magic Remote, roll up for the next channel or down for the previous one. LG reserves the physical CH +/− keys for the TV.

Changing channels starts live playback, clears the search text and keeps your category. It skips PIN-protected channels and wraps from the last channel to the first. In the guide, Green still opens the archive and Yellow opens categories.

The TV remembers an encrypted session until it expires. Anyone using the TV can access the active session. **Sign out** removes it. Your password is never saved by the app.

## 4. Keep the app installed

Open **Developer Mode** regularly and press **Extend** before the remaining time reaches zero. Keep the TV online. LG may remove developer-installed apps when Developer Mode is disabled. If the icon disappears, repeat steps 2 and 3. [LG’s guide with pictures](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app).

## 5. Get updates

**Easy option.** Select **Updates** above the guide. When a new version appears, close the app and install the latest **.ipk** over the old one using step 3. Keep the same app installed. **Later** hides the notice until restart. **Skip this version** hides only that release’s notice.

**Optional automatic installation from a Windows PC.** LG uses a paired computer to install developer packages. This option needs its own pairing in LG’s command-line tools, even if Dev Manager already works. Set it up once.

1. Install [Node.js LTS](https://nodejs.org/en/download) version 22 or newer. Open **Command Prompt** from Start. Run these commands one line at a time.

   ```bat
   npm install -g @webos-tools/cli@3.2.6
   ares-config --profile tv
   ares-setup-device
   ```

2. Select **add**, use **lg-tv** as the name, enter the TV address, port **9922** and user **prisoner**, then save. If **lg-tv** already exists with the right address, keep it. Turn **Key Server** on in Developer Mode. Run the next command and enter the passphrase from your TV.

   ```bat
   ares-novacom --device lg-tv --getkey
   ```

3. Download **DinboxGuide-Updater.zip** from [Assets](https://github.com/r0gu3ptm/Dinbox-TV-LG/releases/latest). Right-click it, select **Extract All** and open the extracted folder. Keep its files together.
4. Double-click **Update-LG.cmd**. Press **3** to check only, **1** to update once or **2** to keep checking automatically. On Mac or Linux, run `node updater.cjs --watch` in that folder after pairing with the [LG CLI](https://webostv.developer.lge.com/develop/tools/cli-dev-guide).
5. For automatic updates, leave the computer awake and the window open. The updater checks immediately, then every six hours. It waits ten minutes between attempts if the TV is offline or the app is running with an update pending. It verifies GitHub’s SHA-256 checksum before installing. Close the updater window to stop it. **Later** and **Skip** on the TV affect notices only.

## If something goes wrong

| Problem | What to try |
| --- | --- |
| Computer cannot see the TV | Check the IP address and Key Server. Use the same home network. Guest Wi-Fi can keep devices apart. |
| Password rejected | Use the LG account in Developer Mode and your Dinbox details only in Dinbox Guide. Check for spaces. |
| Update is waiting | Close Dinbox Guide completely. Pressing Home can leave it in the background. Close it from the recent apps list or restart the TV. |
| 4K does not play | Try an HD channel. **Allow HTTP** can expose your temporary link and video on the network. A TV that cannot decode 4K may still fail. If offered, press Down and OK to open the matching HD listing. |
| Pause is unavailable | The current programme must have an accessible Dinbox recording. |

[Remote controls and privacy](README.md) · [LG setup and pairing](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app)
