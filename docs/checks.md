# Release checks for the 0.4 web app

| Check | Local result |
| --- | --- |
| Node test suite | 26 checks passed, covering menu fields, script parsing, cached assets and the manifest and APK checksum |
| Language picker | Selected all 23 entries in Chromium and checked the home screen and language tag |
| Download page | Verified English with English selected, then switched to Hindi |
| Solo recording | Used simulated camera and microphone in Chromium. Exported WebM contained audio and video streams and measured 5.58 seconds with ffprobe. |

## Repeat before a release

Run the local server described in the README. With an empty test profile, select a language and make a short solo recording. Stop, leave, save and replay it. Inspect the export with the following command, replacing the example filename.

~~~sh
ffprobe -v error -show_entries stream=codec_type:format=duration sample.webm
~~~

For a device release, also test a guest joining on a second network, consent prompts, side-by-side capture, microphone muting, long exports, seeking, downloads on Android and saving to Files on iPhone. These physical-device and remote-call checks were not part of the local run.
