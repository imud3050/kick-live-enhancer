# KICK LIVE ENHANCER 4.1.3

## 4.1.3 — Audio Quality Enhancer

- Added an optional audio-quality chain separate from the volume boost: low-frequency rumble control, reduced muddiness, improved speech/detail presence, subtle air and gentle dynamic smoothing.
- Added a quality-strength slider. Disabled by default to preserve the original sound until the user enables it.
- Existing volume boost, bass, five-band EQ, normalizer, Audio Protector, 4K image presets and all other features are retained.
- Not AI noise removal: steady room hiss and arbitrary background noise are not removed. Processing depends on Web Audio/CORS permissions from the source.

## 4.1.2 — 4K-tuned image presets
- Added six 4K-oriented display presets: Natural, Detail, Color, Gaming, Cinema and Stream.
- All 4.1.1 presets and all manual sliders are retained without changing their values.
- The 4K presets tune sharpening, contrast, saturation, shadows and highlights for high-resolution viewing. They do not change the encoded stream resolution, perform AI upscaling, or reconstruct missing detail.

## 4.1.1 highlights

### Image controls and presets
- The image panel retains all six original presets and adds ten more: Ultra Clear, simulated HDR, Natural+, Deep Color, Bright, Sports, Anime, Soft, Cool and Sunset.
- Manual controls include brightness, contrast, saturation, hue, sharpening, temperature, tint, shadows and highlights.
- Additional color and lighting controls are saved in local settings and per-channel profiles.
- These are display-side adjustments. Simulated HDR is not an HDR source conversion, and CSS/SVG filters do not upscale source resolution or invent missing detail.
- The supplied user artwork is used for extension icons at 16, 32, 48 and 128 pixels.

## 4.0.0 highlights

### Persistent activation and navigation recovery
The master activation setting is stored in `chrome.storage.local`. KLE now observes KICK's SPA navigation through `history.pushState`, `history.replaceState`, `popstate`, hash changes, DOM changes, and a lightweight URL fallback. It retries player discovery after route transitions rather than requiring an off/on toggle.

### Extension Doctor
Open the extension popup on a KICK tab and choose **فحص الآن**. The report checks activation, content-script initialization, route-monitor hooks, page type, player, toolbar, chat, stored channel-profile count and Stream Doctor status.

### Smart Dock 2.0
Open the toolbar settings and enable **تثبيت الشريط العائم أسفل الشاشة**. While docked:
- Drag the `⋮⋮` grip to move the toolbar.
- Drag the resize grip to change its width.
- Position and width are saved locally and clamped to the viewport.
- Auto-dim can be enabled or disabled. Hover/focus restores visibility.

### Personal Profiles
Existing presets and per-channel profile storage are retained. Dock pinning, auto-hide and width are also included in channel profile settings.

### Stream Doctor
The Smart Tools panel and Extension Doctor show a snapshot of video error, pause/ready/network state, buffer-ahead estimate and dropped frames where exposed by the browser.

## Install / update
1. Extract this ZIP to a stable folder.
2. Open the browser extension manager (`chrome://extensions` in Chromium browsers).
3. Enable Developer mode.
4. Use **Load unpacked** and select the `kick-live-enhancer` folder.
5. Reload any already-open KICK tab once after installing/updating so the new content script is loaded.

## Privacy
- Settings, profiles and saved items remain in local extension storage.
- Diagnostics are generated in the current tab and are not uploaded.
- No added remote service, analytics endpoint or external library is used.

## Limitations
- KICK may change its page structure; player and chat selectors need maintenance when that happens.
- Browser media metrics are not equivalent to network throughput or monitor presentation latency.
- The extension cannot guarantee HLS reconnection or override source-quality decisions made by KICK.
- The automated QA report does not replace a live browser test.


## 4.1.1 — Quality presets

Adds eight quality-focused image presets (HD clarity, Full HD clarity, detail, balanced sharpening, strong sharpening, shadow detail, stream clarity, and color clarity). Existing 4.1.0 image presets and manual controls are retained. These are display-side enhancements only; they do not increase the source stream resolution or reconstruct missing detail.
