# नया वर्ज़न निकालना / Releasing a version

## हर बार

1. `node scripts/release.mjs 0.6.0` चलाएँ। यह सभी फ़ाइलों में वर्ज़न बदलता है।
2. `version.json` में `notes` के अंदर हिंदी और अंग्रेज़ी में लिखें कि क्या बदला। यूज़र को यही दिखेगा।
3. बदलाव `master` पर भेजें।
4. GitHub पर Actions → Publish → Run workflow दबाएँ।

Android, iPhone और कंप्यूटर, सभी यूज़र को अगली बार ऐप खोलने पर अपडेट दिखेगा।

## Android

Android यूज़र ऐप को Chrome से इंस्टॉल करते हैं, इसलिए उन्हें भी यही अपडेट मिलता है। कोई key या APK नहीं चाहिए।

APK 0.4 की signing key खो चुकी है, इसलिए उसे अपडेट नहीं किया जा सकता। उसके यूज़र को यह लिंक भेजें: https://racxyz.github.io/Samvaad-Studio/download/#move

## पुराना पता / The old address

`racxyz.github.io/Rajan-Chaudhary/` पर इंस्टॉल किए गए ऐप अब भी पुराना वर्ज़न दिखाते हैं, क्योंकि GitHub Pages नाम बदलने पर पुराना पता नहीं मोड़ता।

1. `racxyz.github.io` नाम का नया public repo बनाएँ। यह repo पहले से हो तो उसी को इस्तेमाल करें।
2. उसमें `Rajan-Chaudhary` फ़ोल्डर बनाकर `bridge` की दोनों फ़ाइलें डालें।
3. Settings → Pages में branch चुनकर चालू करें।

उसके बाद पुराने पते के यूज़र को नया पता दिखेगा। दोनों पते एक ही origin पर हैं, इसलिए वेब की रिकॉर्डिंग नए पते पर भी मिलेंगी।
