# Samvaad Studio

**Record a solo story or host a video interview with up to four people, including the host.** Open a browser, choose a language and invite guests with a room code. No Samvaad account or installation is required for the web app.

[Open Studio](https://racxyz.github.io/Samvaad-Studio/) · [Android beta & iPhone setup](https://racxyz.github.io/Samvaad-Studio/download/) · [Quick start / हिंदी सहायता](https://racxyz.github.io/Samvaad-Studio/guide.html) · [Report a bug](https://github.com/racxyz/Samvaad-Studio/issues)

<p>
  <img src="docs/home.png" width="560" alt="Home screen with New interview, Join with code, Record solo and saved recordings">
  <img src="docs/update.png" width="200" alt="Update offer listing what changed, in Hindi">
  <img src="docs/languages.png" width="200" alt="Language choices in dark mode">
</p>

## Record your first interview

1. Open Studio over HTTPS. Select your language and try **Record solo**. Allow the microphone and camera, enter your name and make a short test. Check the downloaded audio and video.
2. Choose **New interview**. Get everyone’s consent before recording. Send the link or code privately. The link fills in the code. Admit only the people you expect.
3. Wait for guest audio and video. Select the side-by-side call or your own feed. Start recording and keep Studio in the foreground.
4. Stop recording before leaving. Open **My recordings** in the same browser, save the file and check both ends before deleting anything.

**हिंदी** — पहले छोटी रिकॉर्डिंग करके आवाज़ जाँचें। मेहमानों को कोड निजी तौर पर भेजें। सभी की सहमति लेकर ही रिकॉर्ड करें और अंत में फ़ाइल डाउनलोड करें। [पूरी गाइड पढ़ें](https://racxyz.github.io/Samvaad-Studio/guide.html#hi)।

## Choose a device

| Platform | How to start |
| --- | --- |
| Desktop or mobile browser | Use the [web app](https://racxyz.github.io/Samvaad-Studio/). Camera, microphone, recording formats and resolution depend on the device and browser. |
| iPhone | Open the web app in Safari. Use Share → Add to Home Screen if desired. |
| Android | Use the web app or the existing [0.4 beta APK](download/Samvaad-Studio-0.4.apk). Compare the file to [SHA256SUMS](download/SHA256SUMS) before installation. |

From version 0.5 the Android app checks this site for a newer APK and installs it from the Update now button. Version 0.4 and older cannot check, so those users install 0.5 once from the download page, over the old app. The wrapper source is in [android](android). The signing key is not in this repository.

## Languages

The core menu offers English, Hindi, Bengali, Marathi, Tamil, Telugu, Gujarati, Punjabi, Urdu, Malayalam, Kannada, Odia, Assamese, Nepali, Sanskrit, Maithili, Konkani, Sindhi, Dogri, Kashmiri, Bodo, Manipuri and Santali. Some prompts use English or Hindi. The download page supports both. [Help translate Studio](CONTRIBUTING.md).

## Privacy and connectivity

- Recordings are stored locally in IndexedDB. There is no automatic cloud backup. Clearing site data, private browsing or storage pressure can remove recordings. Save independent copies.
- Each participant can record the call. PeerJS Cloud handles signaling and Google STUN assists connectivity. Peers may see each other’s IP addresses. There is no TURN relay. Restrictive networks may block calls.
- Use headphones and try a short call on the actual network before an interview. Consider whether the connection model is appropriate for confidential sources.
- If you used the previous site, open the new URL in the same browser profile and check saved recordings before clearing any data. Recreate old bookmarks and Home Screen shortcuts.

## Run locally

Use Git and Python 3. No package installation, API key or build is needed for the web app.

~~~sh
git clone https://github.com/racxyz/Samvaad-Studio.git
cd Samvaad-Studio
python3 -m http.server 8000 --bind 127.0.0.1
~~~

Visit [localhost](http://127.0.0.1:8000/). To deploy to another device, serve the static files over HTTPS, preserving relative paths. For GitHub Pages, publish the repository root from a branch. This site uses the root of gh-pages. Update the project links and developer contact for your own deployment. Hosting the files yourself still uses the external connection services described above.

## Updates

Installed copies look for a new version when they open, when they return to the foreground and every hour. The home screen then shows what changed with **Update now** and **Later**. A call, recording or export is never interrupted. See [releasing](docs/releasing.md) to publish a version.

## Development

Run `node --test tests/studio.test.cjs` with Node.js 20 or newer. See [contributing](CONTRIBUTING.md), [security reporting](SECURITY.md) and [release checks](docs/checks.md).

Near-term priorities include expanding translation coverage, testing calls across more devices and documenting configurable signaling and relay options.

## License

The original web application code, documentation text and tests are available under the [MIT License](LICENSE). Keep its copyright and permission notice when redistributing. Third-party code retains its own terms. See [NOTICE.txt](NOTICE.txt) for PeerJS, Lucide and Mediabunny. The MIT grant does not cover the packaged APK as a whole, branding, icons, screenshots or user recordings.

Maintained by [Rajan Chaudhary](https://github.com/racxyz), journalist and author.
