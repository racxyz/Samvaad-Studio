# Release checks for 0.5

Run locally in Chrome with a simulated camera and microphone, and a local PeerJS server.

| Check | Result |
| --- | --- |
| Node test suite | 29 checks passed |
| 0.4 to 0.5 | The open 0.4 page kept running. The next launch was 0.5 with the old recording present and the list of changes shown |
| 0.5 to a test 0.6 | The offer appeared, one click moved to 0.6 and recordings stayed |
| Update during a recording in another tab | That recording finished, was saved and that tab moved to the new version at the home screen |
| Offline launch | Opened from the stored copy |
| Old address | The bridge replaced the stored old copy and led to the new address |
| Two-person call | Joined with a link in Urdu, admitted, recorded side by side and recovered the signaling connection |
| Layout | Nine sizes from 320 px phones to 1920 px, phones on their side included, with four people in a call. No control covers a face or runs off screen |
| Speed | On a 6 times slower CPU and a slow connection: first screen in 0.8 s, next launch in 0.15 s, 60 frames per second |

Not covered here: a physical Android phone, iPhone, or a call between two networks.

## Repeat before a release

1. Make a short solo recording. Stop, leave, save and replay it. Inspect the file with `ffprobe -v error -show_entries stream=codec_type:format=duration sample.webm`.
2. On an Android phone, install from the download page in Chrome, make a recording, then tap Update now after the next release. Check that the recording is still there.
3. On an iPhone Home Screen install, open the app after publishing and tap Update now.
4. Join from a second network. Test side-by-side capture, muting, long exports, Downloads on Android and Files on iPhone.
