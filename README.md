# KICK LIVE ENHANCER (KLE) — الإصدار 4.1.3

**إضافة متصفح مستقلة لتخصيص وتحسين تجربة مشاهدة البثوث على منصة Kick.**

تجمع KLE أدوات اختيارية لمعالجة الصوت، وضبط الصورة والألوان، والتحكم بالمشغّل وتخطيط المشاهدة، وتخصيص الدردشة، وحفظ تفضيلات مستقلة لكل قناة، بالإضافة إلى أدوات تشخيص.

## الميزات

### 🔊 التحكم بالصوت
- رفع مستوى الصوت والتحكم بالجهير (Bass).
- معادل صوت بخمسة نطاقات: 60Hz و250Hz و1kHz و4kHz و10kHz.
- موازنة مستوى الصوت (Loudness Normalization) وAudio Protector.
- أداة اختيارية لتحسين جودة الصوت مع إمكانية ضبط شدة المعالجة. تكون معطّلة افتراضياً، وهي منفصلة عن رفع الصوت ومعادل الترددات.

### 🖼️ الصورة والألوان
- 30 إعداداً جاهزاً لمظهر الصورة، تشمل أنماطاً طبيعية وسينمائية وألعاب ووضوح وألوان وإعدادات مهيأة للعرض عالي الدقة.
- تحكم يدوي بالسطوع والتباين والتشبع واللون والحدة وحرارة اللون والصبغة والظلال والإضاءات العالية.
- حفظ الإعدادات محلياً واستخدام ملفات تعريف مخصصة لكل قناة.

### ▶️ المشغّل وتخطيط المشاهدة
- التحكم بسرعة التشغيل وأدوات للتنقل داخل تسجيلات VOD.
- أوضاع السينما والتركيز، وصورة داخل صورة (Picture-in-Picture)، والتقاط لقطات الشاشة.
- تكرار مقطع بين نقطتي A وB عند دعم المشغّل لذلك.
- Smart Dock 2.0، مع إمكانية تحريك الشريط وتغيير حجمه، وخيار التعتيم التلقائي.
- ملفات تعريف للمشاهدة لكل قناة.

### 🛠️ التشخيص وأدوات الاستعادة
- Extension Doctor لفحص تفعيل الإضافة وتهيئة content script وخطافات مراقبة التنقل واكتشاف المشغّل والشريط والدردشة.
- Stream Doctor لعرض حالة التشغيل التي يتيحها المتصفح، وتقديرات التخزين المؤقت، ومعلومات الإطارات المسقطة عند توفرها.
- تفعيل مستمر ومراقبة للتنقل للمساعدة في استعادة عمل الإضافة عند الانتقال بين صفحات Kick دون إعادة تحميل كاملة.

### 💬 الدردشة وأدوات حفظ المشاهدة
- أدوات للتحكم بعرض الدردشة وفلترة الرسائل.
- أدوات للبحث والحفظ ضمن تفاعلات الدردشة التي تدعمها الصفحة.
- حفظ اللحظات وقائمة لمتابعة تسجيلات VOD، بحسب السياق الذي يتيحه المشغّل والصفحة الحالية.

## طريقة التثبيت

