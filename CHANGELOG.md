## 4.1.3
- Added an opt-in Audio Quality Enhancer, independent from the volume control and existing bass/EQ/normalizer controls.
- Added a quality-strength slider with restrained low-frequency rumble reduction, muddiness reduction, speech/detail presence, a subtle high-frequency shelf, and gentle dynamic smoothing.
- The quality chain is neutral/bypassed by default; existing volume, bass, five-band EQ, normalizer and Audio Protector behavior remains independently controllable.
- Added per-channel profile persistence and reset/sync handling for the new quality controls.
- This is tonal/dynamic processing, not AI denoising: it does not remove room hiss, voices, or arbitrary background noise. Web Audio processing remains subject to source/CORS permissions.

## 4.1.2
- Added six 4K-tuned image presets: 4K Natural, 4K Detail, 4K Color, 4K Gaming, 4K Cinema and 4K Stream.
- Presets use restrained sharpening with tailored contrast, saturation and tonal adjustments for high-resolution content.
- Retained all 24 earlier presets, their original values, all manual image controls, icons, toolbar, audio, chat, recording, VOD and navigation features.
- These are display-side filters only. They do not convert a lower-resolution stream into true 4K or add missing source detail.

## 4.1.1
- Added eight quality-focused ready presets while retaining all existing presets and manual controls.
- Existing toolbar, playback, chat, audio, recording, and layout code was not modified.
- Clarified that image presets improve perceived clarity only and do not upscale the source stream.

# KICK LIVE ENHANCER — Changelog

## 4.1.0 — Expanded image controls and icon update

- Added four optional manual image controls: color temperature, green/magenta tint, shadows and highlights.
- Added ten additional image presets: Ultra Clear, simulated HDR, Natural+, Deep Color, Bright, Sports, Anime, Soft, Cool and Sunset. The six original presets and their original values remain unchanged.
- Preserved the original brightness, contrast, saturation, hue and sharpness controls.
- Image settings remain local and are included in per-channel profile snapshots.
- Replaced the extension and popup brand icons with the exact artwork supplied by the user, generated at 16, 32, 48 and 128 px.
- No changes to the toolbar lifecycle, player detection, recording, audio, chat, navigation recovery or other existing feature implementations.

## 4.0.0 — Persistent activation, Smart Dock 2.0 and diagnostics

- Fixed SPA navigation recovery: detect `history.pushState`, `history.replaceState`, `popstate`, hash changes, DOM route changes, plus a lightweight URL fallback poll. The content script now schedules player re-detection after KICK route transitions without asking the user to toggle the extension.
- Kept the master `enabled` preference in `chrome.storage.local`; the popup reflects changes made by other extension surfaces.
- Added Smart Dock 2.0: optional pinned dock mode, auto-dim after inactivity, drag-to-position, resize by dragging, viewport clamping, and persisted dock position/width.
- Added Extension Doctor inside the popup.
- Exposed Stream Doctor diagnostics through the toolbar and Extension Doctor.
- Preserved per-channel Personal Profiles and dock preferences.
- No remote endpoints, analytics uploads, or external libraries added.
