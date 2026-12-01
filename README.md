# KICK LIVE ENHANCER (KLE) — 4.1.3

**An independent browser extension for a more customizable Kick viewing experience.**

KICK LIVE ENHANCER adds optional audio processing, display-side image controls, playback and layout tools, chat utilities, per-channel preferences, and diagnostics to Kick.

## Features

### Audio controls
- Volume boost and bass control.
- Five-band equalizer: 60 Hz, 250 Hz, 1 kHz, 4 kHz and 10 kHz.
- Loudness normalization and Audio Protector.
- Optional Audio Quality Enhancer with a strength control. It is disabled by default and is separate from volume boost and EQ.

### Image and color controls
- 30 display presets across natural, cinema, gaming, clarity, color and 4K-oriented styles.
- Manual brightness, contrast, saturation, hue, sharpening, color temperature, tint, shadows and highlights controls.
- Settings can be saved locally and used with per-channel profiles.

### Player and viewing layout
- Playback speed controls and VOD navigation helpers.
- Cinema/focus viewing layouts, picture-in-picture and screenshots.
- A–B segment repeat for supported playback.
- Smart Dock 2.0 with movable/resizable positioning and optional auto-dimming.
- Per-channel viewing profiles.

### Diagnostics and recovery helpers
- Extension Doctor checks extension activation, content-script initialization, navigation hooks, player, toolbar and chat detection.
- Stream Doctor reports browser-exposed playback state, buffering estimates and dropped-frame information where available.
- Persistent activation and route monitoring help the extension recover across Kick's single-page navigation.

### Chat and saved viewing tools
- Chat presentation and filtering utilities.
- Session search/save helpers for supported chat interactions.
- Saved moments and VOD watchlist tools where available in the current page/player context.

## Install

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

## Important limitations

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

---

## الوصف بالعربية

إضافة مستقلة لتحسين تجربة مشاهدة البثوث على Kick. تجمع أدوات للتحكم بالصوت ومعادل الترددات، وفلاتر الصورة والألوان، وأدوات المشغّل ووضع السينما وصورة داخل صورة، وأدوات للدردشة، وملفات إعدادات لكل قناة، بالإضافة إلى أدوات تشخيص حالة المشغّل.

**ملاحظة:** فلاتر الصورة لا ترفع دقة البث فعلياً إلى 4K، وتحسين الصوت ليس عزل ضوضاء بالذكاء الاصطناعي. بعض الميزات تعتمد على دعم المتصفح وبنية مشغّل Kick.

KLE is an independent project and is not affiliated with, endorsed by, or officially connected to Kick.