1. نزّل المستودع بصيغة ZIP عبر **Code → Download ZIP**، أو استخدم [أرشيف المصدر المباشر](https://github.com/imud3050/kick-live-enhancer/archive/refs/heads/main.zip).
2. فك ضغط الملف في مجلد ثابت.
3. افتح `chrome://extensions` في Chrome أو أي متصفح مبني على Chromium.
4. فعّل **Developer mode (وضع المطوّر)**.
5. اضغط **Load unpacked (تحميل إضافة غير مضغوطة)** واختر مجلد `kick-live-enhancer` الذي يحتوي على `manifest.json`.
6. أعد تحميل صفحات Kick المفتوحة مسبقاً.

يتطلب ملف الإضافة Chrome 116 أو أحدث، ويستخدم Manifest V3.

## الخصوصية

- تُحفظ الإعدادات وملفات التعريف والعناصر المحفوظة في مساحة التخزين المحلية للإضافة.
- تُنشأ تقارير التشخيص داخل علامة التبويب الحالية ولا يتم رفعها.
- لا تضيف هذه الحزمة نقطة تحليلات عن بُعد أو مكتبة خارجية.

## القيود وملاحظات مهمة

- فلاتر الصورة تعدّل المظهر المعروض فقط؛ ولا تغيّر دقة البث الأصلية، ولا تحوّل الفيديو منخفض الدقة إلى 4K حقيقي، ولا تعيد إنشاء تفاصيل مفقودة، ولا تحوّل المصدر إلى HDR حقيقي.
- إعداد HDR المحاكى هو تعديل بصري، وليس تحويلًا لمصدر الفيديو إلى HDR حقيقي.
- تحسين الصوت معالجة للترددات والديناميكيات، **وليس إزالة ضوضاء بالذكاء الاصطناعي**، ولا يزيل كل ضجيج الخلفية أو هسيس الغرفة الثابت.
- تعتمد معالجة Web Audio على دعم المتصفح وسلوك Web Audio/CORS لدى مصدر البث.
- يعتمد التسجيل وبعض وظائف المشغّل على أذونات المتصفح وسياق صفحة Kick والمشغّل الحالي.
- قد تغيّر Kick بنية صفحاتها، مما قد يتطلب تحديث آليات اكتشاف المشغّل والدردشة.
- مقاييس الوسائط التي يوفرها المتصفح لا تعادل قياس سرعة اتصال الشبكة أو زمن استجابة الشاشة.
- الفحوصات البرمجية الثابتة لا تغني عن الاختبار على بث مباشر. ويذكر تقرير QA المرفق أن الحزمة لم تُختبر على بث Kick حي فعلي ضمن بيئة إعداد التقرير.

## ملفات المشروع

- `manifest.json` — ملف تعريف الإضافة.
- `content.js` — التكامل مع صفحات Kick وأدوات المشاهدة.
- `background.js` — عامل الخدمة الخاص بالإضافة.
- `popup.html` و`popup.css` و`popup.js` — واجهة الإضافة المنبثقة.
- `recorder.html` و`recorder.js` — واجهة التسجيل.
- `route-hook.js` — أداة مراقبة التنقل بين الصفحات.
- `icons/` — أيقونات الإضافة.
- `CHANGELOG.md` — سجل التغييرات.
- `QA-REPORT.md` — نطاق الفحوصات الثابتة والقيود المعروفة.

KLE مشروع مستقل، ولا يتبع منصة Kick أو يمثلها أو يحظى باعتماد رسمي منها.

---

# KICK LIVE ENHANCER (KLE) — Version 4.1.3

**An independent browser extension for a more customizable Kick viewing experience.**

KLE brings together optional audio processing, image and color controls, player and viewing-layout tools, chat utilities, per-channel preferences, and diagnostics.

## Features

### 🔊 Audio controls
- Volume boost and bass control.
- Five-band equalizer: 60 Hz, 250 Hz, 1 kHz, 4 kHz and 10 kHz.
- Loudness normalization and Audio Protector.
- Optional Audio Quality Enhancer with adjustable processing strength. It is disabled by default and works separately from volume boost and EQ.

### 🖼️ Image and color controls
- 30 display presets covering natural, cinema, gaming, clarity, color and high-resolution-oriented styles.
- Manual brightness, contrast, saturation, hue, sharpening, color temperature, tint, shadows and highlights controls.
- Local settings and per-channel profiles.

### ▶️ Player and viewing layout
- Playback speed controls and VOD navigation helpers.
- Cinema/focus layouts, picture-in-picture and screenshots.
- A–B segment repeat when supported by the player.
- Smart Dock 2.0 with movable/resizable positioning and optional auto-dimming.
- Per-channel viewing profiles.

### 🛠️ Diagnostics and recovery helpers
- Extension Doctor checks activation, content-script initialization, navigation hooks, and player, toolbar and chat detection.
- Stream Doctor reports browser-exposed playback state, buffering estimates and dropped-frame information where available.
- Persistent activation and route monitoring help the extension recover across Kick's single-page navigation.

### 💬 Chat and saved viewing tools
- Chat presentation and message-filtering utilities.
- Search and save helpers for supported chat interactions.
- Saved moments and a VOD watchlist where available in the current page/player context.

## Installation

1. Download the repository as a ZIP using **Code → Download ZIP**, or use the [latest source archive](https://github.com/imud3050/kick-live-enhancer/archive/refs/heads/main.zip).
2. Extract the ZIP to a stable folder.
3. Open `chrome://extensions` in Chrome or another Chromium-based browser.
4. Enable **Developer mode**.
5. Select **Load unpacked** and choose the extracted `kick-live-enhancer` folder (the folder containing `manifest.json`).
6. Reload any Kick tabs that were already open.

The extension manifest requires Chrome 116 or later and uses Manifest V3.

## Privacy

- Settings, profiles and saved items are stored in local extension storage.
- Diagnostics are generated in the current tab and are not uploaded.
- This package does not add a remote analytics endpoint or external library.

## Limitations and important notes

- Image presets change the displayed image only. They do **not** change the encoded stream resolution, upscale lower-resolution video to true 4K, reconstruct missing detail or convert the source into real HDR.
- The simulated HDR preset is a visual adjustment, not real HDR source conversion.
- Audio enhancement is tonal/dynamic processing, **not AI noise cancellation**. It does not remove arbitrary background noise or steady room hiss.
- Web Audio processing depends on browser support and the source's Web Audio/CORS behavior.
- Recording and some player features depend on browser permissions and the current Kick player/page context.
- Kick may change its page structure, which can require updates to player and chat detection.
- Browser media metrics do not equal network throughput or display latency.
- Static QA checks do not replace testing on live streams. The included QA report states that the package has not been tested against an actual live Kick stream in this environment.

## Project files

- `manifest.json` — extension manifest.
- `content.js` — page integration and viewing tools.
- `background.js` — extension service worker.
- `popup.html`, `popup.css`, `popup.js` — extension popup.
- `recorder.html`, `recorder.js` — recording surface.
- `route-hook.js` — route monitoring hook.
- `icons/` — extension icons.
- `CHANGELOG.md` — version history.
- `QA-REPORT.md` — static QA scope and known limitations.

KLE is an independent project and is not affiliated with, endorsed by, or officially connected to Kick.
