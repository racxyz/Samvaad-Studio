# नया वर्ज़न निकालना / Releasing a version

## हर बार

1. `node scripts/release.mjs 0.6.0` चलाएँ। यह सभी फ़ाइलों में वर्ज़न बदलता है।
2. `version.json` में `notes` के अंदर हिंदी और अंग्रेज़ी में लिखें कि क्या बदला। यूज़र को यही दिखेगा।
3. बदलाव `master` पर भेजें।
4. GitHub पर Actions → Publish → Run workflow दबाएँ।

वेब और iPhone यूज़र को अगली बार ऐप खोलने पर अपडेट दिखेगा। Android 0.5 या नए वर्ज़न वालों को भी ऐप के अंदर ही दिखेगा।

## पहली बार: Android की signing key

Android वही अपडेट स्वीकार करता है जो पहले वाले ऐप की key से साइन हो। Settings → Secrets and variables → Actions में ये चार secrets जोड़ें।

| Secret | मान |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | `base64 -w0 your.jks` का परिणाम (macOS पर `base64 -i your.jks`) |
| `ANDROID_KEYSTORE_PASSWORD` | keystore का पासवर्ड |
| `ANDROID_KEY_ALIAS` | key का नाम |
| `ANDROID_KEY_PASSWORD` | key का पासवर्ड |

Key की एक सुरक्षित कॉपी अलग रखें। Key या पासवर्ड कभी repo, issue या चैट में न डालें। गलत key होने पर Publish रुक जाता है। Key न हो तो Publish में Android वाला बॉक्स बंद करके सिर्फ़ वेब वर्ज़न निकालें।

If the 0.4 key is lost, no APK can update installed copies. Users would have to export their recordings, uninstall and install again.

## पुराना पता / The old address

`racxyz.github.io/Rajan-Chaudhary/` पर इंस्टॉल किए गए ऐप अब भी पुराना वर्ज़न दिखाते हैं, क्योंकि GitHub Pages नाम बदलने पर पुराना पता नहीं मोड़ता।

1. `racxyz.github.io` नाम का नया public repo बनाएँ। यह repo पहले से हो तो उसी को इस्तेमाल करें।
2. उसमें `Rajan-Chaudhary` फ़ोल्डर बनाकर `bridge` की दोनों फ़ाइलें डालें।
3. Settings → Pages में branch चुनकर चालू करें।

उसके बाद पुराने पते के यूज़र को नया पता दिखेगा। दोनों पते एक ही origin पर हैं, इसलिए वेब की रिकॉर्डिंग नए पते पर भी मिलेंगी।
