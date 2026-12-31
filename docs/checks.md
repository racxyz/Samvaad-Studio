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
| Layout | 320, 400 and 1280 px, light and dark, left-to-right and right-to-left |

Not covered here: a physical Android phone, iPhone, or a call between two networks.

## Repeat before a release

1. Make a short solo recording. Stop, leave, save and replay it. Inspect the file with `ffprobe -v error -show_entries stream=codec_type:format=duration sample.webm`.
2. On an Android phone with the previous version and one recording, tap Update now. Check that the recording is still there.
3. On an iPhone Home Screen install, open the app after publishing and tap Update now.
4. Join from a second network. Test side-by-side capture, muting, long exports, Downloads on Android and Files on iPhone.
