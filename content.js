(() => {
  'use strict';

  if (window.__KICK_LIVE_ENHANCER_LOADED__) return;
  window.__KICK_LIVE_ENHANCER_LOADED__ = true;

  const DEFAULTS = Object.freeze({
    enabled: true,
    speed: 1,
    repeat: false,
    hotkeys: { speedDown: '[', speedUp: ']', speedReset: '\\', mute: 'm', fullscreen: 'f', pip: 'p', screenshot: 's', theater: 't', focus: 'g' },
    volume: 100,
    volumeConfigured: false,
    bass: 0,
    audioQualityEnabled: false,
    audioQualityStrength: 55,
    eq60: 0,
    eq250: 0,
    eq1000: 0,
    eq4000: 0,
    eq10000: 0,
    brightness: 100,
    contrast: 100,
    saturation: 100,
    hue: 0,
    sharpness: 0,
    temperature: 0,
    tint: 0,
    shadows: 0,
    highlights: 0,
    imagePreset: 'natural',
    chatHidden: false,
    chatFont: 14,
    chatFilterEnabled: false,
    filterLinks: false,
    filterDuplicates: false,
    mutedWords: '',
    theater: false,
    wide: false,
    focusMode: false,
    hideSuggestions: false,
    disableAutoplay: false,
    notifyReturn: false,
    bufferingAlerts: false,
    bufferAssist: false,
    normalizeAudio: false,
    audioProtector: false,
    protectorThreshold: -9,
    motionComfort: false,
    resourceSaver: false,
    chatFrozen: false,
    chatHighlightEnabled: false,
    highlightWords: '',
    liveBookmarks: {},
    vodProgress: {},
    vodWatchlist: [],
    savedChatMessages: [],
    multiStreams: [],
    wheelVolume: true,
    wheelSpeed: true,
    theme: 'green',
    profile: 'custom',
    dockAutoHide: true,
    dockPinned: false,
    dockWidth: 342,
    dockPosition: null,
    channelProfiles: {}
  });
  const PROFILE_KEYS = ['volume','volumeConfigured','sharpness','temperature','tint','shadows','highlights','imagePreset','bufferAssist','bass','eq60','eq250','eq1000','eq4000','eq10000','normalizeAudio','audioQualityEnabled','audioQualityStrength','audioProtector','protectorThreshold','motionComfort','resourceSaver','brightness','contrast','saturation','hue','chatHidden','chatFont','chatFilterEnabled','filterLinks','filterDuplicates','mutedWords','chatFrozen','chatHighlightEnabled','highlightWords','theater','wide','focusMode','dockAutoHide','dockPinned','dockWidth'];
  const PROFILE_PRESETS = {
    gaming: { volume:110, volumeConfigured:true, sharpness:0.6, imagePreset:'gaming', bufferAssist:false, bass:2, eq60:3, eq250:1, eq1000:0, eq4000:2, eq10000:1, brightness:105, contrast:112, saturation:112, hue:0, chatHidden:false, chatFont:14, chatFilterEnabled:true, filterLinks:true, filterDuplicates:true, mutedWords:'', theater:false, wide:false, focusMode:false, normalizeAudio:true, chatFrozen:false, chatHighlightEnabled:false, highlightWords:'' },
    cinema: { volume:100, volumeConfigured:true, sharpness:0.35, imagePreset:'cinema', bufferAssist:false, bass:1, eq60:2, eq250:0, eq1000:0, eq4000:1, eq10000:1, brightness:100, contrast:108, saturation:105, hue:0, chatHidden:true, chatFont:14, chatFilterEnabled:false, filterLinks:false, filterDuplicates:false, mutedWords:'', theater:true, wide:false, focusMode:false, normalizeAudio:false, chatFrozen:false, chatHighlightEnabled:false, highlightWords:'' },
    podcast: { volume:115, volumeConfigured:true, sharpness:0, imagePreset:'natural', bufferAssist:false, bass:0, eq60:-1, eq250:1, eq1000:2, eq4000:2, eq10000:1, brightness:92, contrast:100, saturation:85, hue:0, chatHidden:false, chatFont:15, chatFilterEnabled:true, filterLinks:true, filterDuplicates:true, mutedWords:'', theater:false, wide:false, focusMode:false, normalizeAudio:true, chatFrozen:false, chatHighlightEnabled:false, highlightWords:'' },
    night: { volume:90, volumeConfigured:true, sharpness:0.15, imagePreset:'night', bufferAssist:false, bass:0, eq60:0, eq250:0, eq1000:0, eq4000:-1, eq10000:-2, brightness:78, contrast:92, saturation:82, hue:0, chatHidden:true, chatFont:14, chatFilterEnabled:false, filterLinks:false, filterDuplicates:false, mutedWords:'', theater:false, wide:false, focusMode:false, normalizeAudio:true, chatFrozen:false, chatHighlightEnabled:false, highlightWords:'' }
  };

  const state = { ...DEFAULTS };
  let initializationPromise = Promise.resolve();
  let initialized = false;
  let routeHooksInstalled = false;
  let lastRouteHref = location.href;
  let routeFallbackTimer = 0;
  let routePollInterval = 0;
  let boundVideo = null;
  let hotkeyCaptureActive = false;
  let playerResizeObserver = null;
  const ICONS = {
    settings: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.1h-2.6v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-1.8-1.8.1-.1A1.7 1.7 0 0 0 8 15a1.7 1.7 0 0 0-1.5-1H6.4v-2.6h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5v-.1H15v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.1V14h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>',
    camera: '<svg viewBox="0 0 24 24"><path d="M4 7h3l1.5-2h7L17 7h3v12H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    enhance: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m12 7 .9 2.6L15.5 11l-2.6.9L12 14.5l-.9-2.6L8.5 11l2.6-1.4L12 7ZM18 14l.5 1.5L20 16l-1.5.5L18 18l-.5-1.5L16 16l1.5-.5L18 14Z"/></svg>',
    speed: '<svg viewBox="0 0 24 24"><path d="M3.5 18a9 9 0 1 1 17 0"/><path d="m12 14 4-5M7 18h10"/><circle cx="12" cy="14" r="1"/></svg>',
    film: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4"/></svg>',
    wide: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" rx="1.5"/><path d="M8 9 5 6m0 0h3M5 6v3m11 6 3 3m0 0h-3m3 0v-3"/></svg>',
    clapper: '<svg viewBox="0 0 24 24"><path d="M3 8h18v12H3zM3 8l2-4h16l-2 4M8 4l2 4m3-4 2 4m3-4 2 4"/></svg>',
    chat: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="m8 18-3 3v-3M7 9h10M7 13h7"/></svg>',
    audio: '<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6l-5 4H4Z"/><path d="M16 9a5 5 0 0 1 0 6M18.5 6.5a8.5 8.5 0 0 1 0 11M21 4a12 12 0 0 1 0 16"/></svg>',
    focus: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><path d="M8 8h8v8H8z"/></svg>',
    multi: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="8" height="7" rx="1.2"/><rect x="13" y="4" width="8" height="7" rx="1.2"/><rect x="3" y="13" width="8" height="7" rx="1.2"/><rect x="13" y="13" width="8" height="7" rx="1.2"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24"><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"/></svg>',
    smart: '<svg viewBox="0 0 24 24"><path d="M12 3a7 7 0 0 0-4 12.75V19a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-3.25A7 7 0 0 0 12 3Z"/><path d="M9 19h6M9 8h.01M15 8h.01M10 12a2.5 2.5 0 0 0 4 0"/></svg>'
  };

  const STYLE = `
    :host { all:initial; display:block!important; width:var(--kle-host-width,342px)!important; min-width:0!important; max-width:calc(100vw - 16px)!important; box-sizing:border-box!important; contain:layout style; }
    *, *::before, *::after { box-sizing:border-box; }
    #kle-controlbar {
      --kle-accent:#53fc18; --kle-text:#eef5ef; --kle-muted:#9aa99e; --kle-line:rgba(203,224,208,.13);
      position:relative; display:flex; align-items:center; justify-content:space-between; flex-wrap:nowrap; gap:2px;
      width:100%; height:32px; min-height:32px; margin:0; padding:3px 5px; direction:ltr; color:var(--kle-text); text-align:center;
      background:linear-gradient(145deg,rgba(19,27,22,.97),rgba(9,14,11,.98));
      border:1px solid rgba(83,252,24,.20); border-radius:12px;
      box-shadow:0 7px 22px rgba(0,0,0,.32),inset 0 1px 0 rgba(255,255,255,.055),0 0 0 1px rgba(0,0,0,.24);
      font:11px/1.1 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
      z-index:30; isolation:isolate; overflow:visible; backdrop-filter:blur(14px) saturate(1.15);
    }
    .kle-toast { position:absolute; left:50%; bottom:calc(100% + 8px); z-index:2147483001; display:none; max-width:min(340px,calc(100vw - 24px)); padding:8px 12px; transform:translateX(-50%); border:1px solid rgba(83,252,24,.28); border-radius:10px; background:rgba(10,15,12,.98); color:#f1f6f2; box-shadow:0 9px 26px rgba(0,0,0,.42); font:11px/1.6 system-ui,sans-serif; text-align:center; direction:rtl; white-space:normal; pointer-events:none; }
    .kle-toast.kle-toast-visible { display:block; }
    #kle-controlbar.kle-idle { opacity:.18; transform:translateY(5px); }
    #kle-controlbar { transition:opacity .22s ease,transform .22s ease; }
    #kle-controlbar button { appearance:none; border:0; cursor:pointer; color:inherit; background:transparent; font:inherit; }
    .kle-action { display:inline-flex; align-items:center; justify-content:center; flex:1 1 0; min-width:20px; max-width:29px; width:26px; height:25px; min-height:25px; padding:0; border:1px solid transparent!important; border-radius:8px; background:transparent!important; color:#c4d0c7!important; white-space:nowrap; transition:background .15s,border-color .15s,color .15s,transform .15s; }
    .kle-action:hover,.kle-action[aria-expanded="true"] { background:rgba(83,252,24,.10)!important; border-color:rgba(83,252,24,.18)!important; color:#f4fff0!important; }
    .kle-action.kle-active { color:var(--kle-accent)!important; background:rgba(83,252,24,.13)!important; border-color:rgba(83,252,24,.25)!important; box-shadow:inset 0 0 9px rgba(83,252,24,.05); }
    .kle-action svg { display:block; width:16px; height:16px; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; }
    .kle-action span { display:none!important; }
    .kle-popover { position:absolute; z-index:2147483000; top:calc(100% + 9px); right:0; display:none; width:min(365px,calc(100vw - 34px)); max-height:min(68vh,560px); overflow:auto; padding:14px; color:#eef5ef; background:linear-gradient(150deg,#151e18,#0d130f 80%); border:1px solid rgba(83,252,24,.18); border-radius:14px; box-shadow:0 18px 48px rgba(0,0,0,.62),inset 0 1px 0 rgba(255,255,255,.045); direction:rtl; text-align:right; scrollbar-width:thin; scrollbar-color:#405444 transparent; }
    .kle-popover.kle-open { display:block; }
    #kle-controlbar.kle-docked .kle-popover { top:auto; bottom:calc(100% + 9px); }
    .kle-dock-grip { display:none; flex:0 0 16px; width:16px; height:24px; padding:0!important; border:1px solid rgba(83,252,24,.22)!important; border-radius:6px!important; color:#a8f498!important; cursor:grab!important; touch-action:none; font-size:12px!important; letter-spacing:-2px; }
    .kle-dock-resize { display:none; flex:0 0 12px; width:12px; height:22px; padding:0!important; border:0!important; border-inline-start:1px solid rgba(255,255,255,.18)!important; border-radius:0!important; cursor:ew-resize!important; touch-action:none; color:#9aaa9f!important; }
    #kle-controlbar.kle-docked .kle-dock-grip,#kle-controlbar.kle-docked .kle-dock-resize { display:inline-flex; align-items:center; justify-content:center; }
    #kle-controlbar.kle-docked { gap:3px; }
    #kle-controlbar.kle-docked .kle-action { max-width:38px; }
    #kle-controlbar.kle-docked.kle-idle { opacity:.24; }
    .kle-popover-title { display:flex; align-items:center; justify-content:space-between; gap:12px; margin:-1px 0 13px; padding-bottom:9px; border-bottom:1px solid rgba(255,255,255,.08); color:#f3faf4; font-weight:900; font-size:12px; }
    .kle-row { display:grid; grid-template-columns:91px minmax(70px,1fr) 48px; align-items:center; gap:9px; margin:11px 0; color:#dce7de; font-size:10px; }
    .kle-row input[type=range] { width:100%; margin:0; accent-color:var(--kle-accent); cursor:pointer; }
    .kle-row output { color:var(--kle-accent); text-align:left; font-variant-numeric:tabular-nums; font-weight:850; }
    .kle-note { margin-top:10px; padding:9px 10px; color:#b8c7bc; background:rgba(255,255,255,.035); border:1px solid rgba(255,255,255,.055); border-radius:9px; font-size:10px; line-height:1.7; }
    .kle-small-btn { min-height:30px; padding:0 11px; border:1px solid rgba(202,226,207,.13)!important; border-radius:8px; background:rgba(255,255,255,.045)!important; color:#eaf3ec!important; font-size:10px!important; font-weight:750!important; transition:background .15s,border-color .15s,color .15s; }
    .kle-small-btn:hover { border-color:rgba(83,252,24,.45)!important; background:rgba(83,252,24,.08)!important; color:#fff!important; }
    .kle-small-btn:disabled { opacity:.4!important; cursor:not-allowed!important; }
    .kle-button-row { display:flex; flex-wrap:wrap; gap:6px; margin-top:10px; }
    .kle-preset-row { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:6px; margin:8px 0 11px; }
    .kle-preset-row .kle-small-btn.kle-selected { border-color:var(--kle-accent)!important; color:var(--kle-accent)!important; background:rgba(83,252,24,.10)!important; box-shadow:inset 0 0 0 1px rgba(83,252,24,.06); }
    .kle-rate-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:6px; }
    .kle-rate { min-height:32px; border:1px solid rgba(202,226,207,.12)!important; border-radius:8px; background:#19231c!important; color:#e7f0e9!important; font-size:10px!important; font-weight:800!important; }
    .kle-rate:disabled { opacity:.35!important; cursor:not-allowed!important; }
    .kle-rate.kle-selected { color:var(--kle-accent)!important; border-color:rgba(83,252,24,.5)!important; background:rgba(83,252,24,.095)!important; }
    .kle-switchline { display:flex; justify-content:space-between; align-items:center; gap:12px; margin:11px 0; color:#dce7de; font-size:10px; }
    .kle-switchline input { width:16px; height:16px; accent-color:var(--kle-accent); cursor:pointer; }
    .kle-select { width:100%; min-height:34px; padding:6px 9px; color:#edf5ef; background:#0d140f; border:1px solid rgba(202,226,207,.13); border-radius:8px; font:10px/1.55 system-ui,sans-serif; resize:vertical; outline:none; }
    .kle-select:focus { border-color:rgba(83,252,24,.55); box-shadow:0 0 0 3px rgba(83,252,24,.075); }
    .kle-section-label { margin:14px 0 8px; padding-bottom:5px; border-bottom:1px solid rgba(255,255,255,.06); color:var(--kle-accent); font-size:9px; font-weight:950; letter-spacing:.25px; }
    .kle-statusline { margin-top:9px; color:#9eafa2; font-size:10px; min-height:16px; }
    .kle-bookmark-list { display:flex; flex-direction:column; gap:7px; max-height:220px; overflow:auto; margin-top:10px; }
    .kle-bookmark-item { display:grid; grid-template-columns:minmax(0,1fr) auto auto; align-items:center; gap:7px; padding:8px; border:1px solid rgba(202,226,207,.09); border-radius:9px; background:rgba(255,255,255,.028); }
    .kle-bookmark-main { min-width:0; color:#e8f0ea; font-size:10px; line-height:1.55; overflow-wrap:anywhere; }
    .kle-bookmark-time { display:block; margin-top:2px; color:var(--kle-accent); font-size:9px; font-weight:800; font-variant-numeric:tabular-nums; }
    .kle-smart-note { margin:8px 0 10px; padding:9px 10px; color:#c2d0c6; background:rgba(83,252,24,.045); border:1px solid rgba(83,252,24,.12); border-radius:9px; font-size:10px; line-height:1.7; }
    html.kle-motion-comfort *, html.kle-motion-comfort *::before, html.kle-motion-comfort *::after { scroll-behavior:auto!important; animation-duration:.001ms!important; animation-iteration-count:1!important; transition-duration:.001ms!important; caret-color:transparent!important; }
    .kle-mini-btn { min-height:27px; padding:0 8px; border:1px solid rgba(202,226,207,.12)!important; border-radius:7px; background:#19231c!important; color:#eaf3ec!important; font-size:9px!important; }
    @media(max-width:370px) { #kle-controlbar { gap:0; padding:3px 3px; } .kle-action { min-width:18px; max-width:27px; } .kle-action svg { width:15px; height:15px; } }
  `;

  let currentVideo = null;
  let playerRoot = null;
  let chatRoot = null;
  let host = null;
  let shadow = null;
  let bar = null;
  let observer = null;
  let scanTimer = 0;
  let scanInterval = 0;
  let chatStyleNode = null;
  let wideOriginal = null;
  let loopA = null;
  let loopB = null;
  let audioGraph = new WeakMap();
  // Cache failed Web Audio attachment attempts per media element/source.
  // Some Kick streams are CORS-protected; retrying every 500ms would create
  // repeated AudioContexts and waste resources without making the source processable.
  let audioGraphFailures = new WeakMap();
  let videoOriginals = new WeakMap();
  let autoplayOriginals = new WeakMap();
  let chatOriginals = new WeakMap();
  let hiddenOriginals = new WeakMap();
  let toastNode = null;
  let toastTimer = 0;
  let spacingOriginal = null;
  let positionRaf = 0;
  let theaterBackdrop = null;
  let theaterScrollLock = null;
  let hasVideoPlayed = false;
  let focusStyleNode = null;
  let focusHiddenOriginals = new WeakMap();
  let chatMessageObserver = null;
  let chatMessageObserverRoot = null;
  let chatFilterSignature = '';
  let chatAppliedRoot = null;
  let chatAppliedSignature = '';
  let chatMemoryObserver = null;
  let chatMemoryRoot = null;
  let chatMemoryEntries = [];
  const chatMemorySignatures = new Set();
  let lastChatContextMessage = null;
  let chatFilterTimer = 0;
  let chatFreezeObserver = null;
  let chatFreezeScroller = null;
  let chatFreezeScrollHandler = null;
  let chatFreezeOriginal = null;
  let chatFreezeManualUntil = 0;
  let chatFrozenTop = 0;
  let chatHighlightStyleNode = null;
  let chatWindowNode = null;
  let chatWindowPlaceholder = null;
  let chatWindowOriginal = null;
  let playbackMonitorTimer = 0;
  let normalizerTimer = 0;
  let frameSample = null;
  let bufferAlertBadSamples = 0;
  let bufferAlertLastAt = 0;
  let multiViewOverlay = null;
  let multiViewController = null;
  let resourceTouchedVideos = new Set();
  let resourceOriginals = new WeakMap();
  let motionComfortStyleNode = null;
  let multiViewStyleNode = null;
  let sharpenSvgRoot = null;
  let sharpenMatrixNode = null;
  let colorMatrixNode = null;
  let colorTransferNodes = null;
  let protectorStatusNode = null;
  let bufferAssistActive = false;
  let bufferAssistRestoreTimer = 0;
  let resourceScanTimer = 0;
  let bookmarkListNode = null;
  let bookmarkNoteInput = null;
  let bufferHealthNode = null;
  let streamInterruptionAt = 0;
  let chatRecoveryLastAt = 0;
  let lastVodProgressWrite = 0;
  let lastChannelKey = '';
  const chatFilteredOriginals = new WeakMap();

  function normalizeState(data = {}) {
    const merged = { ...DEFAULTS, ...(data || {}) };
    merged.hotkeys = { ...DEFAULTS.hotkeys, ...(data?.hotkeys || {}) };
    const clamp = (value, min, max, fallback) => {
      const n = Number(value);
      return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
    };
    merged.speed = clamp(merged.speed, .07, 16, 1);
    merged.volume = clamp(merged.volume, 0, 1000, 100);
    merged.protectorThreshold = clamp(merged.protectorThreshold, -24, -3, -9);
    merged.audioQualityStrength = clamp(merged.audioQualityStrength, 0, 100, 55);
    merged.bass = clamp(merged.bass, -12, 12, 0);
    merged.brightness = clamp(merged.brightness, 50, 160, 100);
    merged.contrast = clamp(merged.contrast, 50, 160, 100);
    merged.saturation = clamp(merged.saturation, 0, 200, 100);
    merged.hue = clamp(merged.hue, 0, 360, 0);
    merged.sharpness = clamp(merged.sharpness, 0, 2, 0);
    merged.temperature = clamp(merged.temperature, -100, 100, 0);
    merged.tint = clamp(merged.tint, -100, 100, 0);
    merged.shadows = clamp(merged.shadows, -100, 100, 0);
    merged.highlights = clamp(merged.highlights, -100, 100, 0);
    if (!['natural','vivid','cinema','gaming','night','warm','ultra-clear','hdr','natural-plus','deep-color','bright','sports','anime','soft','cool','sunset','hd-clarity','fullhd-clarity','detail-plus','balanced-sharp','sharp-max','dark-detail','stream-clarity','color-clarity','4k-natural','4k-detail','4k-color','4k-gaming','4k-cinema','4k-stream'].includes(merged.imagePreset)) merged.imagePreset = 'natural';
    // Migrate the old confusing name. This setting only controls buffering alerts;
    // it never changes the source quality selected in Kick.
    if (!Object.prototype.hasOwnProperty.call(data || {}, 'bufferingAlerts') &&
        Object.prototype.hasOwnProperty.call(data || {}, 'qualityGuard')) {
      merged.bufferingAlerts = Boolean(data.qualityGuard);
    }
    delete merged.qualityGuard;
    delete merged.qualityGuardAuto;
    merged.chatFont = clamp(merged.chatFont, 10, 24, 14);
    merged.dockWidth = clamp(merged.dockWidth, 270, 660, 342);
    if (!merged.dockPosition || typeof merged.dockPosition !== 'object' || !Number.isFinite(Number(merged.dockPosition.x)) || !Number.isFinite(Number(merged.dockPosition.y))) merged.dockPosition = null;
    else merged.dockPosition = { x: Math.round(Number(merged.dockPosition.x)), y: Math.round(Number(merged.dockPosition.y)) };
    for (const key of ['eq60','eq250','eq1000','eq4000','eq10000']) merged[key] = clamp(merged[key], -12, 12, 0);
    if (typeof merged.mutedWords !== 'string') merged.mutedWords = '';
    if (typeof merged.highlightWords !== 'string') merged.highlightWords = '';
    if (!merged.liveBookmarks || typeof merged.liveBookmarks !== 'object' || Array.isArray(merged.liveBookmarks)) merged.liveBookmarks = {};
    if (!merged.vodProgress || typeof merged.vodProgress !== 'object' || Array.isArray(merged.vodProgress)) merged.vodProgress = {};
    if (!Array.isArray(merged.vodWatchlist)) merged.vodWatchlist = [];
    if (!Array.isArray(merged.savedChatMessages)) merged.savedChatMessages = [];
    merged.vodWatchlist = merged.vodWatchlist.filter(item => item && typeof item.url === 'string' && /^https:\/\/(?:www\.)?kick\.com\//i.test(item.url)).slice(-100);
    merged.savedChatMessages = merged.savedChatMessages.filter(item => item && typeof item.text === 'string').slice(-500);
    if (!Array.isArray(merged.multiStreams)) merged.multiStreams = [];
    merged.multiStreams = merged.multiStreams.map(item => String(item || '').trim().toLowerCase()).filter(item => /^[a-z0-9_]{1,25}$/.test(item)).slice(0,4);
    if (!merged.channelProfiles || typeof merged.channelProfiles !== 'object' || Array.isArray(merged.channelProfiles)) merged.channelProfiles = {};
    if (!['green', 'purple', 'blue', 'red'].includes(merged.theme)) merged.theme = 'green';
    if (!['custom','gaming','cinema','podcast','night'].includes(merged.profile)) merged.profile = 'custom';
    for (const key of ['enabled','repeat','volumeConfigured','chatHidden','chatFilterEnabled','filterLinks','filterDuplicates','theater','wide','focusMode','hideSuggestions','disableAutoplay','notifyReturn','bufferingAlerts','normalizeAudio','audioQualityEnabled','chatFrozen','chatHighlightEnabled','wheelVolume','wheelSpeed','audioProtector','motionComfort','resourceSaver','bufferAssist','dockAutoHide','dockPinned']) merged[key] = Boolean(merged[key]);
    return merged;
  }
  function storageGet() {
    return new Promise(resolve => {
      try {
        chrome.storage.local.get(null, data => {
          if (chrome.runtime.lastError) {
            resolve(normalizeState());
            return;
          }
          const stored = data || {};
          const normalized = normalizeState(stored);
          const migration = {};
          if (!Object.prototype.hasOwnProperty.call(stored, 'bufferingAlerts') && Object.prototype.hasOwnProperty.call(stored, 'qualityGuard')) {
            migration.bufferingAlerts = Boolean(stored.qualityGuard);
          }
          if (Object.keys(migration).length) {
            try { chrome.storage.local.set(migration); } catch { /* Keep the migrated value in memory. */ }
          }
          if (Object.prototype.hasOwnProperty.call(stored, 'qualityGuard') || Object.prototype.hasOwnProperty.call(stored, 'qualityGuardAuto')) {
            try { chrome.storage.local.remove(['qualityGuard', 'qualityGuardAuto']); } catch { /* Old keys are ignored if cleanup is unavailable. */ }
          }
          resolve(normalized);
        });
      } catch { resolve(normalizeState()); }
    });
  }
  function channelKey() {
    const slug = location.pathname.split('/').filter(Boolean)[0] || '';
    return isSupportedWatchRoute() && !['video','videos'].includes(slug.toLowerCase()) ? slug.toLowerCase() : '';
  }
  function snapshotChannelProfile() {
    if (!lastChannelKey) return;
    const settings = {};
    PROFILE_KEYS.forEach(key => { settings[key] = state[key]; });
    const profiles = { ...(state.channelProfiles || {}), [lastChannelKey]: { profile: state.profile, settings } };
    state.channelProfiles = profiles;
    try { chrome.storage.local.set({ channelProfiles: profiles }); } catch {}
  }
  function saveState(patch = {}) {
    Object.assign(state, patch);
    try { chrome.storage.local.set({ ...patch }); } catch { /* extension context may be closing */ }
    if (lastChannelKey && Object.keys(patch).some(key => PROFILE_KEYS.includes(key) || key === 'profile')) snapshotChannelProfile();
  }
  function loadChannelProfile(key) {
    if (!key || key === lastChannelKey) return;
    lastChannelKey = key;
    const saved = state.channelProfiles?.[key];
    if (saved?.settings && typeof saved.settings === 'object') {
      Object.assign(state, normalizeState({ ...state, ...saved.settings, profile: saved.profile || 'custom' }));
      return true;
    }
    const defaults = {};
    PROFILE_KEYS.forEach(setting => { defaults[setting] = DEFAULTS[setting]; });
    Object.assign(state, defaults, { profile:'custom' });
    return true;
  }
  function applyProfilePreset(name) {
    const preset = PROFILE_PRESETS[name];
    if (!preset) return;
    Object.assign(state, preset, { profile: name });
    applyAll();
    syncControls();
    saveState({ ...preset, profile: name });
    setStatus(`تم تطبيق ملف ${({gaming:'الألعاب',cinema:'السينما',podcast:'البودكاست',night:'الليل'})[name] || name}`);
  }
  function setStatus(message) {
    if (toastNode && message) {
      toastNode.textContent = message;
      toastNode.classList.add('kle-toast-visible');
      clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toastNode?.classList.remove('kle-toast-visible'), 2400);
    }
  }
  function visibleRect(element) {
    if (!element?.isConnected) return null;
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity || 1) <= 0) return null;
    return rect.width > 0 && rect.height > 0 ? rect : null;
  }
  // Supported watch pages: a single-segment live channel, or a channel VOD route.
  // Browse/listing/profile pages are deliberately excluded.
  function isVodRoute() {
    const parts = location.pathname.split('/').filter(Boolean);
    if (parts.length >= 3 && parts[parts.length - 2].toLowerCase() === 'videos') return true;
    if (parts.length >= 2 && parts[0].toLowerCase() === 'video') return true;
    return false;
  }
  function vodIdFromRoute() {
    const parts = location.pathname.split('/').filter(Boolean);
    if (parts.length >= 3 && parts[parts.length - 2].toLowerCase() === 'videos') return parts[parts.length - 1];
    if (parts.length >= 2 && parts[0].toLowerCase() === 'video') return parts[1];
    return '';
  }
  function isLiveChannelRoute() {
    const parts = location.pathname.split('/').filter(Boolean);
    if (parts.length !== 1) return false;
    const reserved = new Set(['browse', 'categories', 'category', 'following', 'search', 'clips', 'videos', 'video', 'about', 'settings', 'dashboard', 'subscriptions', 'profile']);
    return !reserved.has(parts[0].toLowerCase());
  }
  function isSupportedWatchRoute() { return isLiveChannelRoute() || isVodRoute(); }
  function currentVodKey() { const id = vodIdFromRoute(); return id ? `vod:${id}` : ''; }
  function collectVideos(root = document, output = []) {
    try {
      root.querySelectorAll?.('video').forEach(video => output.push(video));
      root.querySelectorAll?.('*').forEach(node => { if (node.shadowRoot) collectVideos(node.shadowRoot, output); });
    } catch { /* detached subtree */ }
    return output;
  }
  function findMainVideo() {
    if (!isSupportedWatchRoute()) return null;
    return collectVideos()
      .map(video => ({ video, rect: visibleRect(video) }))
      .filter(item => item.rect && item.rect.width >= 320 && item.rect.height >= 180)
      .sort((a, b) => (b.rect.width * b.rect.height) - (a.rect.width * a.rect.height))[0]?.video || null;
  }
  function findPlayerRoot(video) {
    // While Cinema mode is active the known player wrapper is intentionally
    // portaled to body. Keep using it instead of treating the portal as a
    // missing player during the page MutationObserver rescan.
    if (state.theater && wideOriginal?.node?.isConnected && wideOriginal.node.contains(video)) return wideOriginal.node;
    const vr = video.getBoundingClientRect();
    const fitsPlayer = candidate => {
      const rect = candidate && visibleRect(candidate);
      return !!rect && rect.width >= vr.width * .94 && rect.width <= vr.width * 1.24 &&
        rect.height >= vr.height * .88 && rect.height <= vr.height + 140;
    };
    // Prefer a specifically named player wrapper, but never accept a broad
    // page/content container just because it happens to contain the video.
    const selectors = [
      '[data-testid="video-player"]', '[class*="video-player" i]',
      '[class*="player-wrapper" i]', '[class*="player-container" i]'
    ];
    for (const selector of selectors) {
      try {
        const candidate = video.closest(selector);
        if (fitsPlayer(candidate)) return candidate;
      } catch { /* invalid selector on unusual browser */ }
    }
    // Walk upward from the video and choose the nearest correctly-sized box.
    // The old implementation selected the largest ancestor and could choose
    // the entire stream page, moving the toolbar into the page layout.
    let node = video.parentElement;
    for (let depth = 0; node && depth < 8; depth++, node = node.parentElement) {
      if (node === document.body || node === document.documentElement) break;
      if (fitsPlayer(node)) return node;
      const rect = visibleRect(node);
      if (rect && (rect.width > vr.width * 1.24 || rect.height > vr.height + 140)) break;
    }
    return null;
  }
  function findChatRoot() {
    // Select the stable outer chat column, not the inner message list. Kick can
    // replace the scroll/message subtree frequently; styling that short-lived
    // node makes the chat flash while Wide mode is active.
    const selectors = [
      '[data-testid*="chatroom" i]', '[data-testid*="chat-container" i]',
      '[data-testid*="chat" i]', '[aria-label*="chat" i]',
      '[class*="chatroom" i]', '[class*="chat-container" i]',
      '[class*="chat-room" i]'
    ];
    const candidates = new Set();
    for (const selector of selectors) {
      try { document.querySelectorAll(selector).forEach(node => candidates.add(node)); } catch { /* ignore */ }
    }
    // The actual message scroller may be the only node with a chat-specific
    // selector. Walk a few ancestors and include a stable right-column wrapper
    // even when Kick gives that wrapper a generated class name.
    for (const seed of [...candidates]) {
      let parent = seed?.parentElement;
      for (let depth = 0; parent && parent !== document.body && depth < 5; depth++, parent = parent.parentElement) {
        const rect = visibleRect(parent);
        if (rect && rect.width >= 180 && rect.width <= Math.min(680, window.innerWidth * .55) &&
            rect.height >= Math.max(180, window.innerHeight * .30) && rect.right > window.innerWidth * .52) {
          candidates.add(parent);
        }
      }
    }
    const visible = [...candidates].filter(node => {
      if (!node?.isConnected || node === host || host?.contains(node) || node.contains(host)) return false;
      const rect = visibleRect(node);
      if (!rect) return false;
      // Chat is a side panel: bound width to avoid accidentally selecting the
      // page/main application wrapper if it happens to contain “chat” in its name.
      return rect.width >= 180 && rect.width <= Math.min(680, window.innerWidth * .55) &&
        rect.height >= Math.max(180, window.innerHeight * .30) && rect.right > window.innerWidth * .52;
    });
    if (!visible.length) return null;

    const score = node => {
      const rect = node.getBoundingClientRect();
      const area = rect.width * rect.height;
      const hasMessages = !!node.querySelector('[data-testid*="message" i],[class*="chat-message" i],[data-chat-entry]');
      const hasScroller = [...node.querySelectorAll('*')].some(child => {
        try { const st=getComputedStyle(child); return child.scrollHeight > child.clientHeight + 40 && /(auto|scroll)/.test(st.overflowY); }
        catch { return false; }
      });
      // Prefer the outer, persistent panel and penalize an inner message list.
      return area + (hasMessages ? 12000 : 0) + (hasScroller ? 18000 : 0);
    };
    return visible.sort((a,b) => score(b) - score(a))[0] || null;
  }
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function button(id, label, icon, title = label) {
    const node = el('button', 'kle-action');
    node.id = id; node.type = 'button'; node.title = title;
    node.setAttribute('aria-label', title);
    node.innerHTML = `${icon || ''}${label ? `<span>${label}</span>` : ''}`;
    return node;
  }
  function popover(id, title) {
    const pop = el('div', 'kle-popover');
    pop.id = id; pop.setAttribute('role', 'group'); pop.setAttribute('aria-label', title);
    const head = el('div', 'kle-popover-title');
    head.append(el('span', '', title));
    const close = el('button', 'kle-small-btn', 'إغلاق');
    close.type = 'button'; close.addEventListener('click', () => {
      pop.classList.remove('kle-open'); pop._trigger?.setAttribute('aria-expanded', 'false'); schedulePositionUpdate();
    });
    head.append(close); pop.append(head);
    return pop;
  }
  function imageSliderSuffix(key) { return key === 'hue' ? '°' : key === 'sharpness' ? '×' : (['temperature','tint','shadows','highlights'].includes(key) ? '' : '%'); }
  function sliderDisplay(key, value, suffix) { return key === 'volume' && Number(value) > 100 ? `${(Number(value)/100).toFixed(1)}×` : `${value}${suffix}`; }
  function addSlider(pop, key, label, min, max, suffix = '%', step = 1, onChange = applyAll) {
    const row = el('label', 'kle-row');
    const name = el('span', '', label);
    const input = document.createElement('input');
    input.type = 'range'; input.min = String(min); input.max = String(max); input.step = String(step); input.value = String(state[key]);
    input.setAttribute('aria-label', label);
    const output = el('output', '', sliderDisplay(key,state[key],suffix));
    input.addEventListener('input', () => {
      state[key] = Number(input.value);
      if (key === 'volume') state.volumeConfigured = true;
      output.textContent = sliderDisplay(key,state[key],suffix);
      onChange(); saveState({ [key]: state[key], ...(key === 'volume' || key === 'bass' ? { volumeConfigured: true } : {}) });
    });
    row.append(name, input, output); pop.append(row);
    return { input, output };
  }
  function addCheckbox(parent, key, label, callback) {
    const row = el('label', 'kle-switchline');
    row.append(el('span', '', label));
    const check = document.createElement('input');
    check.type = 'checkbox'; check.checked = !!state[key]; check.setAttribute('aria-label', label);
    check.addEventListener('change', () => {
      state[key] = check.checked;
      saveState({ [key]: state[key] });
      if (callback) callback(); else applyAll();
      updateButtons();
    });
    row.append(check); parent.append(row);
    return check;
  }
  function openPopover(target, trigger, all) {
    all.forEach(item => {
      if (item !== target) item.classList.remove('kle-open');
      item._trigger?.setAttribute('aria-expanded', 'false');
    });
    target.classList.toggle('kle-open');
    if (trigger) {
      target._trigger = trigger;
      trigger.setAttribute('aria-expanded', String(target.classList.contains('kle-open')));
    }
    schedulePositionUpdate();
  }

  function buildUI() {
    if (host?.isConnected) return;
    clearTimeout(toastTimer); toastTimer = 0;
    host = document.createElement('div');
    host.id = 'kle-control-host';
    host.style.cssText = 'all:initial!important;display:block!important;width:0!important;max-width:100vw!important;min-width:0!important;margin:0!important;padding:0!important;position:fixed!important;left:0!important;top:0!important;z-index:2147482000!important;visibility:hidden!important;pointer-events:none!important;';
    shadow = host.attachShadow({ mode: 'open' });
    const style = document.createElement('style'); style.textContent = STYLE; shadow.append(style);
    bar = el('section'); bar.id = 'kle-controlbar'; bar.setAttribute('aria-label', 'KICK LIVE ENHANCER');
    const dockMoveHandle = el('button','kle-dock-grip','⋮⋮'); dockMoveHandle.type='button'; dockMoveHandle.title='اسحب لتحريك الشريط'; dockMoveHandle.setAttribute('aria-label','تحريك الشريط العائم');
    const dockResizeHandle = el('button','kle-dock-resize','◧'); dockResizeHandle.type='button'; dockResizeHandle.title='اسحب لتغيير العرض'; dockResizeHandle.setAttribute('aria-label','تغيير عرض الشريط');
    const beginDockGesture = (event, mode) => {
      if (!bar?.classList.contains('kle-docked') || event.button !== 0) return;
      event.preventDefault(); event.stopPropagation();
      const start = host.getBoundingClientRect(); const startX=event.clientX, startY=event.clientY;
      const pointerMove = move => {
        if (mode==='move') {
          const maxX=Math.max(8,window.innerWidth-start.width-8), maxY=Math.max(8,window.innerHeight-start.height-8);
          const x=Math.max(8,Math.min(maxX,start.left+(move.clientX-startX)));
          const y=Math.max(8,Math.min(maxY,start.top+(move.clientY-startY)));
          host.style.setProperty('left',`${x}px`,'important'); host.style.setProperty('top',`${y}px`,'important');
        } else {
          const next=Math.max(270,Math.min(Math.min(660,window.innerWidth-16),start.width+(move.clientX-startX)));
          state.dockWidth=next; host.style.setProperty('--kle-host-width',`${next}px`);
        }
      };
      const pointerUp = () => {
        window.removeEventListener('pointermove',pointerMove); window.removeEventListener('pointerup',pointerUp);
        const rect=host.getBoundingClientRect();
        if (mode==='move') saveState({dockPosition:{x:Math.round(rect.left),y:Math.round(rect.top)}});
        else saveState({dockWidth:Math.round(rect.width)});
        scheduleDockIdle();
      };
      window.addEventListener('pointermove',pointerMove,{passive:false}); window.addEventListener('pointerup',pointerUp,{once:true});
    };
    dockMoveHandle.addEventListener('pointerdown',event=>beginDockGesture(event,'move'));
    dockResizeHandle.addEventListener('pointerdown',event=>beginDockGesture(event,'resize'));
    bar.addEventListener('pointerenter',()=>{bar.classList.remove('kle-idle');clearTimeout(dockIdleTimer);});
    bar.addEventListener('pointermove',()=>{if(bar.classList.contains('kle-docked'))scheduleDockIdle();},{passive:true});
    bar.addEventListener('pointerleave',scheduleDockIdle);
    bar.addEventListener('focusin',()=>{bar.classList.remove('kle-idle');clearTimeout(dockIdleTimer);});
    bar.addEventListener('focusout',scheduleDockIdle);

    // Compact icon-only row inspired by the reference toolbar (13 controls / 342px).
    const settingsBtn = button('kle-settings-btn', '', ICONS.settings, 'الإعدادات');
    const multiBtn = button('kle-multi-btn', '', ICONS.multi, 'مشاهدة متعددة حتى أربع قنوات');
    const bookmarkBtn = button('kle-bookmark-btn', '', ICONS.bookmark, 'حفظ لحظات البث');
    const screenshotBtn = button('kle-shot-btn', '', ICONS.camera, 'التقاط لقطة شاشة');
    const imageBtn = button('kle-image-btn', '', ICONS.enhance, 'فلاتر وتحسين الصورة');
    const speedBtn = button('kle-speed-btn', '', ICONS.speed, 'سرعة التشغيل والتكرار');
    const theaterBtn = button('kle-theater-btn', '', ICONS.film, 'وضع السينما');
    const wideBtn = button('kle-wide-btn', '', ICONS.wide, 'توسيع المشغل');
    const pipBtn = button('kle-pip-btn', '', ICONS.clapper, 'مشغل صورة داخل صورة');
    const chatBtn = button('kle-chat-btn', '', ICONS.chat, 'إظهار أو إخفاء الدردشة');
    const volumeBtn = button('kle-volume-btn', '', ICONS.audio, 'تحسين الصوت وجودته');
    const focusBtn = button('kle-focus-btn', '', ICONS.focus, 'وضع التركيز');
    const smartBtn = button('kle-smart-btn', '', ICONS.smart, 'أدوات الراحة الذكية');
    toastNode = el('div', 'kle-toast'); toastNode.setAttribute('role', 'status'); toastNode.setAttribute('aria-live', 'polite');

    const speedPop = popover('kle-speed-pop', 'سرعة التشغيل');
    const rateGrid = el('div', 'kle-rate-grid');
    const rates = [0.07, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 8, 12, 16];
    const rateButtons = [];
    rates.forEach(rate => {
      const b = el('button', 'kle-rate', `${rate}×`); b.type = 'button';
      b.addEventListener('click', () => setSpeed(rate));
      rateGrid.append(b); rateButtons.push({ rate, button: b });
    });
    speedPop.append(rateGrid);
    const speedNote = el('div', 'kle-note', 'سرعة البث المباشر تعتمد على المخزن المؤقت ودعم المشغل. قد يعود البث إلى 1× تلقائياً عند تغيير القناة أو المصدر.');
    speedPop.append(speedNote);
    const loopLabel = el('div', 'kle-section-label', 'تكرار مقطع محدد (A–B)'); speedPop.append(loopLabel);
    const loopButtons = el('div', 'kle-button-row');
    const loopAButton = el('button', 'kle-small-btn', 'تحديد البداية A'); loopAButton.type = 'button';
    const loopBButton = el('button', 'kle-small-btn', 'تحديد النهاية B'); loopBButton.type = 'button';
    const loopClearButton = el('button', 'kle-small-btn', 'مسح التكرار'); loopClearButton.type = 'button';
    loopAButton.addEventListener('click', setLoopA); loopBButton.addEventListener('click', setLoopB); loopClearButton.addEventListener('click', clearLoop);
    loopButtons.append(loopAButton, loopBButton, loopClearButton); speedPop.append(loopButtons);
    const loopStatus = el('div', 'kle-statusline', 'لم يتم تحديد مقطع.'); speedPop.append(loopStatus);
    const repeatCheck = addCheckbox(speedPop, 'repeat', 'تكرار المقطع بالكامل (لـ VOD)', applyVideo);
    speedPop.append(el('div','kle-section-label','أدوات التسجيلات VOD'));
    const seekRow=el('div','kle-button-row');
    [['−10 ث','-10'],['−5 ث','-5'],['−1 ث','-1'],['+1 ث','1'],['+5 ث','5'],['+10 ث','10']].forEach(([label,delta])=>{const b=el('button','kle-mini-btn',label);b.type='button';b.addEventListener('click',()=>precisionSeek(Number(delta)));seekRow.append(b);});
    speedPop.append(seekRow);
    const seekInput=document.createElement('input');seekInput.className='kle-select';seekInput.type='text';seekInput.placeholder='توقيت مثل 00:12:35';seekInput.setAttribute('aria-label','الانتقال إلى توقيت في التسجيل');
    const seekGo=el('button','kle-small-btn','انتقال إلى التوقيت');seekGo.type='button';seekGo.addEventListener('click',()=>seekToTimestamp(seekInput.value));
    const resumeButton=el('button','kle-small-btn','لا يوجد موضع محفوظ');resumeButton.type='button';resumeButton.disabled=true;resumeButton.addEventListener('click',resumeVodPosition);
    const vodSeekRow=el('div','kle-button-row');vodSeekRow.append(seekGo,resumeButton);speedPop.append(seekInput,vodSeekRow);
    speedPop.append(el('div','kle-note','أدوات التقديم والاستكمال مخصصة لتسجيلات VOD القابلة للتقديم. لا تنشئ نافذة رجوع للبث الحي إذا لم يوفر المشغل نطاق DVR.'));

    const bookmarkPop = popover('kle-bookmark-pop', 'لحظات البث المحفوظة');
    bookmarkNoteInput=document.createElement('input');bookmarkNoteInput.className='kle-select';bookmarkNoteInput.type='text';bookmarkNoteInput.maxLength=140;bookmarkNoteInput.placeholder='ملاحظة قصيرة لهذه اللحظة (اختياري)';
    const bookmarkAdd=el('button','kle-small-btn','حفظ اللحظة الآن');bookmarkAdd.type='button';bookmarkAdd.addEventListener('click',addLiveBookmark);
    bookmarkListNode=el('div','kle-bookmark-list');
    const bookmarkExport=el('button','kle-small-btn','تصدير JSON');bookmarkExport.type='button';bookmarkExport.addEventListener('click',exportBookmarks);
    const bookmarkClear=el('button','kle-small-btn','مسح لحظات هذه القناة');bookmarkClear.type='button';bookmarkClear.addEventListener('click',()=>{const key=channelKey();if(!key)return;if(!confirm('مسح كل اللحظات المحفوظة لهذه القناة؟'))return;const liveBookmarks={...(state.liveBookmarks||{}),[key]:[]};state.liveBookmarks=liveBookmarks;saveState({liveBookmarks});renderBookmarks();});
    bookmarkPop.append(bookmarkNoteInput,bookmarkAdd,bookmarkListNode,el('div','kle-button-row'));
    bookmarkPop.lastElementChild.append(bookmarkExport,bookmarkClear);
    bookmarkPop.append(el('div','kle-section-label','قائمة تسجيلات VOD للمشاهدة لاحقاً'));
    const vodWatchAdd=el('button','kle-small-btn','إضافة التسجيل الحالي إلى القائمة');vodWatchAdd.type='button';vodWatchAdd.addEventListener('click',addCurrentVodToWatchlist);bookmarkPop.append(vodWatchAdd);
    const vodWatchlistNode=el('div','kle-bookmark-list');bookmarkPop.append(vodWatchlistNode);


    const volumePop = popover('kle-volume-pop', 'تحسين الصوت وجودته');
    const volumeSlider = addSlider(volumePop, 'volume', 'مستوى الصوت', 0, 1000, '%', 5, applyVolume);
    const bassSlider = addSlider(volumePop, 'bass', 'تعزيز الجهير', -12, 12, ' dB', 1, applyVolume);
    volumePop.append(el('div','kle-section-label','تحسين جودة الصوت'));
    const audioQualityCheck = addCheckbox(volumePop,'audioQualityEnabled','تفعيل تحسين جودة الصوت (Audio Quality Enhancer)',applyVolume);
    const audioQualityStrengthSlider = addSlider(volumePop,'audioQualityStrength','قوة تحسين الجودة',0,100,'%',5,applyVolume);
    volumePop.append(el('div','kle-note','يعالج الرنين والطنين شديد الانخفاض، ويخفف عكارة الترددات المنخفضة ويبرز وضوح الكلام والتفاصيل العالية مع ضغط ديناميكي خفيف. لا يزيل ضجيج الغرفة أو الهسيس آلياً، ويمكن إيقافه للعودة إلى الصوت الأصلي.'));
    volumePop.append(el('div','kle-section-label','معادل الصوت بخمسة نطاقات'));
    const eqSliders = {
      eq60: addSlider(volumePop,'eq60','منخفض جداً · 60 Hz',-12,12,' dB',1,applyVolume),
      eq250: addSlider(volumePop,'eq250','منخفض · 250 Hz',-12,12,' dB',1,applyVolume),
      eq1000: addSlider(volumePop,'eq1000','متوسط · 1 kHz',-12,12,' dB',1,applyVolume),
      eq4000: addSlider(volumePop,'eq4000','عالٍ · 4 kHz',-12,12,' dB',1,applyVolume),
      eq10000: addSlider(volumePop,'eq10000','عالٍ جداً · 10 kHz',-12,12,' dB',1,applyVolume)
    };
    const eqPresetRow=el('div','kle-button-row');
    [['flat','متوازن'],['voice','وضوح الصوت'],['bass','جهير']].forEach(([key,label])=>{const b=el('button','kle-small-btn',label);b.type='button';b.addEventListener('click',()=>applyEqPreset(key));eqPresetRow.append(b);});
    volumePop.append(eqPresetRow);
    const normalizeAudioCheck = addCheckbox(volumePop,'normalizeAudio','موازنة الصوت تلقائياً (Audio Normalizer)',()=>{applyVolume();updateAudioNormalizer();});
    volumePop.append(el('div','kle-note','يحاول موازنة مستوى الصوت تدريجياً مع تحديد أقصى للتعزيز لتجنب القفزات الحادة.')); 
    const muteButton = el('button', 'kle-small-btn', 'كتم / تشغيل الصوت'); muteButton.type = 'button';
    muteButton.addEventListener('click', () => {
      if (!currentVideo) return;
      currentVideo.muted = !currentVideo.muted;
      setStatus(currentVideo.muted ? 'الصوت مكتوم' : 'الصوت يعمل');
    });
    volumePop.append(muteButton);
    volumePop.append(el('div', 'kle-note', 'معالجة EQ وتحسين الجودة والتضخيم تعتمد على سماح مصدر الفيديو بـ Web Audio وCORS. إذا منع المصدر ذلك، فقد لا تعمل المعالجة المتقدمة، ويبقى التحكم الأساسي بالصوت متاحاً ضمن حدود المشغل.'));

    const imagePop = popover('kle-image-pop', 'تحسين الصورة والألوان');
    imagePop.append(el('div','kle-section-label','أوضاع جاهزة للصورة'));
    const imagePresetRow=el('div','kle-preset-row');
    const imagePresetButtons=[];
    const imagePresetOptions=[
      ['natural','طبيعي'],['vivid','ألوان حيوية'],['gaming','ألعاب'],['cinema','سينمائي'],['night','ليلي'],['warm','دافئ'],
      ['ultra-clear','وضوح فائق'],['hdr','HDR محاكى'],['natural-plus','طبيعي+'],['deep-color','ألوان عميقة'],
      ['bright','مشرق'],['sports','رياضة'],['anime','أنمي'],['soft','ناعم'],['cool','بارد'],['sunset','غروب']
    ];
    imagePresetOptions.forEach(([key,label])=>{
      const b=el('button','kle-small-btn',label);b.type='button';b.addEventListener('click',()=>applyImagePreset(key));imagePresetRow.append(b);imagePresetButtons.push({key,button:b});
    });
    imagePop.append(imagePresetRow);
    imagePop.append(el('div','kle-section-label','أوضاع رفع الوضوح والجودة'));
    const qualityPresetRow=el('div','kle-preset-row');
    const qualityPresetOptions=[
      ['hd-clarity','وضوح HD'],['fullhd-clarity','وضوح Full HD'],['detail-plus','تفاصيل محسّنة'],
      ['balanced-sharp','حدة متوازنة'],['sharp-max','حدة قوية'],['dark-detail','تفاصيل الظلال'],
      ['stream-clarity','وضوح البث'],['color-clarity','وضوح + ألوان']
    ];
    qualityPresetOptions.forEach(([key,label])=>{
      const b=el('button','kle-small-btn',label);b.type='button';b.addEventListener('click',()=>applyImagePreset(key));qualityPresetRow.append(b);imagePresetButtons.push({key,button:b});
    });
    imagePop.append(qualityPresetRow);
    imagePop.append(el('div','kle-section-label','أوضاع مخصصة لمحتوى 4K'));
    const fourKPresetRow=el('div','kle-preset-row');
    const fourKPresetOptions=[
      ['4k-natural','4K طبيعي'],['4k-detail','4K تفاصيل'],['4k-color','4K ألوان'],
      ['4k-gaming','4K ألعاب'],['4k-cinema','4K سينمائي'],['4k-stream','4K للبث']
    ];
    fourKPresetOptions.forEach(([key,label])=>{
      const b=el('button','kle-small-btn',label);b.type='button';b.addEventListener('click',()=>applyImagePreset(key));fourKPresetRow.append(b);imagePresetButtons.push({key,button:b});
    });
    imagePop.append(fourKPresetRow);
    imagePop.append(el('div','kle-note','أوضاع 4K تضبط الحدة والتباين والألوان لتناسب عرض المحتوى عالي الدقة. لا تغيّر دقة المصدر ولا تحوّل بث 720p أو 1080p إلى 4K حقيقي.'));
    imagePop.append(el('div','kle-section-label','التحكم اليدوي الأساسي'));
    const imageSliders = {
      brightness: addSlider(imagePop, 'brightness', 'السطوع', 50, 160),
      contrast: addSlider(imagePop, 'contrast', 'التباين', 50, 160),
      saturation: addSlider(imagePop, 'saturation', 'التشبع', 0, 200),
      hue: addSlider(imagePop, 'hue', 'درجة اللون', 0, 360, '°'),
      sharpness: addSlider(imagePop, 'sharpness', 'حدة الصورة (Sharpen)', 0, 2, '×', .1, applyVideo)
    };
    imagePop.append(el('div','kle-section-label','ضبط الألوان والإضاءة المتقدم'));
    imageSliders.temperature = addSlider(imagePop, 'temperature', 'حرارة اللون', -100, 100, '', 1, applyVideo);
    imageSliders.tint = addSlider(imagePop, 'tint', 'الصبغة أخضر/أرجواني', -100, 100, '', 1, applyVideo);
    imageSliders.shadows = addSlider(imagePop, 'shadows', 'تفتيح الظلال', -100, 100, '', 1, applyVideo);
    imageSliders.highlights = addSlider(imagePop, 'highlights', 'الإضاءات العالية', -100, 100, '', 1, applyVideo);
    imagePop.append(el('div','kle-note','حدة الصورة وضبط الألوان يغيران مظهر الإطار المعروض فقط. HDR هنا محاكاة لونية وليس HDR حقيقياً، ولا ترفع هذه الفلاتر دقة البث أو تنشئ تفاصيل غير موجودة في المصدر. قد يختلف تأثيرها حسب المتصفح ومشغل Kick.'));
    const resetImage = el('button', 'kle-small-btn', 'إعادة ضبط الفلاتر'); resetImage.type = 'button';
    resetImage.addEventListener('click', () => {
      const neutral = { brightness:100, contrast:100, saturation:100, hue:0, sharpness:0, temperature:0, tint:0, shadows:0, highlights:0, imagePreset:'natural' };
      Object.assign(state, neutral);
      for (const [key, item] of Object.entries(imageSliders)) { item.input.value = state[key]; item.output.textContent = sliderDisplay(key,state[key], imageSliderSuffix(key)); }
      updateImagePresetButtons(imagePresetButtons);applyVideo();saveState(neutral);
      setStatus('تمت إعادة ضبط فلاتر الصورة');
    });
    imagePop.append(resetImage);

    const smartPop = popover('kle-smart-pop', 'أدوات الراحة الذكية');
    smartPop.append(el('div','kle-smart-note','حماية الصوت تخفّض قمم الإشارة الرقمية؛ لا تقيس مستوى الصوت الفعلي عند أذنك. خفّض مستوى السماعات بنفسك لحماية السمع.'));
    const audioProtectorCheck = addCheckbox(smartPop,'audioProtector','Audio Protector · محدد قمم الصوت',()=>{applyVolume();updateAudioProtectorStatus();});
    const protectorThresholdSlider = addSlider(smartPop,'protectorThreshold','حد القمم الرقمي',-24,-3,' dBFS',1,()=>{applyVolume();updateAudioProtectorStatus();});
    protectorStatusNode=el('div','kle-statusline','حماية القمم: متوقفة'); smartPop.append(protectorStatusNode);
    const motionComfortCheck = addCheckbox(smartPop,'motionComfort','Motion Comfort · تقليل حركة الواجهة وتهدئة الألوان',()=>{applyMotionComfort();});
    smartPop.append(el('div','kle-smart-note','يقلل حركة واجهة Kick ويطبق ألواناً أقل حدة عند تفعيله. لا يستطيع إزالة الوميض أو الحركة المسجلة داخل صورة البث نفسها.'));
    const resourceSaverCheck = addCheckbox(smartPop,'resourceSaver','Resource Saver · إيقاف الفيديوهات الثانوية',applyResourceSaver);
    smartPop.append(el('div','kle-smart-note','يوقف معاينات الفيديو الثانوية خارج الشاشة، وفي Multi-Stream يوقف تحميل الإطارات غير المركّز عليها. لا يوقف البث الرئيسي أبداً.'));

    smartPop.append(el('div','kle-section-label','ثبات البث دون تغيير جودة المصدر'));
    const bufferingAlertsCheck = addCheckbox(smartPop,'bufferingAlerts','تنبيهات التقطيع ونقص المخزن المؤقت',()=>{ bufferAlertBadSamples=0; });
    const bufferAssistCheck = addCheckbox(smartPop,'bufferAssist','Buffer Assist · تخفيف التقطيع مع إبقاء إعداد Kick كما هو',applyBufferAssistSetting);
    smartPop.append(el('div','kle-smart-note','يوقف مؤقتاً فلاتر KLE الثقيلة ويخفف مشغلات KLE الثانوية عند التقطيع. لا يغيّر دقة Kick ولا يستطيع تجاوز ضعف الإنترنت أو خادم البث.'));
    const stabilityStats = el('div','kle-status-stack'); stabilityStats.style.cssText='display:grid;gap:3px;margin:8px 0;padding:7px 9px;border:1px solid rgba(255,255,255,.08);border-radius:8px;background:rgba(255,255,255,.025)';
    const currentFps = el('div','kle-statusline','معدل الإطارات المفكوك: —');
    const droppedFrames = el('div','kle-statusline','الإطارات المسقطة: —');
    bufferHealthNode = el('div','kle-statusline','المخزن المؤقت: —');
    stabilityStats.append(currentFps,droppedFrames,bufferHealthNode); smartPop.append(stabilityStats);
    const liveEdgeButton=el('button','kle-small-btn','العودة إلى أحدث نقطة مباشرة');liveEdgeButton.type='button';liveEdgeButton.addEventListener('click',goToLiveEdge);smartPop.append(liveEdgeButton);
    const diagnosisButton=el('button','kle-small-btn','فحص حالة التشغيل');diagnosisButton.type='button';diagnosisButton.addEventListener('click',()=>{const d=diagnoseBuffering();setStatus(d.summary);});
    const exportTestButton=el('button','kle-small-btn','تصدير تقرير فحص Kick');exportTestButton.type='button';exportTestButton.addEventListener('click',exportKickTestReport);
    const diagnosticsRow=el('div','kle-button-row');diagnosticsRow.append(diagnosisButton,exportTestButton);smartPop.append(diagnosticsRow);

    smartPop.append(el('div','kle-section-label','الترجمة النصية المباشرة'));
    smartPop.append(el('div','kle-smart-note','Live Captions غير مفعّلة في هذا الإصدار. تحويل صوت البث إلى نص وترجمته يحتاج محرك تعرّف على الكلام ومحرك ترجمة؛ وبحسب شرطك لا نستخدم محركاً محلياً ولا خدمة سحابية. لن نعرض زر ترجمة وهمياً.'));

    const settingsPop = popover('kle-settings-pop', 'ملفات المشاهدة والإعدادات');
    settingsPop.append(el('div','kle-section-label','Smart Dock 2.0'));
    addCheckbox(settingsPop,'dockPinned','تثبيت الشريط العائم أسفل الشاشة',()=>updateHostPlacement());
    addCheckbox(settingsPop,'dockAutoHide','إخفاء الشريط جزئياً عند عدم الاستخدام',()=>scheduleDockIdle());
    settingsPop.append(el('div','kle-smart-note','اسحب مقبض ⋮⋮ لتحريك الشريط عند تثبيته، واسحب مقبض الحجم لتغيير عرضه. يحفظ الموضع والعرض تلقائياً على هذا الجهاز.'));
    settingsPop.append(el('div','kle-section-label','ملفات المشاهدة الذكية · تحفظ لكل قناة'));
    const profileSelect = el('select','kle-select'); profileSelect.setAttribute('aria-label','ملف المشاهدة');
    [['custom','مخصص'],['gaming','ألعاب'],['cinema','سينما'],['podcast','بودكاست'],['night','ليلي']].forEach(([value,label])=>{const opt=document.createElement('option');opt.value=value;opt.textContent=label;profileSelect.append(opt);});
    profileSelect.value=state.profile;
    profileSelect.addEventListener('change',()=>{if(profileSelect.value==='custom'){state.profile='custom';saveState({profile:'custom'});setStatus('تم اختيار الإعداد المخصص');}else applyProfilePreset(profileSelect.value);});
    settingsPop.append(profileSelect);
    settingsPop.append(el('div', 'kle-section-label', 'المشغل والواجهة'));
    const wideCheck = addCheckbox(settingsPop, 'wide', 'توسيع المشغل', applyLayout);
    const theaterCheck = addCheckbox(settingsPop, 'theater', 'تفعيل وضع السينما (طبقة مستقلة)', applyLayout);
    const focusCheck = addCheckbox(settingsPop, 'focusMode', 'وضع التركيز وإخفاء القوائم الجانبية', applyFocusMode);
    const chatCheck = addCheckbox(settingsPop, 'chatHidden', 'إخفاء الدردشة', () => { applyChat(); if (state.wide) applyLayout(); });
    const suggestionsCheck = addCheckbox(settingsPop, 'hideSuggestions', 'إخفاء الاقتراحات والعناصر الجانبية', applyDistractions);
    settingsPop.append(el('div','kle-section-label','فلتر الدردشة'));
    const chatFilterCheck = addCheckbox(settingsPop,'chatFilterEnabled','تفعيل فلتر الرسائل',applyChatFilter);
    const filterLinksCheck = addCheckbox(settingsPop,'filterLinks','إخفاء الرسائل التي تحتوي روابط',applyChatFilter);
    const filterDuplicatesCheck = addCheckbox(settingsPop,'filterDuplicates','إخفاء الرسائل المتكررة',applyChatFilter);
    const mutedWordsInput=document.createElement('textarea'); mutedWordsInput.className='kle-select'; mutedWordsInput.rows=2; mutedWordsInput.value=state.mutedWords; mutedWordsInput.placeholder='كلمات محظورة، افصل بينها بفاصلة';
    mutedWordsInput.addEventListener('change',()=>{state.mutedWords=mutedWordsInput.value;saveState({mutedWords:state.mutedWords});applyChatFilter();});
    settingsPop.append(el('div','kle-switchline','الكلمات المحظورة'),mutedWordsInput);
    settingsPop.append(el('div','kle-section-label','أدوات الدردشة المتقدمة'));
    const chatFrozenCheck=addCheckbox(settingsPop,'chatFrozen','تجميد التمرير التلقائي للدردشة',applyChatFreeze);
    const chatHighlightCheck=addCheckbox(settingsPop,'chatHighlightEnabled','تمييز الرسائل التي تحتوي كلمات مهمة',applyChatHighlights);
    const highlightWordsInput=document.createElement('textarea');highlightWordsInput.className='kle-select';highlightWordsInput.rows=2;highlightWordsInput.value=state.highlightWords||'';highlightWordsInput.placeholder='كلمات مهمة للتمييز، افصل بينها بفاصلة';
    highlightWordsInput.addEventListener('change',()=>{state.highlightWords=highlightWordsInput.value;saveState({highlightWords:state.highlightWords});applyChatHighlights();});
    settingsPop.append(el('div','kle-switchline','كلمات التمييز'),highlightWordsInput);
    const chatWindowButton=el('button','kle-small-btn',chatWindowNode?'إغلاق نافذة الدردشة':'فتح الدردشة في نافذة مستقلة');chatWindowButton.type='button';chatWindowButton.addEventListener('click',()=>{if(chatWindowNode){closeChatWindow();chatWindowButton.textContent='فتح الدردشة في نافذة مستقلة';}else{openChatWindow();chatWindowButton.textContent='إغلاق نافذة الدردشة';}});settingsPop.append(chatWindowButton);
    settingsPop.append(el('div','kle-section-label','ذاكرة الدردشة والرسائل المحفوظة'));
    const chatMemorySearch=document.createElement('input');chatMemorySearch.className='kle-select';chatMemorySearch.type='search';chatMemorySearch.placeholder='ابحث في الرسائل التي ظهرت خلال هذه الجلسة';
    const chatMemorySearchButton=el('button','kle-small-btn','بحث في ذاكرة الجلسة');chatMemorySearchButton.type='button';
    const chatMemoryResults=el('div','kle-bookmark-list');chatMemorySearchButton.addEventListener('click',()=>renderChatMemoryResults(chatMemorySearch.value,chatMemoryResults));
    settingsPop.append(chatMemorySearch,chatMemorySearchButton,chatMemoryResults);
    const saveSelectedChatButton=el('button','kle-small-btn','حفظ الرسالة المحددة من الدردشة');saveSelectedChatButton.type='button';saveSelectedChatButton.addEventListener('click',saveSelectedChatMessage);settingsPop.append(saveSelectedChatButton);
    const savedChatList=el('div','kle-bookmark-list');settingsPop.append(savedChatList);
    const renderSavedButton=el('button','kle-small-btn','عرض الرسائل المحفوظة');renderSavedButton.type='button';renderSavedButton.addEventListener('click',()=>renderSavedChatMessages(savedChatList));settingsPop.append(renderSavedButton);
    settingsPop.append(el('div','kle-smart-note','ذاكرة البحث تحتفظ بالرسائل التي رصدتها الإضافة أثناء جلسة الصفحة فقط. حفظ الرسائل المختارة يستمر داخل مساحة تخزين الإضافة على جهازك.'));
    settingsPop.append(el('div', 'kle-section-label', 'تنبيهات البث'));
    const notifyCheck = addCheckbox(settingsPop,'notifyReturn','تنبيهي عند عودة البث بعد الانقطاع',null);
    settingsPop.append(el('div', 'kle-section-label', 'التشغيل والتفاعل'));
    const autoplayCheck = addCheckbox(settingsPop, 'disableAutoplay', 'تعطيل التشغيل التلقائي قدر الإمكان', applyAutoplay);
    addCheckbox(settingsPop, 'wheelVolume', 'Ctrl + عجلة الماوس للتحكم بالصوت', null);
    addCheckbox(settingsPop, 'wheelSpeed', 'Alt + عجلة الماوس للتحكم بالسرعة', null);
    settingsPop.append(el('div', 'kle-section-label', 'اختصارات لوحة المفاتيح (اضغط الزر ثم المفتاح الجديد)'));
    const hotkeyRows = {};
    const hotkeyLabels = { speedDown: 'تقليل السرعة', speedUp: 'زيادة السرعة', speedReset: 'إعادة السرعة إلى 1×', mute: 'كتم الصوت', fullscreen: 'ملء الشاشة', pip: 'المشغل المصغّر', screenshot: 'لقطة شاشة', theater: 'وضع السينما', focus: 'وضع التركيز' };
    for (const [key, label] of Object.entries(hotkeyLabels)) hotkeyRows[key] = addHotkeyRow(settingsPop, key, label);
    const fontSlider = addSlider(settingsPop, 'chatFont', 'حجم خط الدردشة', 10, 24, 'px', 1, applyChat);
    const themeSelect = el('select', 'kle-select');
    themeSelect.setAttribute('aria-label', 'لون الواجهة');
    [['green','أخضر Kick'],['purple','بنفسجي'],['blue','أزرق'],['red','أحمر']].forEach(([value,label]) => {
      const opt = document.createElement('option'); opt.value = value; opt.textContent = label; themeSelect.append(opt);
    });
    themeSelect.value = state.theme;
    themeSelect.addEventListener('change', () => { state.theme = themeSelect.value; saveState({ theme: state.theme }); applyTheme(); });
    const themeRow = el('label', 'kle-switchline'); themeRow.append(el('span', '', 'لون لوحة التحكم'), themeSelect); settingsPop.append(themeRow);
    const resetAll = el('button', 'kle-small-btn', 'استعادة جميع الإعدادات'); resetAll.type = 'button'; resetAll.addEventListener('click', resetSettings);
    settingsPop.append(resetAll);

    bar.append(dockMoveHandle, settingsBtn, multiBtn, bookmarkBtn, screenshotBtn, imageBtn, speedBtn, theaterBtn, wideBtn, pipBtn, chatBtn, volumeBtn, focusBtn,
      smartBtn, dockResizeHandle, toastNode, speedPop, bookmarkPop, volumePop, imagePop, smartPop, settingsPop);
    shadow.append(bar);

    const allPops = [speedPop, bookmarkPop, volumePop, imagePop, smartPop, settingsPop];
    speedBtn.addEventListener('click', () => openPopover(speedPop, speedBtn, allPops));
    multiBtn.addEventListener('click', () => openMultiStream());
    bookmarkBtn.addEventListener('click', () => { renderBookmarks(); renderVodWatchlist(); openPopover(bookmarkPop, bookmarkBtn, allPops); });
    volumeBtn.addEventListener('click', () => openPopover(volumePop, volumeBtn, allPops));
    imageBtn.addEventListener('click', () => openPopover(imagePop, imageBtn, allPops));
    settingsBtn.addEventListener('click', () => openPopover(settingsPop, settingsBtn, allPops));
    smartBtn.addEventListener('click', () => openPopover(smartPop, smartBtn, allPops));
    theaterBtn.addEventListener('click', () => {
      state.theater = !state.theater;
      if (state.theater) { state.wide = false; wideCheck.checked = false; }
      theaterCheck.checked = state.theater;
      applyLayout(); updateButtons(); saveState({ theater: state.theater, wide: state.wide });
      setStatus(state.theater ? 'تم تفعيل وضع السينما' : 'تم إيقاف وضع السينما');
    });
    wideBtn.addEventListener('click', () => {
      state.wide = !state.wide;
      if (state.wide) { state.theater = false; theaterCheck.checked = false; }
      wideCheck.checked = state.wide;
      applyLayout(); updateButtons(); saveState({ wide: state.wide, theater: state.theater });
      setStatus(state.wide ? 'تم توسيع المشغل والحاوية إلى أقصى عرض متاح' : 'تم استعادة تخطيط Kick الأصلي');
    });
    focusBtn.addEventListener('click', () => {
      state.focusMode = !state.focusMode; focusCheck.checked = state.focusMode;
      applyFocusMode(); updateButtons(); saveState({ focusMode: state.focusMode });
      setStatus(state.focusMode ? 'تم تفعيل وضع التركيز' : 'تم إيقاف وضع التركيز');
    });
    chatBtn.addEventListener('click', () => {
      state.chatHidden = !state.chatHidden; chatCheck.checked = state.chatHidden;
      applyChat(); if (state.wide) applyLayout(); updateButtons(); saveState({ chatHidden: state.chatHidden });
      setStatus(state.chatHidden ? 'تم إخفاء الدردشة' : 'تم إظهار الدردشة');
    });
    pipBtn.addEventListener('click', async () => { const result = await requestPiP(); setStatus(result.message); });
    screenshotBtn.addEventListener('click', async () => { const result = await takeScreenshot(); setStatus(result.message); });
    shadow.addEventListener('keydown', event => {
      if (event.key === 'Escape') allPops.forEach(pop => { pop.classList.remove('kle-open'); pop._trigger?.setAttribute('aria-expanded', 'false'); });
      schedulePositionUpdate();
    });
    document.addEventListener('pointerdown', event => {
      if (!host?.isConnected) return;
      if (event.composedPath().includes(host)) return;
      let closed = false;
      allPops.forEach(pop => { if (pop.classList.contains('kle-open')) { pop.classList.remove('kle-open'); pop._trigger?.setAttribute('aria-expanded', 'false'); closed = true; } });
      if (closed) schedulePositionUpdate();
    }, true);

    bar._buttons = { theaterBtn, wideBtn, chatBtn, focusBtn, pipBtn, screenshotBtn, multiBtn, bookmarkBtn, smartBtn };
    bar._controls = { volumeSlider, bassSlider, audioQualityCheck, audioQualityStrengthSlider, eqSliders, imageSliders, imagePresetButtons, fontSlider, rateButtons, loopStatus, wideCheck, theaterCheck, focusCheck, chatCheck, chatFilterCheck, filterLinksCheck, filterDuplicatesCheck, notifyCheck, suggestionsCheck, autoplayCheck, themeSelect, profileSelect, repeatCheck, hotkeyRows, currentFps, droppedFrames, bufferHealth: bufferHealthNode, bufferingAlertsCheck, bufferAssistCheck, normalizeAudioCheck, chatFrozenCheck, chatHighlightCheck, highlightWordsInput, mutedWordsInput, bookmarkNoteInput, bookmarkListNode, vodWatchlistNode, seekInput, resumeButton, audioProtectorCheck, protectorThresholdSlider, protectorStatusNode, motionComfortCheck, resourceSaverCheck, chatMemorySearch, chatMemoryResults, savedChatList };
    updateButtons(); applyTheme();
  }

  let dockIdleTimer=0;
  function scheduleDockIdle() {
    clearTimeout(dockIdleTimer);dockIdleTimer=0;
    if(!bar||!state.dockAutoHide||!bar.classList.contains('kle-docked')){bar?.classList.remove('kle-idle');return;}
    bar.classList.remove('kle-idle');
    dockIdleTimer=window.setTimeout(()=>{if(bar?.classList.contains('kle-docked')&&!shadow?.querySelector('.kle-popover.kle-open'))bar.classList.add('kle-idle');},6500);
  }

  // The player can live in one column of a wider flex/grid row (for example
  // when chat is hidden). A normal afterend insertion then lands beside the
  // video. We instead portal the toolbar to the document and anchor it to the
  // actual player rectangle, so it always sits centred directly underneath.
  function reserveToolbarSpace() {
    if (!playerRoot?.isConnected || !host?.isConnected || state.theater) return;
    if (!spacingOriginal || spacingOriginal.node !== playerRoot) {
      const computed = getComputedStyle(playerRoot);
      spacingOriginal = {
        node: playerRoot,
        value: playerRoot.style.getPropertyValue('margin-bottom'),
        priority: playerRoot.style.getPropertyPriority('margin-bottom'),
        base: parseFloat(computed.marginBottom) || 0
      };
    }
    const toolbarHeight = Math.ceil(host.getBoundingClientRect().height || 32);
    const desired = Math.ceil(spacingOriginal.base + toolbarHeight + 12);
    if (playerRoot.style.getPropertyValue('margin-bottom') !== `${desired}px`) {
      playerRoot.style.setProperty('margin-bottom', `${desired}px`, 'important');
    }
  }

  function restoreToolbarSpace() {
    if (!spacingOriginal) return;
    const { node, value, priority } = spacingOriginal;
    if (node?.isConnected) {
      if (value) node.style.setProperty('margin-bottom', value, priority);
      else node.style.removeProperty('margin-bottom');
    }
    spacingOriginal = null;
  }

  function updateHostPlacement() {
    if (!host?.isConnected || !playerRoot?.isConnected || !bar) return;
    const rect = playerRoot.getBoundingClientRect();
    const fullyVisible = rect.width > 0 && rect.height > 0 &&
      rect.top >= 0 && rect.left >= 0 && rect.bottom <= window.innerHeight && rect.right <= window.innerWidth;
    const panelOpen = !!shadow?.querySelector('.kle-popover.kle-open');
    const maxToolbarWidth = Math.min(342, window.innerWidth - 16);
    const width = Math.max(Math.min(rect.width, maxToolbarWidth), Math.min(270, rect.width));
    const barHeight = Math.ceil(bar.getBoundingClientRect().height || 32);

    // Normal mode: keep the compact bar centred directly below the player.
    // Wide mode can make the player taller than the viewport. In that case,
    // keep the toolbar docked and reachable so the user can still exit Wide
    // mode or restore the chat. Open popovers also keep the controls docked
    // while the player is scrolled away.
    const spaceBelowPlayer = window.innerHeight - (rect.bottom + 8 + barHeight);
    const docked = !!state.dockPinned || ((panelOpen || state.wide) && (!fullyVisible || spaceBelowPlayer < 180));
    if (!fullyVisible && !docked) {
      bar.classList.remove('kle-docked');
      host.style.setProperty('visibility', 'hidden', 'important');
      host.style.setProperty('pointer-events', 'none', 'important');
      return;
    }

    let left;
    let top;
    if (docked) {
      const viewportPadding = 8;
      const dockWidth = Math.min(Math.max(270, Number(state.dockWidth)||342), Math.max(270, window.innerWidth - viewportPadding * 2));

      // Keep docked controls aligned with the player column, not the whole
      // browser viewport. With Kick chat visible, viewport-centering shifts
      // the toolbar into the middle of the chat/player combined layout.
      const playerCenteredLeft = rect.left + (rect.width - dockWidth) / 2;
      const maxLeft = Math.max(viewportPadding, window.innerWidth - dockWidth - viewportPadding);
      const defaultLeft = Math.min(maxLeft, Math.max(viewportPadding, playerCenteredLeft));
      // Leave Kick's native playback controls and lower-third overlays clear.
      const dockBottomClearance = 68;
      const maxTop = Math.max(viewportPadding, window.innerHeight - barHeight - viewportPadding);
      const defaultTop = Math.max(viewportPadding, window.innerHeight - barHeight - dockBottomClearance);
      left = state.dockPosition ? Math.min(maxLeft, Math.max(viewportPadding, Number(state.dockPosition.x)||defaultLeft)) : defaultLeft;
      top = state.dockPosition ? Math.min(maxTop, Math.max(viewportPadding, Number(state.dockPosition.y)||defaultTop)) : defaultTop;
      host.style.setProperty('--kle-host-width', `${dockWidth}px`);
      bar.classList.add('kle-docked');
    } else {
      left = rect.left + (rect.width - width) / 2;
      top = rect.bottom + 8;
      host.style.setProperty('--kle-host-width', `${width}px`);
      bar.classList.remove('kle-docked');
    }
    host.style.setProperty('left', `${left}px`, 'important');
    host.style.setProperty('top', `${top}px`, 'important');
    host.style.setProperty('visibility', 'visible', 'important');
    host.style.setProperty('pointer-events', 'auto', 'important');
    // Docked controls sit at the viewport edge, not below the player. Do not
    // keep adding margin to the Kick page while they are docked.
    if (docked) restoreToolbarSpace();
    else reserveToolbarSpace();
    if(docked)scheduleDockIdle();else{clearTimeout(dockIdleTimer);bar.classList.remove('kle-idle');}
  }

  function schedulePositionUpdate() {
    if (positionRaf) cancelAnimationFrame(positionRaf);
    positionRaf = requestAnimationFrame(() => {
      positionRaf = 0;
      updateHostPlacement();
    });
  }

  function applyTheme() {
    if (!bar) return;
    const colors = { green: '#53fc18', purple: '#b38cff', blue: '#55b8ff', red: '#ff6b6b' };
    bar.style.setProperty('--kle-accent', colors[state.theme] || colors.green);
  }
  function updateButtons() {
    if (!bar?._buttons) return;
    for (const [key, stateKey] of [['theaterBtn','theater'],['wideBtn','wide'],['chatBtn','chatHidden'],['focusBtn','focusMode']]) {
      const button = bar._buttons[key];
      button.classList.toggle('kle-active', !!state[stateKey]);
      button.setAttribute('aria-pressed', String(!!state[stateKey]));
    }
    bar._buttons.pipBtn.classList.toggle('kle-active', !!document.pictureInPictureElement);
    bar._buttons.smartBtn?.classList.toggle('kle-active', !!(state.audioProtector || state.motionComfort || state.resourceSaver));
    for (const item of bar._controls.rateButtons) item.button.classList.toggle('kle-selected', Math.abs(item.rate - state.speed) < .001);
  }
  function setSpeed(rate) {
    const value = Math.max(.07, Math.min(16, Number(rate) || 1));
    state.speed = value;
    if (currentVideo) {
      try { currentVideo.playbackRate = value; currentVideo.defaultPlaybackRate = value; } catch { /* unsupported */ }
    }
    if (bar?._controls?.rateButtons) bar._controls.rateButtons.forEach(item => item.button.classList.toggle('kle-selected', Math.abs(item.rate - value) < .001));
    saveState({ speed: value });
    setStatus(`سرعة التشغيل ${value}×`);
  }
  function getAudioGraph(video) {
    const existing = audioGraph.get(video);
    if (existing) return existing;
    const srcKey = video.currentSrc || video.src || '';
    const previousFailure = audioGraphFailures.get(video);
    if (previousFailure?.src === srcKey) return null;
    let context = null;
    try {
      if (srcKey && /^https?:/i.test(srcKey)) {
        const parsed = new URL(srcKey, location.href);
        if (parsed.origin !== location.origin && video.crossOrigin !== 'anonymous') {
          throw new Error('Cross-origin media is not CORS-enabled');
        }
      }
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) throw new Error('Web Audio not available');
      context = new AudioContextCtor();
      const source = context.createMediaElementSource(video);
      const bass = context.createBiquadFilter(); bass.type = 'lowshelf'; bass.frequency.value = 90;
      const frequencies = [60, 250, 1000, 4000, 10000];
      const types = ['lowshelf','peaking','peaking','peaking','highshelf'];
      const eqFilters = frequencies.map((frequency, index) => {
        const filter = context.createBiquadFilter();
        filter.type = types[index]; filter.frequency.value = frequency;
        if (filter.Q) filter.Q.value = index === 0 || index === 4 ? .7 : 1;
        return filter;
      });
      const rumbleFilter = context.createBiquadFilter(); rumbleFilter.type = 'allpass'; rumbleFilter.frequency.value = 10; rumbleFilter.Q.value = .707;
      const mudFilter = context.createBiquadFilter(); mudFilter.type = 'peaking'; mudFilter.frequency.value = 260; mudFilter.Q.value = .85; mudFilter.gain.value = 0;
      const clarityFilter = context.createBiquadFilter(); clarityFilter.type = 'peaking'; clarityFilter.frequency.value = 3200; clarityFilter.Q.value = .9; clarityFilter.gain.value = 0;
      const airFilter = context.createBiquadFilter(); airFilter.type = 'highshelf'; airFilter.frequency.value = 9500; airFilter.gain.value = 0;
      const analyser = context.createAnalyser(); analyser.fftSize = 1024; analyser.smoothingTimeConstant = .72;
      const normalizerGain = context.createGain(); normalizerGain.gain.value = 1;
      const gain = context.createGain();
      const qualityCompressor = context.createDynamicsCompressor();
      qualityCompressor.threshold.value = 0; qualityCompressor.knee.value = 0; qualityCompressor.ratio.value = 1;
      qualityCompressor.attack.value = .015; qualityCompressor.release.value = .22;
      const compressor = context.createDynamicsCompressor();
      // Neutral compressor by default. Compression is enabled only when the
      // user turns Audio Protector on; EQ must not silently alter dynamics.
      compressor.threshold.value = 0; compressor.knee.value = 0; compressor.ratio.value = 1;
      compressor.attack.value = .003; compressor.release.value = .25;
      source.connect(bass);
      let previous = bass;
      eqFilters.forEach(filter => { previous.connect(filter); previous = filter; });
      for (const filter of [rumbleFilter, mudFilter, clarityFilter, airFilter]) { previous.connect(filter); previous = filter; }
      previous.connect(analyser); analyser.connect(normalizerGain); normalizerGain.connect(gain); gain.connect(qualityCompressor); qualityCompressor.connect(compressor); compressor.connect(context.destination);
      const graph = { context, source, bass, eqFilters, rumbleFilter, mudFilter, clarityFilter, airFilter, analyser, normalizerGain, normalizerData: new Float32Array(analyser.fftSize), normalizerCurrent: 1, gain, qualityCompressor, compressor };
      audioGraph.set(video, graph);
      audioGraphFailures.delete(video);
      return graph;
    } catch (error) {
      // Close partial contexts on CORS/MediaElementSource errors. Remember the
      // failed source so normalizer polling does not retry every half second.
      try { if (context && context.state !== 'closed') context.close(); } catch { /* best-effort cleanup */ }
      audioGraphFailures.set(video, { src: srcKey, reason: error?.message || 'Web Audio unavailable' });
      return null;
    }
  }
  function disposeAudioGraph(video) {
    if (!video) return;
    const graph = audioGraph.get(video);
    if (graph) {
      for (const node of [graph.source, graph.bass, ...(graph.eqFilters || []), graph.rumbleFilter, graph.mudFilter, graph.clarityFilter, graph.airFilter, graph.analyser, graph.normalizerGain, graph.gain, graph.qualityCompressor, graph.compressor]) {
        try { node?.disconnect(); } catch { /* already disconnected */ }
      }
      try { if (graph.context?.state !== 'closed') graph.context.close(); } catch { /* best-effort resource cleanup */ }
      audioGraph.delete(video);
    }
    audioGraphFailures.delete(video);
  }

  function applyVolume() {
    if (!currentVideo || !currentVideo.isConnected) return;
    const level = Math.max(0, Math.min(1000, Number(state.volume) || 0));
    const hasEq = ['eq60','eq250','eq1000','eq4000','eq10000'].some(key => Number(state[key]) !== 0);
    const needsProcessing = level > 100 || Number(state.bass) !== 0 || hasEq || state.normalizeAudio || state.audioProtector || state.audioQualityEnabled;
    let graph = audioGraph.get(currentVideo);
    if (!needsProcessing) {
      if (graph) {
        graph.gain.gain.value = 1; graph.bass.gain.value = 0; graph.normalizerGain && (graph.normalizerGain.gain.value = 1);
        graph.eqFilters?.forEach(filter => { filter.gain.value = 0; });
        if (graph.rumbleFilter) { graph.rumbleFilter.type = 'allpass'; graph.rumbleFilter.frequency.value = 10; }
        for (const filter of [graph.mudFilter, graph.clarityFilter, graph.airFilter]) if (filter) filter.gain.value = 0;
        if (graph.qualityCompressor) { graph.qualityCompressor.threshold.value = 0; graph.qualityCompressor.knee.value = 0; graph.qualityCompressor.ratio.value = 1; }
        graph.compressor.threshold.value = 0; graph.compressor.knee.value = 0; graph.compressor.ratio.value = 1; graph.compressor.attack.value = .003; graph.compressor.release.value = .25;
      }
      const original = videoOriginals.get(currentVideo);
      currentVideo.volume = state.volumeConfigured
        ? Math.min(1, level / 100)
        : Number(original?.volume ?? currentVideo.volume);
      if (state.volumeConfigured && level > 0) currentVideo.muted = false;
      return;
    }
    if (!graph) graph = getAudioGraph(currentVideo);
    if (graph) {
      if (graph.context.state === 'suspended') graph.context.resume().catch(() => {});
      const original = videoOriginals.get(currentVideo);
      graph.gain.gain.value = state.volumeConfigured ? level / 100 : Math.max(0, Math.min(1, Number(original?.volume ?? currentVideo.volume)));
      graph.bass.gain.value = Number(state.bass) || 0;
      [state.eq60,state.eq250,state.eq1000,state.eq4000,state.eq10000].forEach((value, index) => { graph.eqFilters[index].gain.value = Number(value) || 0; });
      const qualityStrength = state.audioQualityEnabled ? Math.max(0, Math.min(1, (Number(state.audioQualityStrength) || 0) / 100)) : 0;
      graph.rumbleFilter.type = state.audioQualityEnabled && qualityStrength > 0 ? 'highpass' : 'allpass';
      graph.rumbleFilter.frequency.value = state.audioQualityEnabled ? 28 + qualityStrength * 15 : 10;
      graph.mudFilter.gain.value = -2.4 * qualityStrength;
      graph.clarityFilter.gain.value = 2.6 * qualityStrength;
      graph.airFilter.gain.value = 1.1 * qualityStrength;
      if (state.audioQualityEnabled && qualityStrength > 0) {
        graph.qualityCompressor.threshold.value = -26; graph.qualityCompressor.knee.value = 18;
        graph.qualityCompressor.ratio.value = 1 + qualityStrength * .45;
        graph.qualityCompressor.attack.value = .018; graph.qualityCompressor.release.value = .22;
      } else {
        graph.qualityCompressor.threshold.value = 0; graph.qualityCompressor.knee.value = 0; graph.qualityCompressor.ratio.value = 1;
      }
      if (!state.normalizeAudio) { graph.normalizerCurrent = 1; graph.normalizerGain.gain.value = 1; }
      if (state.audioProtector) {
        graph.compressor.threshold.value = Number(state.protectorThreshold) || -9;
        graph.compressor.knee.value = .5; graph.compressor.ratio.value = 20;
        graph.compressor.attack.value = .001; graph.compressor.release.value = .15;
      } else {
        graph.compressor.threshold.value = 0; graph.compressor.knee.value = 0; graph.compressor.ratio.value = 1;
        graph.compressor.attack.value = .003; graph.compressor.release.value = .25;
      }
      currentVideo.volume = 1;
      if (state.volumeConfigured && level > 0) currentVideo.muted = false;
      updateAudioProtectorStatus();
      return;
    }
    if (state.volumeConfigured) {
      currentVideo.volume = Math.min(1, level / 100);
      if (level > 0) currentVideo.muted = false;
    }
    updateAudioProtectorStatus();
    setStatus(state.audioProtector ? 'تعذّر تشغيل Audio Protector لأن مصدر البث يمنع معالجة Web Audio؛ خفّض صوت الجهاز يدوياً.' : 'مصدر البث يمنع معالج الصوت المتقدم؛ تحكم الصوت الأساسي ما زال متاحاً');
  }
  function updateAudioProtectorStatus() {
    if(!protectorStatusNode)return;
    if(!state.audioProtector){protectorStatusNode.textContent='حماية القمم: متوقفة';return;}
    const graph=currentVideo?audioGraph.get(currentVideo):null;
    if(!graph){protectorStatusNode.textContent='حماية القمم: غير متاحة لهذا المصدر (Web Audio/CORS)';return;}
    if(graph.context.state!=='running'){protectorStatusNode.textContent='حماية القمم: بانتظار السماح بتشغيل الصوت';return;}
    const reduction=Number(graph.compressor?.reduction)||0;
    protectorStatusNode.textContent=`حماية القمم مفعّلة · خفض الإشارة الآن: ${Math.abs(reduction).toFixed(1)} dB`;
  }

  function updateAudioNormalizer() {
    if (!state.normalizeAudio || !currentVideo || !currentVideo.isConnected) return;
    const graph = audioGraph.get(currentVideo) || getAudioGraph(currentVideo);
    if (!graph?.analyser || !graph.normalizerGain || graph.context.state === 'closed') return;
    try {
      if (graph.context.state === 'suspended') graph.context.resume().catch(() => {});
      graph.analyser.getFloatTimeDomainData(graph.normalizerData);
      let sum = 0;
      for (const sample of graph.normalizerData) sum += sample * sample;
      const rms = Math.sqrt(sum / graph.normalizerData.length);
      // Aim for a comfortable live voice level, but cap makeup gain and leave
      // the compressor as a safety net. Silence is never boosted aggressively.
      const desired = rms < .006 ? 1 : Math.max(.72, Math.min(2.15, .14 / rms));
      graph.normalizerCurrent += (desired - graph.normalizerCurrent) * .16;
      graph.normalizerGain.gain.setTargetAtTime(graph.normalizerCurrent, graph.context.currentTime, .28);
      updateAudioProtectorStatus();
    } catch { /* source may temporarily block analyser access */ }
  }

  function ensureSharpenFilter() {
    if (sharpenSvgRoot?.isConnected && sharpenMatrixNode?.isConnected) return true;
    try {
      const ns='http://www.w3.org/2000/svg';
      sharpenSvgRoot=document.createElementNS(ns,'svg');
      sharpenSvgRoot.setAttribute('id','kle-video-filter-defs');
      sharpenSvgRoot.setAttribute('width','0');sharpenSvgRoot.setAttribute('height','0');
      sharpenSvgRoot.style.cssText='position:absolute!important;left:-10000px!important;top:-10000px!important;width:0!important;height:0!important;overflow:hidden!important;pointer-events:none!important;';
      const filter=document.createElementNS(ns,'filter');filter.setAttribute('id','kle-video-sharpen');filter.setAttribute('x','-10%');filter.setAttribute('y','-10%');filter.setAttribute('width','120%');filter.setAttribute('height','120%');filter.setAttribute('color-interpolation-filters','sRGB');
      sharpenMatrixNode=document.createElementNS(ns,'feConvolveMatrix');sharpenMatrixNode.setAttribute('order','3');sharpenMatrixNode.setAttribute('divisor','1');sharpenMatrixNode.setAttribute('targetX','1');sharpenMatrixNode.setAttribute('targetY','1');sharpenMatrixNode.setAttribute('edgeMode','duplicate');sharpenMatrixNode.setAttribute('preserveAlpha','true');
      filter.append(sharpenMatrixNode);sharpenSvgRoot.append(filter);(document.body||document.documentElement).append(sharpenSvgRoot);
      return true;
    } catch { sharpenSvgRoot=null;sharpenMatrixNode=null;return false; }
  }
  function updateSharpenKernel() {
    const amount=Math.max(0,Math.min(2,Number(state.sharpness)||0));
    if(amount<=0)return;
    if(!ensureSharpenFilter())return;
    const edge=(-0.08*amount).toFixed(3);const center=(1-(4*Number(edge))).toFixed(3);
    sharpenMatrixNode.setAttribute('kernelMatrix',`0 ${edge} 0 ${edge} ${center} ${edge} 0 ${edge} 0`);
  }
  function updateImagePresetButtons(buttons=bar?._controls?.imagePresetButtons) {
    if(!buttons)return;buttons.forEach(({key,button})=>button.classList.toggle('kle-selected',state.imagePreset===key));
  }
  function applyImagePreset(name) {
    const neutral={temperature:0,tint:0,shadows:0,highlights:0};
    const presets={
      natural:{brightness:100,contrast:100,saturation:100,hue:0,sharpness:0,...neutral},
      vivid:{brightness:103,contrast:112,saturation:128,hue:0,sharpness:.7,...neutral},
      gaming:{brightness:104,contrast:115,saturation:118,hue:0,sharpness:.6,...neutral},
      cinema:{brightness:96,contrast:112,saturation:92,hue:0,sharpness:.35,...neutral},
      night:{brightness:84,contrast:96,saturation:82,hue:0,sharpness:.15,temperature:0,tint:0,shadows:0,highlights:0},
      warm:{brightness:102,contrast:104,saturation:108,hue:5,sharpness:.25,temperature:0,tint:0,shadows:0,highlights:0},
      'ultra-clear':{brightness:102,contrast:118,saturation:108,hue:0,sharpness:1.15,temperature:0,tint:0,shadows:8,highlights:-10},
      hdr:{brightness:103,contrast:116,saturation:112,hue:0,sharpness:.85,temperature:0,tint:0,shadows:24,highlights:-24},
      'natural-plus':{brightness:101,contrast:106,saturation:108,hue:0,sharpness:.35,temperature:2,tint:0,shadows:7,highlights:-5},
      'deep-color':{brightness:98,contrast:114,saturation:124,hue:0,sharpness:.45,temperature:-2,tint:3,shadows:-4,highlights:-10},
      bright:{brightness:112,contrast:106,saturation:105,hue:0,sharpness:.2,temperature:0,tint:0,shadows:18,highlights:5},
      sports:{brightness:103,contrast:112,saturation:118,hue:0,sharpness:.85,temperature:-3,tint:0,shadows:8,highlights:-12},
      anime:{brightness:104,contrast:114,saturation:126,hue:0,sharpness:.35,temperature:0,tint:0,shadows:4,highlights:-4},
      soft:{brightness:103,contrast:94,saturation:96,hue:0,sharpness:0,temperature:5,tint:0,shadows:12,highlights:-18},
      cool:{brightness:101,contrast:108,saturation:104,hue:0,sharpness:.25,temperature:-28,tint:-3,shadows:2,highlights:-4},
      sunset:{brightness:102,contrast:108,saturation:112,hue:0,sharpness:.2,temperature:42,tint:7,shadows:6,highlights:-10},
      // Quality-focused presets adjust edge definition and tonal separation.
      // They improve perceived clarity only; they do not change the stream resolution.
      'hd-clarity':{brightness:101,contrast:109,saturation:105,hue:0,sharpness:.75,temperature:0,tint:0,shadows:8,highlights:-8},
      'fullhd-clarity':{brightness:101,contrast:112,saturation:106,hue:0,sharpness:1.05,temperature:0,tint:0,shadows:10,highlights:-10},
      'detail-plus':{brightness:100,contrast:114,saturation:106,hue:0,sharpness:1.35,temperature:0,tint:0,shadows:6,highlights:-9},
      'balanced-sharp':{brightness:101,contrast:108,saturation:104,hue:0,sharpness:.65,temperature:0,tint:0,shadows:9,highlights:-7},
      'sharp-max':{brightness:100,contrast:116,saturation:107,hue:0,sharpness:1.7,temperature:0,tint:0,shadows:4,highlights:-12},
      'dark-detail':{brightness:106,contrast:111,saturation:104,hue:0,sharpness:.65,temperature:-2,tint:0,shadows:30,highlights:-18},
      'stream-clarity':{brightness:102,contrast:108,saturation:105,hue:0,sharpness:.4,temperature:0,tint:0,shadows:12,highlights:-10},
      'color-clarity':{brightness:101,contrast:111,saturation:116,hue:0,sharpness:.65,temperature:1,tint:0,shadows:9,highlights:-9},
      // These profiles are tuned for high-resolution material: restrained sharpening
      // avoids excessive halos while preserving modest tonal and color enhancement.
      '4k-natural':{brightness:100,contrast:106,saturation:103,hue:0,sharpness:.4,temperature:0,tint:0,shadows:5,highlights:-4},
      '4k-detail':{brightness:100,contrast:110,saturation:104,hue:0,sharpness:.85,temperature:0,tint:0,shadows:4,highlights:-8},
      '4k-color':{brightness:101,contrast:108,saturation:118,hue:0,sharpness:.55,temperature:1,tint:0,shadows:8,highlights:-8},
      '4k-gaming':{brightness:102,contrast:114,saturation:112,hue:0,sharpness:.75,temperature:0,tint:0,shadows:9,highlights:-10},
      '4k-cinema':{brightness:97,contrast:111,saturation:99,hue:0,sharpness:.45,temperature:6,tint:0,shadows:10,highlights:-15},
      '4k-stream':{brightness:102,contrast:109,saturation:105,hue:0,sharpness:.65,temperature:0,tint:0,shadows:12,highlights:-10}
    };
    if (!Object.prototype.hasOwnProperty.call(presets,name)) name='natural';
    const preset=presets[name];Object.assign(state,preset,{imagePreset:name});
    applyVideo();syncControls();saveState({...preset,imagePreset:name});updateImagePresetButtons();
    const labels={natural:'طبيعي',vivid:'ألوان حيوية',gaming:'ألعاب',cinema:'سينمائي',night:'ليلي',warm:'دافئ','ultra-clear':'وضوح فائق',hdr:'HDR محاكى','natural-plus':'طبيعي+','deep-color':'ألوان عميقة',bright:'مشرق',sports:'رياضة',anime:'أنمي',soft:'ناعم',cool:'بارد',sunset:'غروب','hd-clarity':'وضوح HD','fullhd-clarity':'وضوح Full HD','detail-plus':'تفاصيل محسّنة','balanced-sharp':'حدة متوازنة','sharp-max':'حدة قوية','dark-detail':'تفاصيل الظلال','stream-clarity':'وضوح البث','color-clarity':'وضوح + ألوان','4k-natural':'4K طبيعي','4k-detail':'4K تفاصيل','4k-color':'4K ألوان','4k-gaming':'4K ألعاب','4k-cinema':'4K سينمائي','4k-stream':'4K للبث'};
    setStatus(`تم تطبيق إعداد الصورة: ${labels[name]||name}`);
  }

  function ensureColorFilter() {
    if (colorMatrixNode?.isConnected && colorTransferNodes?.r?.isConnected) return true;
    if (!ensureSharpenFilter()) return false;
    try {
      const ns='http://www.w3.org/2000/svg';
      let filter=sharpenSvgRoot.querySelector('#kle-video-color');
      if (!filter) {
        filter=document.createElementNS(ns,'filter');
        filter.setAttribute('id','kle-video-color');filter.setAttribute('x','-10%');filter.setAttribute('y','-10%');filter.setAttribute('width','120%');filter.setAttribute('height','120%');filter.setAttribute('color-interpolation-filters','sRGB');
        colorMatrixNode=document.createElementNS(ns,'feColorMatrix');colorMatrixNode.setAttribute('type','matrix');
        const transfer=document.createElementNS(ns,'feComponentTransfer');
        colorTransferNodes={};
        for (const channel of ['r','g','b']) { const node=document.createElementNS(ns,`feFunc${channel.toUpperCase()}`);node.setAttribute('type','table');transfer.append(node);colorTransferNodes[channel]=node; }
        filter.append(colorMatrixNode,transfer);sharpenSvgRoot.append(filter);
      } else {
        colorMatrixNode=filter.querySelector('feColorMatrix');
        colorTransferNodes={r:filter.querySelector('feFuncR'),g:filter.querySelector('feFuncG'),b:filter.querySelector('feFuncB')};
      }
      return !!(colorMatrixNode && colorTransferNodes.r && colorTransferNodes.g && colorTransferNodes.b);
    } catch { colorMatrixNode=null;colorTransferNodes=null;return false; }
  }
  function updateColorFilter() {
    if (!ensureColorFilter()) return;
    const temperature=Math.max(-100,Math.min(100,Number(state.temperature)||0));
    const tint=Math.max(-100,Math.min(100,Number(state.tint)||0));
    const red=Math.max(.78,Math.min(1.22,1+temperature*.00135+tint*.00038));
    const green=Math.max(.78,Math.min(1.22,1-Math.abs(temperature)*.00022-tint*.00105));
    const blue=Math.max(.78,Math.min(1.22,1-temperature*.00135+tint*.00038));
    colorMatrixNode.setAttribute('values',`${red} 0 0 0 0 0 ${green} 0 0 0 0 0 ${blue} 0 0 0 0 0 1 0`);
    const shadows=Math.max(-100,Math.min(100,Number(state.shadows)||0))/100;
    const highlights=Math.max(-100,Math.min(100,Number(state.highlights)||0))/100;
    const table=[];
    for(let i=0;i<=16;i++){
      const x=i/16;
      const y=Math.max(0,Math.min(1,x+shadows*.20*Math.pow(1-x,2)+highlights*.18*Math.pow(x,2)));
      table.push(y.toFixed(4));
    }
    const values=table.join(' ');
    for(const node of Object.values(colorTransferNodes))node.setAttribute('tableValues',values);
  }

  function applyVideo() {
    if (!currentVideo?.isConnected) return;
    const comfort = !!state.motionComfort;
    const effectiveBrightness = comfort ? Number(state.brightness) * .93 : Number(state.brightness);
    const effectiveContrast = comfort ? Number(state.contrast) * .96 : Number(state.contrast);
    const effectiveSaturation = comfort ? Number(state.saturation) * .78 : Number(state.saturation);
    const effectiveSharpness = bufferAssistActive ? 0 : Number(state.sharpness)||0;
    const hasColorAdjustments = Number(state.temperature)!==0 || Number(state.tint)!==0 || Number(state.shadows)!==0 || Number(state.highlights)!==0;
    const hasCustomFilters = effectiveBrightness !== 100 || effectiveContrast !== 100 || effectiveSaturation !== 100 || state.hue !== 0 || effectiveSharpness > 0 || hasColorAdjustments;
    const original = videoOriginals.get(currentVideo);
    if (bufferAssistActive && original) {
      if (original.filter) currentVideo.style.setProperty('filter', original.filter, original.filterPriority);
      else currentVideo.style.removeProperty('filter');
    } else if (hasCustomFilters) {
      const filters=[];
      if(effectiveSharpness>0){updateSharpenKernel();if(sharpenSvgRoot?.isConnected)filters.push('url(#kle-video-sharpen)');}
      if(hasColorAdjustments){updateColorFilter();if(colorMatrixNode?.isConnected)filters.push('url(#kle-video-color)');}
      filters.push(`brightness(${effectiveBrightness}%)`,`contrast(${effectiveContrast}%)`,`saturate(${effectiveSaturation}%)`,`hue-rotate(${state.hue}deg)`);
      currentVideo.style.setProperty('filter', filters.join(' '), 'important');
    } else if (original) {
      if (original.filter) currentVideo.style.setProperty('filter', original.filter, original.filterPriority);
      else currentVideo.style.removeProperty('filter');
    }
    try {
      currentVideo.playbackRate = state.speed;
      if (state.repeat && !isSeekableVideo(currentVideo)) {
        state.repeat = false;
        saveState({ repeat: false });
        setStatus('تكرار الفيديو غير متاح على البث الحي غير القابل للتقديم');
      }
      currentVideo.loop = !!state.repeat && isSeekableVideo(currentVideo);
    } catch { /* live player may lock playback rate */ }
    applyVolume();
  }

  function restoreChatRoot(root) {
    if (!root) return;
    if (chatOriginals.has(root)) {
      const original = chatOriginals.get(root);
      if (original.display) root.style.setProperty('display', original.display, original.priority);
      else root.style.removeProperty('display');
    }
    root.removeAttribute('data-kle-chat-target');
    root.removeAttribute('data-kle-chat-hidden-applied');
  }
  function chatConfigSignature() {
    return JSON.stringify([
      !!state.chatHidden, Number(state.chatFont) || 14,
      !!state.chatFilterEnabled, !!state.filterLinks, !!state.filterDuplicates,
      String(state.mutedWords || ''), !!state.chatFrozen,
      !!state.chatHighlightEnabled, String(state.highlightWords || '')
    ]);
  }
  function applyChat() {
    // Keep the already-identified chat node while it remains connected. The
    // previous version re-ran the broad selector search on every page scan;
    // after Wide mode changed the layout, it could alternate between nested
    // chat wrappers and repeatedly restore/hide the live chat column.
    const previousRoot = chatRoot;
    const candidate = previousRoot?.isConnected ? previousRoot : findChatRoot();
    const rootChanged = previousRoot !== candidate;
    if (rootChanged && previousRoot) {
      if (chatWindowNode) closeChatWindow();
      restoreChatRoot(previousRoot);
      if (chatMemoryObserver) { chatMemoryObserver.disconnect(); chatMemoryObserver = null; }
      if (chatMemoryRoot) chatMemoryRoot.removeEventListener('contextmenu', handleChatContextMenu, true);
      chatMemoryRoot = null;
      chatAppliedRoot = null;
      chatAppliedSignature = '';
    }
    chatRoot = candidate;
    if (!chatRoot) {
      restoreChatFreeze(); restoreChatHighlights();
      if (chatMessageObserver) { chatMessageObserver.disconnect(); chatMessageObserver = null; }
      chatMessageObserverRoot = null; chatFilterSignature = '';
      if (chatMemoryObserver) { chatMemoryObserver.disconnect(); chatMemoryObserver = null; }
      if (chatMemoryRoot) chatMemoryRoot.removeEventListener('contextmenu', handleChatContextMenu, true);
      chatMemoryRoot = null;
      chatAppliedRoot = null; chatAppliedSignature = '';
      return;
    }

    const signature = chatConfigSignature();
    if (!rootChanged && chatAppliedRoot === chatRoot && chatAppliedSignature === signature) {
      // MutationObservers attached to the stable chat node handle incoming
      // messages; there is no reason to touch its styles on every page scan.
      return;
    }

    if (!chatOriginals.has(chatRoot)) {
      chatOriginals.set(chatRoot, {
        display: chatRoot.style.getPropertyValue('display'),
        priority: chatRoot.style.getPropertyPriority('display')
      });
    }
    if (state.chatHidden) {
      if (!chatRoot.hasAttribute('data-kle-chat-hidden-applied')) {
        chatRoot.setAttribute('data-kle-chat-hidden-applied', 'true');
        chatRoot.style.setProperty('display', 'none', 'important');
      }
    } else if (chatRoot.hasAttribute('data-kle-chat-hidden-applied')) {
      restoreChatRoot(chatRoot);
    }

    if (!chatRoot.hasAttribute('data-kle-chat-target')) chatRoot.setAttribute('data-kle-chat-target', 'true');
    if (!chatStyleNode) {
      chatStyleNode = document.createElement('style');
      chatStyleNode.id = 'kle-chat-font-style';
      document.documentElement.append(chatStyleNode);
    }
    const chatCss = `[data-kle-chat-target="true"] * { font-size:${state.chatFont}px!important; }`;
    if (chatStyleNode.textContent !== chatCss) chatStyleNode.textContent = chatCss;

    applyChatFilter();
    applyChatFreeze();
    applyChatHighlights();
    startChatMemoryObserver();
    chatAppliedRoot = chatRoot;
    chatAppliedSignature = signature;
  }
  function restoreChat() {
    closeChatWindow();
    restoreChatFreeze();
    restoreChatHighlights();
    if(chatMessageObserver){chatMessageObserver.disconnect();chatMessageObserver=null;}
    chatMessageObserverRoot=null; chatFilterSignature='';
    if(chatMemoryObserver){chatMemoryObserver.disconnect();chatMemoryObserver=null;}
    if(chatMemoryRoot)chatMemoryRoot.removeEventListener('contextmenu',handleChatContextMenu,true);
    chatMemoryRoot=null; chatAppliedRoot=null; chatAppliedSignature='';
    clearTimeout(chatFilterTimer);
    document.querySelectorAll('[data-kle-chat-filtered="true"]').forEach(node=>restoreFilteredChatMessage(node));
    restoreChatRoot(chatRoot);
    chatRoot = null;
    chatStyleNode?.remove(); chatStyleNode = null;
  }
  function setElementHidden(node, hidden) {
    if (!node || node === document.body || node === document.documentElement || host?.contains(node)) return;
    if (!hidden) {
      const original = hiddenOriginals.get(node);
      if (original) {
        if (original.display) node.style.setProperty('display', original.display, original.priority);
        else node.style.removeProperty('display');
      }
      node.removeAttribute('data-kle-hidden');
      return;
    }
    if (!hiddenOriginals.has(node)) hiddenOriginals.set(node, { display: node.style.getPropertyValue('display'), priority: node.style.getPropertyPriority('display') });
    node.setAttribute('data-kle-hidden', 'true'); node.style.setProperty('display', 'none', 'important');
  }
  function applyDistractions() {
    // Never hide stream listings or run this feature outside an actual
    // single-channel live page. Kick stream-list containers are page content,
    // not recommendations inside the player.
    if (!state.hideSuggestions || !isLiveChannelRoute() || !currentVideo || !playerRoot) {
      document.querySelectorAll('[data-kle-hidden="true"]').forEach(node => setElementHidden(node, false));
      return;
    }
    const selectors = [
      '[data-testid*="recommended" i]', '[data-testid*="suggested" i]',
      '[class*="recommended-stream" i]', '[class*="suggested-stream" i]',
      '[class*="recommendation-list" i]', '[class*="related-stream" i]'
    ];
    const candidates = new Set();
    selectors.forEach(selector => { try { document.querySelectorAll(selector).forEach(node => candidates.add(node)); } catch {} });
    candidates.forEach(node => {
      const rect = visibleRect(node);
      const isPlayerArea = node === playerRoot || node.contains(playerRoot) || node.contains(currentVideo) || playerRoot.contains(node);
      const isAppChrome = !!node.closest('header, nav, aside, [role="navigation"], [data-testid*="sidebar" i]');
      if (rect && rect.width > 120 && rect.height > 70 && !isPlayerArea && !isAppChrome && !node.contains(host)) setElementHidden(node, true);
    });
  }
  function applyAutoplay() {
    if (!currentVideo) return;
    if (!autoplayOriginals.has(currentVideo)) {
      autoplayOriginals.set(currentVideo, { autoplay: currentVideo.autoplay, attribute: currentVideo.getAttribute('autoplay') });
    }
    if (state.disableAutoplay) {
      currentVideo.autoplay = false; currentVideo.removeAttribute('autoplay');
    } else restoreAutoplay(currentVideo);
  }
  const THEATER_STYLE_KEYS = ['position','top','left','right','bottom','transform','width','height','min-height','max-width','max-height','aspect-ratio','margin','margin-left','margin-right','z-index','overflow','border-radius','box-shadow','box-sizing','grid-column','grid-row','flex','flex-basis','flex-grow','flex-shrink','align-self','justify-self'];
  const WIDE_CONTAINER_STYLE_KEYS = ['display','width','height','max-width','min-width','min-height','max-height','overflow','box-sizing','grid-template-columns','grid-template-rows','grid-template-areas','grid-auto-columns','grid-auto-flow','grid-column','grid-row','flex','flex-basis','flex-grow','flex-shrink','flex-wrap','flex-direction','align-items','justify-items','justify-content','gap','column-gap','row-gap','margin-left','margin-right','padding-left','padding-right','visibility'];
  function captureLayoutStyles(node, keys = THEATER_STYLE_KEYS) {
    return Object.fromEntries(keys.map(key => [key, { value: node.style.getPropertyValue(key), priority: node.style.getPropertyPriority(key) }]));
  }
  function restoreLayoutStyles(node, snapshot) {
    if (!node?.isConnected || !snapshot) return;
    for (const [key, record] of Object.entries(snapshot)) {
      if (record.value) node.style.setProperty(key, record.value, record.priority);
      else node.style.removeProperty(key);
    }
  }
  function rememberWideNode(node) {
    if (!node || !wideOriginal) return;
    if (!wideOriginal.ancestorStyles) wideOriginal.ancestorStyles = [];
    if (wideOriginal.ancestorStyles.some(record => record.node === node)) return;
    wideOriginal.ancestorStyles.push({ node, styles: captureLayoutStyles(node, WIDE_CONTAINER_STYLE_KEYS) });
  }
  function restoreWideAncestors() {
    const records = wideOriginal?.ancestorStyles || [];
    // Restore outer containers first so the original grid/flex flow is back
    // before the player is measured again.
    for (const record of [...records].reverse()) restoreLayoutStyles(record.node, record.styles);
    if (wideOriginal) wideOriginal.ancestorStyles = [];
  }
  function directChildContaining(ancestor, descendant) {
    if (!ancestor || !descendant || ancestor === descendant) return null;
    let branch = descendant;
    while (branch?.parentElement && branch.parentElement !== ancestor) branch = branch.parentElement;
    return branch?.parentElement === ancestor ? branch : null;
  }

  function findWideLayoutRow() {
    const chat = chatRoot?.isConnected ? chatRoot : findChatRoot();
    if (!playerRoot?.isConnected || !chat?.isConnected || playerRoot.contains(chat) || chat.contains(playerRoot)) return null;
    let ancestor = playerRoot.parentElement;
    for (let depth = 0; ancestor && ancestor !== document.body && ancestor !== document.documentElement && depth < 12; depth++, ancestor = ancestor.parentElement) {
      if (!ancestor.contains(chat)) continue;
      const playerBranch = directChildContaining(ancestor, playerRoot);
      const chatBranch = directChildContaining(ancestor, chat);
      if (!playerBranch || !chatBranch || playerBranch === chatBranch) continue;
      const pr = visibleRect(playerBranch);
      const cr = visibleRect(chatBranch);
      const ar = visibleRect(ancestor);
      if (!pr || !cr || !ar || ar.width < Math.min(window.innerWidth * .55, 640)) continue;
      const overlapY = Math.max(0, Math.min(pr.bottom, cr.bottom) - Math.max(pr.top, cr.top));
      const overlapRatio = overlapY / Math.max(1, Math.min(pr.height, cr.height));
      const playerOnLeft = (pr.left + pr.right) <= (cr.left + cr.right);
      const horizontalGap = playerOnLeft ? cr.left - pr.right : pr.left - cr.right;
      const horizontallyAligned = horizontalGap <= Math.max(100, ar.width * .12);
      const enoughHeight = overlapRatio >= .18 || Math.abs(pr.top - cr.top) <= 100;
      if (!horizontallyAligned || !enoughHeight) continue;
      return { ancestor, playerBranch, chatBranch, playerOnLeft };
    }
    return null;
  }

  function findLeftRail() {
    if (!playerRoot?.isConnected) return null;
    const pr = playerRoot.getBoundingClientRect();
    const selectors = 'aside,nav,[role="navigation"],[data-testid*="sidebar" i],[class*="sidebar" i],[class*="side-nav" i]';
    const candidates = [...document.querySelectorAll(selectors)].filter(node => {
      if (!node?.isConnected || node === playerRoot || node.contains(playerRoot) || playerRoot.contains(node) || node.contains(host) || host?.contains(node)) return false;
      if (chatRoot && (node === chatRoot || node.contains(chatRoot) || chatRoot.contains(node))) return false;
      const rect = visibleRect(node);
      if (!rect) return false;
      return rect.width >= 90 && rect.width <= 360 && rect.height >= window.innerHeight * .52 && rect.left < pr.left - 12 && rect.right <= pr.left + 24;
    });
    // Prefer the outer rail wrapper so its width/track is released as a whole.
    return candidates.sort((a, b) => {
      const ar = a.getBoundingClientRect(), br = b.getBoundingClientRect();
      return (br.width * br.height) - (ar.width * ar.height);
    })[0] || null;
  }

  function collapseLeftRailForWide(layoutRow) {
    const rail = findLeftRail();
    if (!rail) return;
    rememberWideNode(rail);
    rail.style.setProperty('display', 'none', 'important');
    const parent = rail.parentElement;
    if (!parent) return;
    const contentBranch = layoutRow ? directChildContaining(parent, layoutRow.ancestor) : null;
    if (!contentBranch || contentBranch === rail) return;
    let display = '';
    try { display = getComputedStyle(parent).display; } catch {}
    if (display === 'grid' || display === 'inline-grid') {
      rememberWideNode(parent);
      rememberWideNode(contentBranch);
      parent.style.setProperty('grid-template-columns', 'minmax(0, 1fr)', 'important');
      contentBranch.style.setProperty('grid-column', '1 / -1', 'important');
      contentBranch.style.setProperty('min-width', '0', 'important');
      contentBranch.style.setProperty('width', '100%', 'important');
      contentBranch.style.setProperty('max-width', 'none', 'important');
    } else if (display === 'flex' || display === 'inline-flex') {
      rememberWideNode(parent);
      rememberWideNode(contentBranch);
      contentBranch.style.setProperty('flex', '1 1 100%', 'important');
      contentBranch.style.setProperty('min-width', '0', 'important');
      contentBranch.style.setProperty('width', '100%', 'important');
      contentBranch.style.setProperty('max-width', 'none', 'important');
    }
  }

  function applyWideExpansion() {
    if (!playerRoot?.isConnected || !wideOriginal || wideOriginal.node !== playerRoot) return;
    const rememberedRow = wideOriginal.layoutRow;
    const rowIsUsable = rememberedRow && rememberedRow.ancestor?.isConnected && rememberedRow.playerBranch?.isConnected && rememberedRow.chatBranch?.isConnected && rememberedRow.playerBranch.contains(playerRoot) && (!chatRoot || rememberedRow.chatBranch.contains(chatRoot));
    const detectedRow = rowIsUsable ? rememberedRow : findWideLayoutRow();
    // Kick can briefly resize/reflow the inner chat root while messages arrive.
    // Its momentary zero-sized rect must not hide the whole chat grid column;
    // only the extension's explicit Chat toggle may hide that column.
    const chatVisible = !!chatRoot?.isConnected && !state.chatHidden;
    const row = detectedRow ? { ...detectedRow, chatVisible } : null;
    if (row && !wideOriginal.layoutRow) wideOriginal.layoutRow = row;
    if (wideOriginal.layoutRow && !rowIsUsable && row) wideOriginal.layoutRow = row;

    // Wide mode is a page layout, not just a larger video element. Keep the
    // player column and chat column as explicit siblings so channel details
    // remain with the player and chat never gets squeezed into a narrow rail.
    if (row) {
      const { ancestor, playerBranch, chatBranch, playerOnLeft, chatVisible } = row;
      rememberWideNode(ancestor);
      rememberWideNode(playerBranch);
      rememberWideNode(chatBranch);
      const chatWidth = Math.round(Math.max(260, Math.min(340, window.innerWidth * .205)));
      ancestor.style.setProperty('display', 'grid', 'important');
      ancestor.style.setProperty('width', '100%', 'important');
      ancestor.style.setProperty('max-width', 'none', 'important');
      ancestor.style.setProperty('min-width', '0', 'important');
      ancestor.style.setProperty('overflow', 'visible', 'important');
      ancestor.style.setProperty('box-sizing', 'border-box', 'important');
      ancestor.style.setProperty('align-items', 'start', 'important');
      ancestor.style.setProperty('column-gap', '12px', 'important');
      ancestor.style.setProperty('row-gap', '12px', 'important');
      ancestor.style.setProperty('grid-template-rows', 'auto', 'important');
      if (chatVisible && !state.chatHidden) {
        // Restore the original display value before showing the chat column;
        // the branch may have been hidden by a previous Wide-mode toggle.
        const chatBranchSnapshot = wideOriginal.ancestorStyles?.find(record => record.node === chatBranch)?.styles?.display;
        if (chatBranchSnapshot?.value) chatBranch.style.setProperty('display', chatBranchSnapshot.value, chatBranchSnapshot.priority);
        else chatBranch.style.removeProperty('display');
        ancestor.style.setProperty('grid-template-columns', playerOnLeft
          ? `minmax(0, 1fr) ${chatWidth}px`
          : `${chatWidth}px minmax(0, 1fr)`, 'important');
        playerBranch.style.setProperty('grid-column', playerOnLeft ? '1' : '2', 'important');
        chatBranch.style.setProperty('grid-column', playerOnLeft ? '2' : '1', 'important');
        chatBranch.style.setProperty('width', `${chatWidth}px`, 'important');
        chatBranch.style.setProperty('min-width', `${Math.min(260, chatWidth)}px`, 'important');
        chatBranch.style.setProperty('max-width', `${chatWidth}px`, 'important');
        chatBranch.style.setProperty('justify-self', 'stretch', 'important');
        chatBranch.style.setProperty('grid-row', '1', 'important');
      } else {
        // Remove the entire chat grid item from layout rather than leaving an
        // empty implicit column/row. Its original display style is restored
        // above when chat is shown again.
        chatBranch.style.setProperty('display', 'none', 'important');
        ancestor.style.setProperty('grid-template-columns', 'minmax(0, 1fr)', 'important');
        playerBranch.style.setProperty('grid-column', '1 / -1', 'important');
      }
      playerBranch.style.setProperty('grid-row', '1', 'important');
      playerBranch.style.setProperty('width', '100%', 'important');
      playerBranch.style.setProperty('max-width', 'none', 'important');
      playerBranch.style.setProperty('min-width', '0', 'important');
      playerBranch.style.setProperty('overflow', 'visible', 'important');
      playerBranch.style.setProperty('box-sizing', 'border-box', 'important');

      // Some Kick layouts render the channel title/info as a sibling beneath
      // the player column. Keep those blocks in the player column, not beside
      // or above the chat panel.
      for (const sibling of [...ancestor.children]) {
        if (sibling === playerBranch || sibling === chatBranch || sibling === host) continue;
        const rect = visibleRect(sibling);
        if (!rect) continue;
        rememberWideNode(sibling);
        const playerRect = playerBranch.getBoundingClientRect();
        if (rect.top >= playerRect.bottom - 48 && rect.left < playerRect.left + playerRect.width * .7) {
          sibling.style.setProperty('grid-column', playerOnLeft ? '1' : '2', 'important');
        } else {
          sibling.style.setProperty('grid-column', '1 / -1', 'important');
        }
      }

      // Widen only the wrappers between the video and its player column.
      let wrapper = playerRoot.parentElement;
      for (let depth = 0; wrapper && wrapper !== playerBranch && wrapper !== ancestor && depth < 10; depth++, wrapper = wrapper.parentElement) {
        rememberWideNode(wrapper);
        wrapper.style.setProperty('width', '100%', 'important');
        wrapper.style.setProperty('max-width', 'none', 'important');
        wrapper.style.setProperty('min-width', '0', 'important');
        wrapper.style.setProperty('overflow', 'visible', 'important');
        wrapper.style.setProperty('box-sizing', 'border-box', 'important');
      }
    } else {
      // If a chat column cannot be identified safely, use a conservative
      // fallback: widen the player wrappers only. Never rewrite an uncertain
      // page-wide grid or move Kick's unrelated panels.
      let wrapper = playerRoot.parentElement;
      for (let depth = 0; wrapper && wrapper !== document.body && wrapper !== document.documentElement && depth < 8; depth++, wrapper = wrapper.parentElement) {
        // Stop before the shared page row. If we cannot identify the chat/player
        // columns confidently, never stretch or hide the ancestor that owns chat.
        if (chatRoot?.isConnected && wrapper.contains(chatRoot)) break;
        rememberWideNode(wrapper);
        wrapper.style.setProperty('width', '100%', 'important');
        wrapper.style.setProperty('max-width', 'none', 'important');
        wrapper.style.setProperty('min-width', '0', 'important');
        wrapper.style.setProperty('overflow', 'visible', 'important');
        wrapper.style.setProperty('box-sizing', 'border-box', 'important');
        if (wrapper.tagName === 'MAIN' || wrapper.getAttribute('role') === 'main') break;
      }
      playerRoot.style.setProperty('width', '100%', 'important');
      playerRoot.style.setProperty('max-width', '100%', 'important');
      playerRoot.style.setProperty('min-width', '0', 'important');
      playerRoot.style.setProperty('height', 'auto', 'important');
      playerRoot.style.setProperty('margin-left', 'auto', 'important');
      playerRoot.style.setProperty('margin-right', 'auto', 'important');
    }

    // Collapse the global left rail only in Wide mode. This gives the video
    // more usable width while preserving the channel/chat column on the right.
    if (row) collapseLeftRailForWide(row);

    playerRoot.style.setProperty('width', '100%', 'important');
    playerRoot.style.setProperty('max-width', 'none', 'important');
    playerRoot.style.setProperty('min-width', '0', 'important');
    playerRoot.style.setProperty('height', 'auto', 'important');
    playerRoot.style.setProperty('margin-left', '0', 'important');
    playerRoot.style.setProperty('margin-right', '0', 'important');
    playerRoot.style.setProperty('box-sizing', 'border-box', 'important');
    playerRoot.style.setProperty('justify-self', 'stretch', 'important');
  }
  function refreshWideLayoutForChatChange() {
    if (!state.wide || !wideOriginal || wideOriginal.node !== playerRoot || !playerRoot?.isConnected) return;
    const previousRow = wideOriginal.layoutRow;
    const previousChatSnapshot = previousRow && wideOriginal.ancestorStyles?.find(record => record.node === previousRow.chatBranch)?.styles;
    const previousPlayerSnapshot = previousRow && wideOriginal.ancestorStyles?.find(record => record.node === previousRow.playerBranch)?.styles;
    restoreWideAncestors();
    wideOriginal.layoutRow = null;
    restoreLayoutStyles(playerRoot, wideOriginal.styles);
    const nextRow = findWideLayoutRow();
    // Kick can replace its chat column while a wide player is open. Transfer
    // the pre-KLE inline styles to the replacement branch before capturing its
    // new snapshot; otherwise cloned React nodes can retain KLE's old width.
    if (nextRow && previousRow?.ancestor === nextRow.ancestor) {
      if (previousChatSnapshot) restoreLayoutStyles(nextRow.chatBranch, previousChatSnapshot);
      if (previousPlayerSnapshot) restoreLayoutStyles(nextRow.playerBranch, previousPlayerSnapshot);
    }
    applyWideExpansion();
  }

  function ensureTheaterBackdrop() {
    if (theaterBackdrop?.isConnected) return;
    theaterBackdrop = document.createElement('div');
    theaterBackdrop.id = 'kle-theater-backdrop';
    theaterBackdrop.style.cssText = 'position:fixed!important;inset:0!important;background:rgba(0,0,0,.94)!important;backdrop-filter:blur(2px)!important;z-index:2147481998!important;cursor:zoom-out!important;';
    theaterBackdrop.addEventListener('click', () => {
      state.theater = false; applyLayout(); updateButtons(); syncControls(); saveState({ theater:false });
      setStatus('تم إغلاق وضع السينما');
    });
    (document.body || document.documentElement).append(theaterBackdrop);
  }
  function removeTheaterBackdrop() {
    theaterBackdrop?.remove(); theaterBackdrop = null;
  }
  function lockTheaterPageScroll() {
    if (theaterScrollLock || !document.documentElement || !document.body) return;
    const capture = node => ({
      node,
      overflow: node.style.getPropertyValue('overflow'),
      priority: node.style.getPropertyPriority('overflow')
    });
    theaterScrollLock = [capture(document.documentElement), capture(document.body)];
    document.documentElement.style.setProperty('overflow', 'hidden', 'important');
    document.body.style.setProperty('overflow', 'hidden', 'important');
  }
  function unlockTheaterPageScroll() {
    if (!theaterScrollLock) return;
    for (const record of theaterScrollLock) {
      if (!record.node?.isConnected) continue;
      if (record.overflow) record.node.style.setProperty('overflow', record.overflow, record.priority);
      else record.node.style.removeProperty('overflow');
    }
    theaterScrollLock = null;
  }
  function captureAndApplyPlayerInheritance(node) {
    if (!node || wideOriginal?.inheritedStyles) return;
    const computed = getComputedStyle(node);
    const properties = new Set(['color','font-family','font-size','font-weight','line-height','direction','text-align','color-scheme','writing-mode']);
    for (let index = 0; index < computed.length; index++) {
      const name = computed.item(index);
      if (name.startsWith('--')) properties.add(name);
    }
    const records = {};
    for (const name of properties) {
      const value = computed.getPropertyValue(name);
      if (!value) continue;
      records[name] = { value: node.style.getPropertyValue(name), priority: node.style.getPropertyPriority(name) };
      node.style.setProperty(name, value, 'important');
    }
    wideOriginal.inheritedStyles = records;
  }
  function restorePlayerInheritance(node, records) {
    if (!node || !records) return;
    for (const [name, record] of Object.entries(records)) {
      if (record.value) node.style.setProperty(name, record.value, record.priority);
      else node.style.removeProperty(name);
    }
  }
  function portalPlayerToTopLayer() {
    if (!playerRoot?.isConnected || !wideOriginal || wideOriginal.node !== playerRoot) return;
    captureAndApplyPlayerInheritance(playerRoot);
    if (playerRoot.parentNode !== document.body) {
      if (!wideOriginal.placeholder) {
        wideOriginal.placeholder = document.createComment('KICK LIVE ENHANCER player position');
        playerRoot.parentNode?.insertBefore(wideOriginal.placeholder, playerRoot);
      }
      document.body.appendChild(playerRoot);
    }
    lockTheaterPageScroll();
  }
  function restorePlayerFromTopLayer() {
    if (!wideOriginal || wideOriginal.node !== playerRoot) {
      unlockTheaterPageScroll();
      return;
    }
    const { placeholder, parent, nextSibling, node } = wideOriginal;
    if (node?.isConnected && placeholder?.parentNode) {
      placeholder.parentNode.replaceChild(node, placeholder);
    } else if (node?.isConnected && parent?.isConnected && node.parentNode !== parent) {
      const anchor = nextSibling?.parentNode === parent ? nextSibling : null;
      parent.insertBefore(node, anchor);
      placeholder?.remove();
    } else if (node?.isConnected && !parent?.isConnected) {
      // The original Kick route was removed while cinema was open; do not
      // leave a detached player floating over the next route.
      node.remove();
      placeholder?.remove();
    } else {
      placeholder?.remove();
    }
    restorePlayerInheritance(node, wideOriginal.inheritedStyles);
    wideOriginal.inheritedStyles = null;
    wideOriginal.placeholder = null;
    unlockTheaterPageScroll();
  }
  function applyLayout() {
    if (!playerRoot?.isConnected) return;
    if ((state.wide || state.theater) && (!wideOriginal || wideOriginal.node !== playerRoot)) {
      wideOriginal = {
        node: playerRoot,
        styles: captureLayoutStyles(playerRoot),
        parent: playerRoot.parentNode,
        nextSibling: playerRoot.nextSibling,
        placeholder: null
      };
    }
    if (state.theater) {
      if (state.wide) { state.wide = false; saveState({ wide: false }); }
      restoreWideAncestors();
      ensureTheaterBackdrop();
      // Moving the player out of Kick's transformed/overflow-clipped layout
      // makes fixed cinema positioning reliable. A comment placeholder keeps
      // the original page flow intact and lets us restore the exact position.
      portalPlayerToTopLayer();
      playerRoot.style.setProperty('position', 'fixed', 'important');
      playerRoot.style.setProperty('top', '50%', 'important');
      playerRoot.style.setProperty('left', '50%', 'important');
      playerRoot.style.setProperty('right', 'auto', 'important');
      playerRoot.style.setProperty('bottom', 'auto', 'important');
      playerRoot.style.setProperty('transform', 'translate(-50%, -50%)', 'important');
      playerRoot.style.setProperty('width', 'min(96vw, calc((100vh - 112px) * 1.7778), 1900px)', 'important');
      playerRoot.style.setProperty('height', 'auto', 'important');
      playerRoot.style.setProperty('aspect-ratio', '16 / 9', 'important');
      playerRoot.style.setProperty('max-width', '96vw', 'important');
      playerRoot.style.setProperty('max-height', 'calc(100vh - 112px)', 'important');
      playerRoot.style.setProperty('min-height', '0', 'important');
      playerRoot.style.setProperty('margin', '0', 'important');
      playerRoot.style.setProperty('z-index', '2147481999', 'important');
      playerRoot.style.setProperty('overflow', 'visible', 'important');
      playerRoot.style.setProperty('border-radius', '10px', 'important');
      playerRoot.style.setProperty('box-shadow', '0 18px 80px rgba(0,0,0,.72)', 'important');
    } else if (state.wide) {
      if (state.theater) { state.theater = false; saveState({ theater: false }); }
      removeTheaterBackdrop();
      // If Cinema was enabled first, return the player to its original Kick
      // column before expanding the full player layout.
      restorePlayerFromTopLayer();
      restoreLayoutStyles(playerRoot, wideOriginal?.styles);
      applyWideExpansion();
    } else restoreLayout();
    document.documentElement.classList.toggle('kle-theater-mode', !!state.theater);
    document.documentElement.classList.toggle('kle-wide-mode', !!state.wide);
    if (bar?._controls) {
      bar._controls.wideCheck.checked = !!state.wide;
      bar._controls.theaterCheck.checked = !!state.theater;
    }
    schedulePositionUpdate();
  }
  function restoreLayout() {
    const snapshot = wideOriginal;
    if (snapshot?.placeholder) {
      if (snapshot.node?.isConnected && snapshot.placeholder.parentNode) {
        snapshot.placeholder.parentNode.replaceChild(snapshot.node, snapshot.placeholder);
      } else if (snapshot.node?.isConnected && snapshot.parent?.isConnected) {
        const anchor = snapshot.nextSibling?.parentNode === snapshot.parent ? snapshot.nextSibling : null;
        snapshot.parent.insertBefore(snapshot.node, anchor);
        snapshot.placeholder.remove();
      } else {
        snapshot.placeholder.remove();
        if (snapshot.node?.isConnected && !snapshot.parent?.isConnected) snapshot.node.remove();
      }
    }
    if (snapshot?.node?.isConnected) {
      restorePlayerInheritance(snapshot.node, snapshot.inheritedStyles);
      restoreLayoutStyles(snapshot.node, snapshot.styles);
    }
    restoreWideAncestors();
    wideOriginal = null;
    removeTheaterBackdrop();
    unlockTheaterPageScroll();
    document.documentElement.classList.remove('kle-theater-mode', 'kle-wide-mode');
  }
  function restoreFocusMode() {
    document.querySelectorAll('[data-kle-focus-hidden="true"]').forEach(node => {
      const original = focusHiddenOriginals.get(node);
      if (original) {
        if (original.display) node.style.setProperty('display', original.display, original.priority);
        else node.style.removeProperty('display');
      }
      node.removeAttribute('data-kle-focus-hidden');
    });
    focusStyleNode?.remove(); focusStyleNode = null;
  }
  function applyFocusMode() {
    restoreFocusMode();
    if (!state.focusMode || !currentVideo || !playerRoot) return;
    const selectors = ['header','nav','[role="navigation"]','[data-testid*="sidebar" i]','[class*="sidebar" i]','[data-testid*="recommend" i]','[class*="recommendation" i]'];
    const candidates = new Set();
    selectors.forEach(selector => { try { document.querySelectorAll(selector).forEach(node => candidates.add(node)); } catch {} });
    for (const node of candidates) {
      if (!node?.isConnected || node === playerRoot || node.contains(playerRoot) || playerRoot.contains(node) || node.contains(host) || host?.contains(node)) continue;
      if (chatRoot && (node === chatRoot || node.contains(chatRoot) || chatRoot.contains(node))) continue;
      if (node === document.body || node === document.documentElement) continue;
      const rect = visibleRect(node);
      if (!rect || rect.width < 45 || rect.height < 24) continue;
      if (!focusHiddenOriginals.has(node)) focusHiddenOriginals.set(node, { display: node.style.getPropertyValue('display'), priority: node.style.getPropertyPriority('display') });
      node.setAttribute('data-kle-focus-hidden', 'true'); node.style.setProperty('display','none','important');
    }
  }
  function syncControls() {
    if (!bar?._controls) return;
    const c = bar._controls;
    const setRange = (item, key, suffix) => {
      if (!item) return;
      item.input.value = String(state[key]);
      item.output.textContent = sliderDisplay(key,state[key],suffix);
    };
    setRange(c.volumeSlider, 'volume', '%');
    setRange(c.bassSlider, 'bass', ' dB');
    setRange(c.audioQualityStrengthSlider, 'audioQualityStrength', '%');
    if (c.audioQualityCheck) c.audioQualityCheck.checked = !!state.audioQualityEnabled;
    for (const [key,item] of Object.entries(c.eqSliders||{})) setRange(item,key,' dB');
    setRange(c.fontSlider, 'chatFont', 'px');
    for (const [key, item] of Object.entries(c.imageSliders)) setRange(item, key, imageSliderSuffix(key));
    updateImagePresetButtons(c.imagePresetButtons);
    c.wideCheck.checked = !!state.wide;
    c.theaterCheck.checked = !!state.theater;
    c.focusCheck.checked = !!state.focusMode;
    c.chatFilterCheck.checked = !!state.chatFilterEnabled; c.filterLinksCheck.checked=!!state.filterLinks; c.filterDuplicatesCheck.checked=!!state.filterDuplicates; c.notifyCheck.checked=!!state.notifyReturn;
    c.bufferingAlertsCheck.checked=!!state.bufferingAlerts; c.bufferAssistCheck.checked=!!state.bufferAssist; c.normalizeAudioCheck.checked=!!state.normalizeAudio;
    c.chatFrozenCheck.checked=!!state.chatFrozen; c.chatHighlightCheck.checked=!!state.chatHighlightEnabled; c.highlightWordsInput.value=state.highlightWords||'';
    if(c.audioProtectorCheck)c.audioProtectorCheck.checked=!!state.audioProtector;
    if(c.protectorThresholdSlider)setRange(c.protectorThresholdSlider,'protectorThreshold',' dBFS');
    if(c.motionComfortCheck)c.motionComfortCheck.checked=!!state.motionComfort;
    if(c.resourceSaverCheck)c.resourceSaverCheck.checked=!!state.resourceSaver;
    updateAudioProtectorStatus();
    c.profileSelect.value=state.profile||'custom'; c.mutedWordsInput.value=state.mutedWords||'';
    c.chatCheck.checked = !!state.chatHidden;
    c.suggestionsCheck.checked = !!state.hideSuggestions;
    c.autoplayCheck.checked = !!state.disableAutoplay;
    c.repeatCheck.checked = !!state.repeat;
    c.themeSelect.value = state.theme;
    Object.entries(c.hotkeyRows).forEach(([key, button]) => { button.textContent = state.hotkeys[key] || '—'; });
  }
  function applyMotionComfort() {
    document.documentElement.classList.toggle('kle-motion-comfort', !!state.motionComfort);
    if (!state.motionComfort) {
      motionComfortStyleNode?.remove(); motionComfortStyleNode = null;
    } else if (!motionComfortStyleNode) {
      motionComfortStyleNode = document.createElement('style');
      motionComfortStyleNode.id = 'kle-motion-comfort-style';
      motionComfortStyleNode.textContent = `html.kle-motion-comfort{scroll-behavior:auto!important}html.kle-motion-comfort body *:not(video):not(canvas):not(iframe):not(#kle-control-host){animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important}html.kle-motion-comfort video{transition:none!important}`;
      (document.head || document.documentElement).append(motionComfortStyleNode);
    }
    if (currentVideo?.isConnected) applyVideo();
  }

  function restoreResourceVideo(video) {
    if (!video?.isConnected) return;
    const original = resourceOriginals.get(video);
    if (!original) return;
    if (original.preload === null) video.removeAttribute('preload');
    else video.setAttribute('preload', original.preload);
    video.removeAttribute('data-kle-resource-paused');
    if (!original.paused && video.paused) video.play?.().catch?.(() => {});
    resourceOriginals.delete(video);
    resourceTouchedVideos.delete(video);
  }

  function restoreResourceVideos() {
    for (const video of [...resourceTouchedVideos]) restoreResourceVideo(video);
    resourceTouchedVideos.clear();
    resourceOriginals = new WeakMap();
  }

  function applyResourceSaver(force = false) {
    const shouldSave = !!state.resourceSaver || !!state.bufferAssist || !!force;
    if (!shouldSave) {
      restoreResourceVideos();
      multiViewController?.applyResourceSaver?.(false);
      return;
    }
    // Only pause secondary HTML video elements; never touch Kick's primary
    // player. Cross-origin Multi-Stream iframes are handled separately below.
    document.querySelectorAll('video').forEach(video => {
      if (video === currentVideo || !video.isConnected || video.closest('#kle-multiview')) return;
      const rect = video.getBoundingClientRect();
      const visible = rect.width > 100 && rect.height > 70 && rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth;
      if (visible) { restoreResourceVideo(video); return; } // resume it when it becomes visible again
      if (!resourceOriginals.has(video)) {
        resourceOriginals.set(video, { paused: video.paused, preload: video.getAttribute('preload') });
        resourceTouchedVideos.add(video);
      }
      try { video.pause(); video.setAttribute('preload', 'none'); video.setAttribute('data-kle-resource-paused', 'true'); } catch {}
    });
    multiViewController?.applyResourceSaver?.(true);
  }

  // No speech capture or translation engine is included in this build.
  function isVideoVod() { return !!(isVodRoute() && currentVodKey() && currentVideo && Number.isFinite(currentVideo.duration) && currentVideo.duration>0); }
  function storageSet(patch) { return new Promise(resolve=>{try{chrome.storage.local.set(patch,()=>resolve(!chrome.runtime.lastError));}catch{resolve(false);}}); }
  function saveVodProgress(force=false) {
    if(!isVideoVod())return;
    const now=Date.now();if(!force&&now-lastVodProgressWrite<5000)return;
    lastVodProgressWrite=now;
    const key=currentVodKey();if(!key)return;
    const progress={...(state.vodProgress||{}),[key]:{time:Number(currentVideo.currentTime)||0,duration:Number(currentVideo.duration)||0,updatedAt:now,url:location.href,title:document.title||'Kick VOD'}};
    state.vodProgress=progress;storageSet({vodProgress:progress});
    const control=bar?._controls?.resumeButton;if(control){control.disabled=false;control.textContent=`استكمال من ${formatTime(currentVideo.currentTime||0)}`;}
  }
  function formatTime(seconds) { const n=Math.max(0,Math.floor(Number(seconds)||0));const h=Math.floor(n/3600),m=Math.floor((n%3600)/60),sec=n%60;return h?`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`:`${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`; }
  function parseTimestamp(value) { const parts=String(value||'').trim().split(':').map(Number);if(!parts.length||parts.some(x=>!Number.isFinite(x)||x<0))return NaN;return parts.reduce((n,x)=>n*60+x,0); }
  function precisionSeek(delta) {
    if(!isVideoVod()||!isSeekableVideo()){setStatus('التقديم الدقيق متاح في تسجيل VOD قابل للتقديم فقط.');return false;}
    const min=currentVideo.seekable.start(0),max=currentVideo.seekable.end(currentVideo.seekable.length-1);
    const next=Math.max(min,Math.min(max,currentVideo.currentTime+delta));
    try{currentVideo.currentTime=next;setStatus(`انتقال إلى ${formatTime(next)}`);saveVodProgress(true);return true;}catch{setStatus('تعذّر تغيير موضع التسجيل.');return false;}
  }
  function seekToTimestamp(value) {
    if(!isVideoVod()||!isSeekableVideo()){setStatus('إدخال التوقيت يعمل مع تسجيل VOD قابل للتقديم فقط.');return false;}
    const target=parseTimestamp(value);if(!Number.isFinite(target)||target>currentVideo.duration){setStatus('اكتب توقيتاً صحيحاً مثل 00:12:35 ضمن مدة التسجيل.');return false;}
    try{currentVideo.currentTime=target;setStatus(`تم الانتقال إلى ${formatTime(target)}`);saveVodProgress(true);return true;}catch{setStatus('تعذّر الانتقال إلى التوقيت المطلوب.');return false;}
  }
  async function resumeVodPosition() {
    if(!isVideoVod()){setStatus('افتح تسجيلاً من صفحة Videos أولاً.');return false;}
    const key=currentVodKey();const saved=state.vodProgress?.[key];if(!saved||!Number.isFinite(Number(saved.time))){setStatus('لا يوجد موضع محفوظ لهذا التسجيل.');return false;}
    const max=currentVideo.duration;const target=Math.min(Number(saved.time),Math.max(0,max-1));
    try{currentVideo.currentTime=target;setStatus(`استكمال التسجيل من ${formatTime(target)}`);return true;}catch{setStatus('تعذّر استكمال التسجيل من الموضع المحفوظ.');return false;}
  }
  async function addCurrentVodToWatchlist() {
    if(!isVideoVod()){setStatus('افتح تسجيل VOD لإضافته إلى القائمة.');return false;}
    const list=[...(state.vodWatchlist||[])];const key=currentVodKey();if(list.some(item=>item.key===key)){setStatus('هذا التسجيل موجود بالفعل في قائمة المشاهدة.');return false;}
    list.push({key,url:location.href,title:document.title||key,addedAt:Date.now(),duration:Number(currentVideo.duration)||0});state.vodWatchlist=list.slice(-100);await storageSet({vodWatchlist:state.vodWatchlist});renderVodWatchlist();setStatus('أُضيف التسجيل إلى قائمة المشاهدة داخل الإضافة.');return true;
  }
  function renderVodWatchlist() {
    const node=bar?._controls?.vodWatchlistNode;if(!node)return;node.replaceChildren();const list=state.vodWatchlist||[];
    if(!list.length){node.append(el('div','kle-note','قائمة المشاهدة فارغة. أضف تسجيل VOD من صفحته.'));return;}
    [...list].reverse().forEach(item=>{const row=el('div','kle-bookmark-item');const main=el('div','kle-bookmark-main');main.append(el('span','kle-bookmark-time',item.duration?formatTime(item.duration):'VOD'));main.append(document.createTextNode(item.title||item.key));const open=el('button','kle-mini-btn','فتح');open.type='button';open.addEventListener('click',()=>{if(/^https:\/\/(?:www\.)?kick\.com\//i.test(item.url))location.href=item.url;});const del=el('button','kle-mini-btn','حذف');del.type='button';del.addEventListener('click',async()=>{state.vodWatchlist=(state.vodWatchlist||[]).filter(x=>x.key!==item.key);await storageSet({vodWatchlist:state.vodWatchlist});renderVodWatchlist();});row.append(main,open,del);node.append(row);});
  }
  function goToLiveEdge() {
    if(!isLiveChannelRoute()){setStatus('Live Edge Rescue مخصص للبث المباشر، وليس لتسجيل VOD.');return false;}
    const video=currentVideo;if(!video?.seekable?.length){setStatus('مشغل Kick الحالي لا يوفّر نطاق رجوع مباشر (DVR)؛ لا يمكن تنفيذ Live Edge Rescue.');return false;}
    try{const end=video.seekable.end(video.seekable.length-1);if(!Number.isFinite(end)){setStatus('لم يوفّر المشغل نقطة مباشرة صالحة.');return false;}video.currentTime=Math.max(video.seekable.start(video.seekable.length-1),end-.35);setStatus('تمت العودة إلى أحدث نقطة متاحة في البث.');return true;}catch{setStatus('تعذّر الانتقال إلى أحدث نقطة مباشرة.');return false;}
  }
  function buildExtensionDoctorSnapshot() {
    const video = currentVideo?.isConnected ? currentVideo : null;
    const chat = chatRoot?.isConnected ? chatRoot : null;
    const routeType = isVodRoute() ? 'vod' : isLiveChannelRoute() ? 'live-channel' : 'unsupported';
    const checks = [
      { name:'حالة التفعيل', status:state.enabled?'pass':'warning', detail:state.enabled?'الإضافة مفعّلة ومحفوظة في التخزين المحلي.':'الإضافة متوقفة من مفتاح التحكم.' },
      { name:'سكريبت الصفحة', status:initialized?'pass':'fail', detail:initialized?'تم تحميل وتهيئة content script.':'لم يكتمل تهيئة سكريبت الصفحة.' },
      { name:'التنقل داخل KICK', status:routeHooksInstalled?'pass':'warning', detail:routeHooksInstalled?'مراقبة pushState وreplaceState وpopstate مفعّلة.':'مراقبة التنقل غير متاحة.' },
      { name:'مسار المشاهدة', status:routeType==='unsupported'?'warning':'pass', detail:`نوع الصفحة: ${routeType}.` },
      { name:'مشغل الفيديو', status:video?'pass':'warning', detail:video?`${video.videoWidth||0}×${video.videoHeight||0} · readyState ${video.readyState}.`:'لم يُكتشف عنصر فيديو رئيسي ظاهر.' },
      { name:'شريط التحكم', status:host?.isConnected&&bar?'pass':'warning', detail:host?.isConnected&&bar?'الشريط مركّب في الصفحة.':'الشريط لم يركّب بعد أو لا يوجد مشغل مؤهل.' },
      { name:'الدردشة', status:chat?'pass':'warning', detail:chat?'تم اكتشاف حاوية الدردشة.':'لم يتم اكتشاف الدردشة في الصفحة الحالية.' },
      { name:'ملفات القنوات', status:'pass', detail:`${Object.keys(state.channelProfiles||{}).length} ملف قناة محفوظ.` },
      { name:'Stream Doctor', status:video?'pass':'warning', detail:diagnoseBuffering().summary }
    ];
    return { version:chrome.runtime.getManifest().version, enabled:!!state.enabled, routeType, url:location.href, checks, stream:diagnoseBuffering(), dock:{pinned:!!state.dockPinned,autoHide:!!state.dockAutoHide,width:state.dockWidth,position:state.dockPosition||null}, channelProfiles:Object.keys(state.channelProfiles||{}).length, toolbarReady:!!(host?.isConnected&&bar), playerFound:!!video, chatFound:!!chat };
  }

  function diagnoseBuffering() {
    const v=currentVideo;if(!v)return {summary:'لا يوجد مشغل فيديو مكتشف.'};
    let ahead=null;try{for(let i=0;i<v.buffered.length;i++){if(v.currentTime>=v.buffered.start(i)-.2&&v.currentTime<=v.buffered.end(i)+.2){ahead=Math.max(0,v.buffered.end(i)-v.currentTime);break;}}}catch{}
    let q={};try{const p=v.getVideoPlaybackQuality?.();if(p)q={totalFrames:p.totalVideoFrames||0,droppedFrames:p.droppedVideoFrames||0};}catch{}
    const readyState=v.readyState;const networkState=v.networkState;let summary='المشغل يعمل حالياً؛ لا توجد علامة واضحة على نقص التخزين المؤقت.';
    if(v.error)summary=`خطأ فيديو (${v.error.code})؛ يحتاج فحص مصدر البث.`;
    else if(v.paused)summary='الفيديو متوقف مؤقتاً؛ لا يمكن تشخيص التقطيع أثناء الإيقاف.';
    else if(readyState<=2)summary='المشغل لا يملك بيانات كافية للتشغيل حالياً (قد يكون buffering).';
    else if(ahead!==null&&ahead<1)summary='المخزن المؤقت أقل من ثانية؛ احتمال تقطيع قريب.';
    else if(q.totalFrames>0&&q.droppedFrames/q.totalFrames>.05)summary='نسبة الإطارات المسقطة أعلى من 5%؛ قد تكون المشكلة فك ترميز أو أداء الجهاز.';
    return {summary,readyState,networkState,bufferedAheadSeconds:ahead,duration:Number.isFinite(v.duration)?v.duration:null,currentTime:v.currentTime,videoWidth:v.videoWidth,videoHeight:v.videoHeight,...q};
  }
  function exportKickTestReport() {
    const chat=chatRoot&&chatRoot.isConnected?chatRoot:null;const v=currentVideo;
    const canSeek=!!(v&&isSeekableVideo(v));
    const liveRanges=!!(v&&v.seekable?.length);
    const featureStatus={
      LiveEdgeRescue:{status:isLiveChannelRoute()&&liveRanges?'available_to_test':'not_available_on_this_player',detail:liveRanges?'يوجد نطاق seekable يمكن اختباره بالعودة إلى أحدث نقطة.':'المشغل لا يكشف نطاق DVR/seekable في هذه اللقطة.'},
      BufferingDiagnosis:{status:v?'available':'unavailable',detail:diagnoseBuffering().summary},
      ExactResume:{status:isVideoVod()?'available_to_test':'vod_page_required',detail:'يتطلب التسجيل نفسه لقياس الحفظ والاستعادة عبر إعادة تحميل الصفحة.'},
      PrecisionSeek:{status:isVideoVod()&&canSeek?'available_to_test':'seekable_vod_required',detail:'يتطلب VOD قابل للتقديم فعلياً.'},
      VODWatchlist:{status:(state.vodWatchlist||[]).length?'saved_items_present':isVideoVod()?'ready_to_add':'vod_page_required',detail:`عدد التسجيلات المحفوظة: ${(state.vodWatchlist||[]).length}. اختبر فتح تسجيل محفوظ من القائمة.`},
      ChatAutoRecovery:{status:chat&&findChatReconnectButton(chat)?'reconnect_control_observed':'not_observed',detail:'لا يثبت النجاح إلا عند انقطاع الدردشة وظهور زر إعادة الاتصال.'},
      ChatSearchMemory:{status:chatMemoryEntries.length?'messages_observed':chat?'chat_detected_waiting_for_messages':'chat_not_detected',detail:`تم رصد ${chatMemoryEntries.length} رسالة في هذه الجلسة.`},
      TranslateSelectedMessage:{status:'excluded_by_requirement',detail:'لا يوجد محرك ترجمة مضمّن؛ لا تتم أي معالجة محلية أو سحابية.'},
      SavedChatMessages:{status:(state.savedChatMessages||[]).length?'saved_items_present':chat?'ready_to_test':'chat_not_detected',detail:`عدد الرسائل المحفوظة: ${(state.savedChatMessages||[]).length}.`},
      ImagePresets:{status:'available',detail:`الملف الحالي: ${state.imagePreset}، الحدة: ${state.sharpness}×.`},
      AudioProtector:{status:state.audioProtector?(audioGraph.get(currentVideo)?.context?.state==='running'?'processing':'enabled_but_source_unverified'):'disabled',detail:'محدد قمم Web Audio؛ لا يقيس SPL عند الأذن.'},
      MotionComfort:{status:state.motionComfort?'enabled':'disabled',detail:'تقليل حركة واجهة الموقع وتعديل مظهر الفيديو؛ لا يزيل الوميض المسجل في المصدر.'},
      ResourceSaver:{status:state.resourceSaver?'enabled':'disabled',detail:'إيقاف معاينات فيديو ثانوية خارج الشاشة وإدارة مشغلات Multi-Stream.'},
      BufferAssist:{status:state.bufferAssist?'enabled':'disabled',detail:'يحافظ على اختيار الجودة ولا يخفضها؛ يقلل موارد KLE الثانوية ومعالجة الصورة مؤقتاً عند التقطيع.'}
    };
    const report={product:'KICK LIVE ENHANCER',build:'4.1.3-audio-quality-enhancer',createdAt:new Date().toISOString(),page:{url:location.href,routeType:isVodRoute()?'vod':isLiveChannelRoute()?'live-channel':'unsupported',vodId:vodIdFromRoute()||null},player:v?{found:true,paused:v.paused,readyState:v.readyState,networkState:v.networkState,currentTime:v.currentTime,duration:Number.isFinite(v.duration)?v.duration:null,videoWidth:v.videoWidth,videoHeight:v.videoHeight,seekableRanges:(()=>{const arr=[];try{for(let i=0;i<v.seekable.length;i++)arr.push({start:v.seekable.start(i),end:v.seekable.end(i)});}catch{}return arr;})(),buffering:diagnoseBuffering()}: {found:false},chat:{found:!!chat,visible:!!(chat&&visibleRect(chat)),memoryMessages:chatMemoryEntries.length,savedMessages:(state.savedChatMessages||[]).length,reconnectControl:!!(chat&&findChatReconnectButton(chat))},vod:{isVod:isVideoVod(),resumeSaved:!!(state.vodProgress||{})[currentVodKey()],watchlistCount:(state.vodWatchlist||[]).length,canSeek},featureStatus,notes:['هذه لقطة تشخيص من المتصفح. لا تعتبر نجاحاً نهائياً لاختبار أي ميزة تتطلب حدوث واقعة حقيقية.','محاولة إعادة تشغيل HLS تلقائياً غير مضمّنة؛ هذا الامتداد لا يملك واجهة موثقة لإعادة اتصال مصدر Kick. اختبر وظائف VOD والدردشة على صفحات Kick الحقيقية.','Live Captions غير مضمنة لأن شرط عدم استخدام محرك محلي أو سحابي يمنع تحويل الصوت إلى نص دون محرك معالجة.']};
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=`kle-kick-field-test-${Date.now()}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);setStatus('تم تصدير تقرير تشخيص Kick. أرسله لمراجعة نتيجة الاختبار.');
  }
  function findChatReconnectButton(root=chatRoot) {
    if(!root)return null;const nodes=[...root.querySelectorAll('button,[role=button]')];
    return nodes.find(node=>{const r=visibleRect(node);if(!r)return false;const t=`${node.getAttribute('aria-label')||''} ${node.textContent||''}`.replace(/\s+/g,' ').trim();return /reconnect|retry|try again|إعادة الاتصال|إعادة المحاولة|حاول مجدداً/i.test(t);})||null;
  }
  function attemptChatRecovery() {
    const btn=findChatReconnectButton();if(!btn||Date.now()-chatRecoveryLastAt<20000)return false;
    chatRecoveryLastAt=Date.now();btn.click();setStatus('اكتُشف زر إعادة اتصال الدردشة وتم الضغط عليه.');return true;
  }
  function extractChatMessageNodes(root=chatRoot) {
    if(!root)return[];const selectors='[data-testid*="message" i],[class*="chat-message" i],[class*="message-container" i],[data-chat-entry],[role="listitem"]';
    let nodes=[...root.querySelectorAll(selectors)].filter(n=>n.innerText?.trim());
    if(!nodes.length){const scroller=getChatScroller(root);nodes=[...(scroller?.children||[])].filter(n=>n.innerText?.trim());}
    return nodes.filter(node=>!node.closest('#kle-control-host')&&!node.hasAttribute('data-kle-chat-filtered'));
  }
  function collectChatMemory() {
    if(!chatRoot?.isConnected)return;const nodes=extractChatMessageNodes().slice(-80);
    for (const node of nodes) {
      const text = (node.innerText || node.textContent || '').replace(/\s+/g, ' ').trim();
      if (!text || text.length > 1200) continue;
      const authorNode = node.querySelector('[data-testid*="username" i],[class*="username" i],[class*="user-name" i]');
      const author = (authorNode?.textContent || '').trim();
      const signature = `${channelKey()}|${author}|${text}`;
      if (chatMemorySignatures.has(signature)) continue;
      chatMemorySignatures.add(signature);
      chatMemoryEntries.push({ signature, author, text, observedAt: Date.now(), channel: channelKey() });
      while (chatMemoryEntries.length > 500) {
        const removed = chatMemoryEntries.shift();
        if (removed) chatMemorySignatures.delete(removed.signature);
      }
    }
    attemptChatRecovery();
  }
  function handleChatContextMenu(event) {
    const node=event.target?.closest?.('[data-testid*=\"message\" i],[class*=\"chat-message\" i],[class*=\"message-container\" i],[data-chat-entry],[role=\"listitem\"]');
    if(!node||!chatRoot?.contains(node))return;
    const text=(node.innerText||node.textContent||'').replace(/\s+/g,' ').trim();if(!text)return;
    const authorNode=node.querySelector('[data-testid*=\"username\" i],[class*=\"username\" i],[class*=\"user-name\" i]');
    lastChatContextMessage={text,author:(authorNode?.textContent||'').trim()};
    setStatus('تم تحديد رسالة؛ افتح إعدادات الدردشة واضغط حفظ الرسالة.');
  }
  function startChatMemoryObserver() {
    if(!chatRoot?.isConnected)return;if(chatMemoryRoot===chatRoot&&chatMemoryObserver)return;
    if(chatMemoryObserver)chatMemoryObserver.disconnect();
    if(chatMemoryRoot&&chatMemoryRoot!==chatRoot)chatMemoryRoot.removeEventListener('contextmenu',handleChatContextMenu,true);
    chatMemoryRoot=chatRoot;collectChatMemory();
    chatRoot.removeEventListener('contextmenu',handleChatContextMenu,true);
    chatRoot.addEventListener('contextmenu', handleChatContextMenu, true);
    chatMemoryObserver=new MutationObserver(()=>{collectChatMemory();if(state.chatHighlightEnabled)applyChatHighlights();});chatMemoryObserver.observe(chatRoot,{childList:true,subtree:true,characterData:true});
  }
  function renderChatMemoryResults(query,node) {
    if(!node)return;node.replaceChildren();const q=String(query||'').trim().toLocaleLowerCase();const results=q?chatMemoryEntries.filter(x=>x.text.toLocaleLowerCase().includes(q)||x.author.toLocaleLowerCase().includes(q)).slice(-40).reverse():[];
    if(!q){node.append(el('div','kle-note','اكتب كلمة للبحث في رسائل ظهرت خلال جلسة المشاهدة الحالية.'));return;}if(!results.length){node.append(el('div','kle-note','لم أجد نتائج ضمن الرسائل التي رصدتها الإضافة.'));return;}
    results.forEach(item=>{const row=el('div','kle-bookmark-item');const main=el('div','kle-bookmark-main');main.append(el('span','kle-bookmark-time',`${item.author||'مستخدم'} · ${new Date(item.observedAt).toLocaleTimeString()}`));main.append(document.createTextNode(item.text));row.append(main);node.append(row);});
  }
  function renderChatAnalytics(node) {
    if(!node)return; node.replaceChildren();
    const entries=chatMemoryEntries.slice(-2000);
    if(!entries.length){node.append(el('div','kle-note','لا توجد رسائل مرصودة كافية في جلسة المشاهدة الحالية.'));return;}
    const authors=new Map(), words=new Map();
    const ignored=new Set(['اللي','على','هذا','هذه','انا','انت','من','في','ما','لا','هو','هي','كان','مع','الى','عن','بس','يا','the','and','you','that','for','with','this','are']);
    for(const item of entries){const author=(item.author||'مستخدم').trim();authors.set(author,(authors.get(author)||0)+1);for(const word of (item.text||'').toLocaleLowerCase().match(/[\p{L}\p{N}_]{3,}/gu)||[]){if(!ignored.has(word))words.set(word,(words.get(word)||0)+1);}}
    const summary=el('div','kle-note',`الرسائل المرصودة: ${entries.length} · المشاركون: ${authors.size} · نطاق التحليل: آخر ${entries.length} رسالة من هذه الجلسة`);node.append(summary);
    const topAuthors=[...authors].sort((a,b)=>b[1]-a[1]).slice(0,5);const topWords=[...words].sort((a,b)=>b[1]-a[1]).slice(0,8);
    const headingA=el('div','kle-section-label','الأكثر نشاطاً');node.append(headingA);
    topAuthors.forEach(([name,count])=>node.append(el('div','kle-note',`${name}: ${count} رسالة`)));
    node.append(el('div','kle-section-label','الكلمات الأكثر تكراراً (تقريبي)'));
    if(!topWords.length)node.append(el('div','kle-note','لا توجد كلمات كافية للتحليل.'));
    topWords.forEach(([word,count])=>node.append(el('div','kle-note',`${word}: ${count}`)));
  }
  function exportKleBackup() {
    const backup={format:'KLE-backup',version:chrome.runtime.getManifest().version,exportedAt:new Date().toISOString(),data:{...state}};
    const url=URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download=`kle-backup-${new Date().toISOString().slice(0,10)}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
    setStatus('تم تصدير نسخة احتياطية من بيانات الإضافة.');
  }

  async function saveSelectedChatMessage() {
    const selection=window.getSelection?.();
    let text=selection?.toString()?.trim()||'';
    const contextNode=selection?.anchorNode?.parentElement?.closest?.('[data-testid*="message" i],[class*="chat-message" i],[class*="message-container" i],[data-chat-entry],[role="listitem"]');
    if(!text&&contextNode)text=(contextNode.innerText||contextNode.textContent||'').trim();
    if(!text&&lastChatContextMessage)text=lastChatContextMessage.text;
    if(!text){setStatus('انقر بزر الفأرة الأيمن على رسالة أو ظلل نصها أولاً.');return false;}
    const authorNode=contextNode?.querySelector?.('[data-testid*="username" i],[class*="username" i],[class*="user-name" i]');
    const author=(authorNode?.textContent||lastChatContextMessage?.author||'').trim();
    const list=[...(state.savedChatMessages||[])];
    list.push({id:`${Date.now()}-${Math.random().toString(36).slice(2,7)}`,text:text.slice(0,1200),author,channel:channelKey(),url:location.href,createdAt:Date.now()});
    state.savedChatMessages=list.slice(-500);
    await storageSet({savedChatMessages:state.savedChatMessages});
    lastChatContextMessage=null;
    setStatus('تم حفظ الرسالة داخل مساحة تخزين الإضافة.');
    return true;
  }
  function renderSavedChatMessages(node) {
    if(!node)return;node.replaceChildren();const items=(state.savedChatMessages||[]).slice().reverse().slice(0,100);if(!items.length){node.append(el('div','kle-note','لا توجد رسائل محفوظة. حدد رسالة في الدردشة ثم اضغط حفظ.'));return;}
    items.forEach(item=>{const row=el('div','kle-bookmark-item');const main=el('div','kle-bookmark-main');main.append(el('span','kle-bookmark-time',`${item.author||'مستخدم'} · ${new Date(item.createdAt).toLocaleString()}`));main.append(document.createTextNode(item.text));const del=el('button','kle-mini-btn','حذف');del.type='button';del.addEventListener('click',async()=>{state.savedChatMessages=(state.savedChatMessages||[]).filter(x=>x.id!==item.id);await storageSet({savedChatMessages:state.savedChatMessages});renderSavedChatMessages(node);});row.append(main,del);node.append(row);});
  }

  function applyAll() {
    applyVideo(); applyChat(); applyDistractions(); applyAutoplay(); applyLayout(); applyFocusMode(); applyMotionComfort(); applyResourceSaver();
    syncControls(); updateButtons();
  }
  function restoreVideo() {
    if (!currentVideo) return;
    const original = videoOriginals.get(currentVideo);
    if (original) {
      if (original.filter) currentVideo.style.setProperty('filter', original.filter, original.filterPriority);
      else currentVideo.style.removeProperty('filter');
      currentVideo.volume = original.volume; currentVideo.muted = original.muted;
      try { currentVideo.playbackRate = original.playbackRate || 1; currentVideo.loop = !!original.loop; } catch {}
    }
    const graph = audioGraph.get(currentVideo);
    if (graph) {
      graph.gain.gain.value = 1; graph.bass.gain.value = 0;
      if (graph.normalizerGain) graph.normalizerGain.gain.value = 1;
      graph.eqFilters?.forEach(filter=>filter.gain.value=0);
      if (graph.rumbleFilter) { graph.rumbleFilter.type='allpass'; graph.rumbleFilter.frequency.value=10; }
      for (const filter of [graph.mudFilter,graph.clarityFilter,graph.airFilter]) if (filter) filter.gain.value=0;
      if (graph.qualityCompressor) { graph.qualityCompressor.threshold.value=0; graph.qualityCompressor.knee.value=0; graph.qualityCompressor.ratio.value=1; }
      graph.compressor.threshold.value=0; graph.compressor.knee.value=0; graph.compressor.ratio.value=1; graph.compressor.attack.value=.003; graph.compressor.release.value=.25;
    }
  }
  function updatePlaybackStats() { updatePlaybackMonitor(); }

  function applyEqPreset(name) {
    const presets={flat:{eq60:0,eq250:0,eq1000:0,eq4000:0,eq10000:0,bass:0},voice:{eq60:-2,eq250:-1,eq1000:2,eq4000:3,eq10000:1,bass:0},bass:{eq60:4,eq250:2,eq1000:0,eq4000:-1,eq10000:-1,bass:2}};
    const preset=presets[name]||presets.flat; Object.assign(state,preset); applyVolume(); syncControls(); saveState(preset); setStatus('تم تطبيق معادل الصوت');
  }
  function applyBufferAssistSetting() {
    clearTimeout(bufferAssistRestoreTimer);bufferAssistRestoreTimer=0;
    if (!state.bufferAssist) {
      if(bufferAssistActive){bufferAssistActive=false;applyVideo();}
      applyResourceSaver();setStatus('تم إيقاف Buffer Assist واستعادة موارد البثوث الثانوية.');return;
    }
    applyResourceSaver();
    setStatus('Buffer Assist مفعّل: سيحافظ على إعداد مشغل Kick كما هو ويخفف موارد الإضافة الثانوية.');
  }
  function activateBufferAssist() {
    if(!state.bufferAssist||!currentVideo||currentVideo.paused||bufferAssistActive)return false;
    bufferAssistActive=true;clearTimeout(bufferAssistRestoreTimer);bufferAssistRestoreTimer=0;
    // Temporarily bypass KLE's optional visual processing while the media pipeline is starving.
    applyVideo();applyResourceSaver();
    setStatus('Buffer Assist: خففنا معالجة الصورة والبثوث الثانوية مؤقتاً، دون تغيير اختيار مشغل Kick.');
    return true;
  }
  function restoreBufferAssistVisuals() {
    if(!bufferAssistActive)return;
    bufferAssistActive=false;clearTimeout(bufferAssistRestoreTimer);bufferAssistRestoreTimer=0;
    applyVideo();applyResourceSaver();
    setStatus('استقر تشغيل البث؛ أعدنا إعدادات الصورة. لم نغيّر إعداد مشغل Kick.');
  }
  function scheduleBufferAssistRestore() {
    if(!bufferAssistActive)return;
    clearTimeout(bufferAssistRestoreTimer);
    bufferAssistRestoreTimer=window.setTimeout(()=>{
      if(currentVideo?.isConnected&&!currentVideo.paused&&!currentVideo.ended&&currentVideo.readyState>=3)restoreBufferAssistVisuals();
    },6000);
  }

  function updatePlaybackMonitor() {
    if (!currentVideo || !bar?._controls) return;
    const c=bar._controls;
    let total=0,dropped=0;
    try { const q=currentVideo.getVideoPlaybackQuality?.(); if(q){total=q.totalVideoFrames||0;dropped=q.droppedVideoFrames||0;} } catch {}
    if(!total){total=Number(currentVideo.webkitDecodedFrameCount)||0;dropped=Number(currentVideo.webkitDroppedFrameCount)||0;}
    const now=performance.now();
    let fps='—';
    if(total>0 && frameSample && total>=frameSample.total){const elapsed=(now-frameSample.time)/1000;const frames=total-frameSample.total;if(elapsed>0 && frames>0)fps=(frames/elapsed).toFixed(1);}
    frameSample=total>0?{time:now,total}:null;
    c.currentFps.textContent=`معدل الإطارات المفكوك: ${fps==='—'?'غير متاح بعد':fps+' FPS'}`;
    c.droppedFrames.textContent=`الإطارات المسقطة: ${total?`${dropped} (${(dropped? (dropped/total*100).toFixed(2):'0.00')}%)`:'غير متاحة'}`;
    const ahead = getBufferedAhead(currentVideo);
    if (c.bufferHealth) c.bufferHealth.textContent = ahead === null ? 'المخزن المؤقت: غير متاح' : `المخزن المؤقت أمام البث: ${ahead.toFixed(1)} ثانية`;
    updateBufferingAlert(ahead);
  }
  function getBufferedAhead(video) {
    if (!video?.buffered?.length) return null;
    const now = Number(video.currentTime) || 0;
    for (let i=0;i<video.buffered.length;i++) {
      const start=video.buffered.start(i), end=video.buffered.end(i);
      if (now >= start - .5 && now <= end + .5) return Math.max(0,end-now);
    }
    const last=video.buffered.length-1;
    return Math.max(0,video.buffered.end(last)-now);
  }
  function updateBufferingAlert(ahead = getBufferedAhead(currentVideo)) {
    if (!state.bufferingAlerts || !currentVideo || currentVideo.paused || currentVideo.ended) { bufferAlertBadSamples = 0; return; }
    const starving = currentVideo.readyState <= 2 || (ahead !== null && ahead < 1.15);
    bufferAlertBadSamples = starving ? bufferAlertBadSamples + 1 : Math.max(0, bufferAlertBadSamples - 1);
    if (bufferAlertBadSamples < 3 || Date.now() - bufferAlertLastAt < 20000) return;
    bufferAlertBadSamples = 0; bufferAlertLastAt = Date.now();
    if (state.bufferAssist) activateBufferAssist();
    setStatus('تم رصد نقص في التخزين المؤقت. لم نغيّر إعداد مشغل Kick؛ Buffer Assist يقلل حمل الإضافة فقط ولا يستطيع تعويض نقص سرعة الشبكة.');
  }
  function startPlaybackMonitor() {
    clearInterval(playbackMonitorTimer); clearInterval(normalizerTimer); frameSample=null;
    playbackMonitorTimer=window.setInterval(updatePlaybackMonitor,2000);
    normalizerTimer=window.setInterval(updateAudioNormalizer,500);
    updatePlaybackMonitor(); updateAudioNormalizer();
  }
  function applyChatFilter() {
    const signature = JSON.stringify([
      !!state.chatFilterEnabled, !!state.filterLinks, !!state.filterDuplicates,
      String(state.mutedWords || '')
    ]);
    if (chatMessageObserver && chatMessageObserverRoot === chatRoot && chatFilterSignature === signature) return;

    if (chatMessageObserver) { chatMessageObserver.disconnect(); chatMessageObserver = null; }
    chatMessageObserverRoot = null;
    clearTimeout(chatFilterTimer);
    chatFilterSignature = signature;
    if (!chatRoot?.isConnected || !state.chatFilterEnabled) {
      document.querySelectorAll('[data-kle-chat-filtered="true"]').forEach(node => restoreFilteredChatMessage(node));
      return;
    }
    const rootAtBind = chatRoot;
    const process = () => {
      if (!rootAtBind.isConnected || chatRoot !== rootAtBind || !state.chatFilterEnabled) return;
      const selectors='[data-testid*="message" i],[class*="chat-message" i],[class*="message-container" i],[data-chat-entry],[role="listitem"]';
      const nodes=[...rootAtBind.querySelectorAll(selectors)].filter(node=>node.textContent?.trim());
      const nodeSet = new Set(nodes);
      const nestedNodes = new Set();
      for (const node of nodes) {
        for (let parent = node.parentElement; parent && parent !== rootAtBind; parent = parent.parentElement) {
          if (nodeSet.has(parent)) nestedNodes.add(node);
        }
      }
      const candidates = nodes.filter(node => !nestedNodes.has(node));
      const seen=new Set();
      const muted=(state.mutedWords||'').split(',').map(x=>x.trim().toLocaleLowerCase()).filter(Boolean);
      for(const node of candidates){
        const text=(node.innerText||node.textContent||'').replace(/\s+/g,' ').trim();
        const normalized=text.toLocaleLowerCase();
        const hasLink=state.filterLinks && /https?:\/\/|www\.|kick\.com\//i.test(text);
        const hasMuted=muted.some(word=>normalized.includes(word));
        const duplicate=state.filterDuplicates && seen.has(normalized);
        if(state.filterDuplicates && normalized)seen.add(normalized);
        if(hasLink||hasMuted||duplicate){
          if(!chatFilteredOriginals.has(node))chatFilteredOriginals.set(node,{display:node.style.getPropertyValue('display'),priority:node.style.getPropertyPriority('display')});
          node.setAttribute('data-kle-chat-filtered','true');node.style.setProperty('display','none','important');
        }else restoreFilteredChatMessage(node);
      }
      if (state.chatHighlightEnabled) applyChatHighlights();
    };
    process();
    chatMessageObserver=new MutationObserver(()=>{clearTimeout(chatFilterTimer);chatFilterTimer=window.setTimeout(process,100);});
    chatMessageObserver.observe(rootAtBind,{childList:true,subtree:true,characterData:true});
    chatMessageObserverRoot = rootAtBind;
  }
  function restoreFilteredChatMessage(node){
    const original=chatFilteredOriginals.get(node);if(original){if(original.display)node.style.setProperty('display',original.display,original.priority);else node.style.removeProperty('display');}
    node.removeAttribute('data-kle-chat-filtered');
  }
  function getChatScroller(root = chatRoot) {
    if (!root) return null;
    const candidates = [root, ...root.querySelectorAll('*')].filter(node => {
      try { const style=getComputedStyle(node); return node.scrollHeight > node.clientHeight + 24 && /(auto|scroll)/.test(style.overflowY); }
      catch { return false; }
    });
    return candidates.sort((a,b)=>(a.clientHeight||0)-(b.clientHeight||0))[0] || root;
  }
  function restoreChatFreeze() {
    if (chatFreezeObserver) { chatFreezeObserver.disconnect(); chatFreezeObserver=null; }
    if (chatFreezeScroller && chatFreezeScrollHandler) {
      chatFreezeScroller.removeEventListener('wheel', chatFreezeScrollHandler, true);
      chatFreezeScroller.removeEventListener('touchmove', chatFreezeScrollHandler, true);
      chatFreezeScroller.removeEventListener('scroll', chatFreezeScrollHandler, true);
    }
    if (chatFreezeScroller && chatFreezeOriginal) {
      if (chatFreezeOriginal.value) chatFreezeScroller.style.setProperty('overflow-anchor',chatFreezeOriginal.value,chatFreezeOriginal.priority);
      else chatFreezeScroller.style.removeProperty('overflow-anchor');
    }
    if (chatFreezeScroller) delete chatFreezeScroller.dataset.kleFreezeAnchor;
    chatFreezeScroller=null; chatFreezeScrollHandler=null; chatFreezeOriginal=null;
  }
  function applyChatFreeze() {
    if (state.chatFrozen && !state.chatHidden && chatFreezeObserver && chatFreezeScroller?.isConnected && chatRoot?.contains(chatFreezeScroller)) return;
    restoreChatFreeze();
    if (!state.chatFrozen || !chatRoot?.isConnected || state.chatHidden) return;
    const scroller=getChatScroller(chatRoot); if (!scroller) return;
    chatFreezeScroller=scroller; chatFrozenTop=scroller.scrollTop||0;
    chatFreezeOriginal={value:scroller.style.getPropertyValue('overflow-anchor'),priority:scroller.style.getPropertyPriority('overflow-anchor')};
    scroller.style.setProperty('overflow-anchor','none','important'); scroller.dataset.kleFreezeAnchor='1';
    chatFreezeScrollHandler = event => {
      if (event.type === 'wheel' || event.type === 'touchmove') chatFreezeManualUntil = Date.now() + 450;
      if (event.type === 'scroll' && Date.now() < chatFreezeManualUntil) chatFrozenTop = scroller.scrollTop;
    };
    scroller.addEventListener('wheel',chatFreezeScrollHandler,{capture:true,passive:true});
    scroller.addEventListener('touchmove',chatFreezeScrollHandler,{capture:true,passive:true});
    scroller.addEventListener('scroll',chatFreezeScrollHandler,{capture:true,passive:true});
    chatFreezeObserver=new MutationObserver(()=>requestAnimationFrame(()=>{
      if (state.chatFrozen && chatFreezeScroller?.isConnected && Date.now() >= chatFreezeManualUntil) chatFreezeScroller.scrollTop=chatFrozenTop;
    }));
    chatFreezeObserver.observe(chatRoot,{childList:true,subtree:true,characterData:true});
  }
  function restoreChatHighlights() {
    document.querySelectorAll('[data-kle-chat-highlighted="true"]').forEach(node=>node.removeAttribute('data-kle-chat-highlighted'));
    chatHighlightStyleNode?.remove(); chatHighlightStyleNode=null;
  }
  function applyChatHighlights() {
    if (!chatRoot?.isConnected) return;
    const words=(state.highlightWords||'').split(',').map(v=>v.trim().toLocaleLowerCase()).filter(Boolean).slice(0,30);
    const selectors='[data-testid*="message" i],[class*="chat-message" i],[class*="message-container" i],[data-chat-entry],[role="listitem"]';
    const nodes=[...chatRoot.querySelectorAll(selectors)].filter(node=>node.textContent?.trim());
    const nodeSet = new Set(nodes);
    const nestedNodes = new Set();
    for (const node of nodes) {
      for (let parent = node.parentElement; parent && parent !== chatRoot; parent = parent.parentElement) {
        if (nodeSet.has(parent)) nestedNodes.add(node);
      }
    }
    const candidates = nodes.filter(node => !nestedNodes.has(node));
    for(const node of candidates){
      const hit=state.chatHighlightEnabled && words.length && words.some(word=>(node.innerText||node.textContent||'').toLocaleLowerCase().includes(word));
      if(hit) node.setAttribute('data-kle-chat-highlighted','true'); else node.removeAttribute('data-kle-chat-highlighted');
    }
    if(state.chatHighlightEnabled && words.length){
      if(!chatHighlightStyleNode){chatHighlightStyleNode=document.createElement('style');chatHighlightStyleNode.id='kle-chat-highlight-style';document.documentElement.append(chatHighlightStyleNode);}
      chatHighlightStyleNode.textContent='[data-kle-chat-highlighted="true"]{background:rgba(83,252,24,.13)!important;box-shadow:inset 3px 0 #53fc18!important;border-radius:4px!important;}';
    } else restoreChatHighlights();
  }
  function openChatWindow() {
    if (chatWindowNode?.isConnected) { setStatus('الدردشة المنفصلة مفتوحة بالفعل'); return; }
    if (!chatRoot?.isConnected) { setStatus('لم أتمكن من تحديد الدردشة في هذه الصفحة'); return; }
    const parent=chatRoot.parentNode; if(!parent) return;
    if(state.chatHidden){state.chatHidden=false;saveState({chatHidden:false});restoreChatRoot(chatRoot);}
    const originalNextSibling=chatRoot.nextSibling;
    chatWindowPlaceholder=document.createComment('KLE chat position');
    parent.insertBefore(chatWindowPlaceholder,chatRoot);
    chatWindowOriginal={parent,nextSibling:originalNextSibling,style:chatRoot.getAttribute('style')};
    chatWindowNode=el('section'); chatWindowNode.id='kle-chat-window';
    chatWindowNode.style.cssText='position:fixed!important;top:74px!important;right:18px!important;width:min(390px,calc(100vw - 28px))!important;height:min(76vh,760px)!important;min-width:260px!important;min-height:280px!important;z-index:2147481200!important;display:flex!important;flex-direction:column!important;resize:both!important;overflow:hidden!important;background:#111713!important;border:1px solid rgba(83,252,24,.36)!important;border-radius:13px!important;box-shadow:0 18px 55px rgba(0,0,0,.5)!important;color:#f3f7f4!important;direction:rtl!important;';
    const header=el('div'); header.style.cssText='height:38px!important;min-height:38px!important;display:flex!important;align-items:center!important;justify-content:space-between!important;padding:0 10px!important;background:#1b241e!important;border-bottom:1px solid rgba(255,255,255,.1)!important;cursor:move!important;font:700 12px system-ui!important;';
    const title=el('span','','دردشة Kick · نافذة مستقلة');
    const close=el('button','','إغلاق'); close.type='button'; close.style.cssText='border:1px solid rgba(255,255,255,.15)!important;border-radius:7px!important;background:#28332b!important;color:white!important;padding:4px 9px!important;cursor:pointer!important;font:11px system-ui!important;';
    header.append(title,close);
    const body=el('div'); body.style.cssText='flex:1 1 auto!important;min-height:0!important;overflow:hidden!important;background:#111713!important;';
    chatWindowNode.append(header,body); document.body.append(chatWindowNode);
    body.append(chatRoot);
    chatRoot.style.setProperty('display','flex','important'); chatRoot.style.setProperty('width','100%','important'); chatRoot.style.setProperty('height','100%','important'); chatRoot.style.setProperty('max-height','none','important'); chatRoot.style.setProperty('min-height','0','important');
    close.addEventListener('click',closeChatWindow);
    let drag=null;
    header.addEventListener('pointerdown',event=>{if(event.target===close)return;const r=chatWindowNode.getBoundingClientRect();drag={x:event.clientX-r.left,y:event.clientY-r.top};header.setPointerCapture?.(event.pointerId);});
    header.addEventListener('pointermove',event=>{if(!drag)return;chatWindowNode.style.left=`${Math.max(0,Math.min(innerWidth-120,event.clientX-drag.x))}px`;chatWindowNode.style.right='auto';chatWindowNode.style.top=`${Math.max(0,Math.min(innerHeight-80,event.clientY-drag.y))}px`;});
    header.addEventListener('pointerup',()=>drag=null); header.addEventListener('pointercancel',()=>drag=null);
    setStatus('تم فتح الدردشة في نافذة مستقلة قابلة للتحريك والتغيير');
  }
  function closeChatWindow() {
    if(!chatWindowNode){return;}
    if(chatRoot?.isConnected && chatWindowPlaceholder?.parentNode){chatWindowPlaceholder.parentNode.replaceChild(chatRoot,chatWindowPlaceholder);}
    else if(chatRoot?.isConnected && chatWindowOriginal?.parent?.isConnected){chatWindowOriginal.parent.insertBefore(chatRoot,chatWindowOriginal.nextSibling?.parentNode===chatWindowOriginal.parent?chatWindowOriginal.nextSibling:null);chatWindowPlaceholder?.remove();}
    if(chatRoot?.isConnected){if(chatWindowOriginal?.style===null)chatRoot.removeAttribute('style');else if(chatWindowOriginal?.style!==undefined)chatRoot.setAttribute('style',chatWindowOriginal.style||'');}
    chatWindowPlaceholder?.remove(); chatWindowNode.remove(); chatWindowNode=null; chatWindowPlaceholder=null; chatWindowOriginal=null;
  }

  function getChannelBookmarks() {
    const key=channelKey(); return key ? (state.liveBookmarks?.[key] || []) : [];
  }
  function renderBookmarks() {
    if(!bookmarkListNode) return;
    bookmarkListNode.replaceChildren();
    const key=channelKey(); const items=getChannelBookmarks();
    if(!key){bookmarkListNode.append(el('div','kle-note','افتح صفحة قناة مباشرة لحفظ اللحظات.'));return;}
    if(!items.length){bookmarkListNode.append(el('div','kle-note','لم تحفظ لحظات بعد. اضغط «حفظ اللحظة» أثناء البث.'));return;}
    [...items].reverse().forEach(item=>{
      const row=el('div','kle-bookmark-item'); const main=el('div','kle-bookmark-main');
      const date=new Date(item.createdAt).toLocaleString(); main.append(el('span','kle-bookmark-time',date)); main.append(document.createTextNode(item.note||'لحظة محفوظة'));
      const jump=el('button','kle-mini-btn','انتقال'); jump.type='button'; jump.addEventListener('click',()=>jumpToBookmark(item));
      const del=el('button','kle-mini-btn','حذف'); del.type='button'; del.addEventListener('click',()=>deleteBookmark(item.id));
      row.append(main,jump,del); bookmarkListNode.append(row);
    });
  }
  function addLiveBookmark() {
    const key=channelKey(); if(!key || !currentVideo){setStatus('افتح بث قناة أولاً لحفظ لحظة');return;}
    const list=[...getChannelBookmarks()]; const note=(bookmarkNoteInput?.value||'').trim().slice(0,140);
    list.push({id:`${Date.now()}-${Math.random().toString(36).slice(2,7)}`,createdAt:Date.now(),mediaTime:Number(currentVideo.currentTime)||0,note,title:document.title||key});
    const liveBookmarks={...(state.liveBookmarks||{}),[key]:list.slice(-100)};
    state.liveBookmarks=liveBookmarks; saveState({liveBookmarks}); if(bookmarkNoteInput)bookmarkNoteInput.value=''; renderBookmarks(); setStatus('تم حفظ توقيت اللحظة وملاحظتك محلياً'); return true;
  }
  function jumpToBookmark(item) {
    if(!currentVideo || !isSeekableVideo(currentVideo)){setStatus('هذا حفظٌ للتوقيت والملاحظة؛ البث الحالي لا يتيح الرجوع لهذا التوقيت.');return;}
    try { const ranges=currentVideo.seekable; let valid=false; for(let i=0;i<ranges.length;i++)if(item.mediaTime>=ranges.start(i)&&item.mediaTime<=ranges.end(i))valid=true; if(!valid){setStatus('التوقيت لم يعد ضمن نافذة الإرجاع المتاحة في البث.');return;} currentVideo.currentTime=item.mediaTime; setStatus('تم الانتقال إلى اللحظة المحفوظة'); } catch { setStatus('تعذّر الانتقال إلى التوقيت المحفوظ'); }
  }
  function deleteBookmark(id) {
    const key=channelKey(); if(!key)return;
    const liveBookmarks={...(state.liveBookmarks||{}),[key]:getChannelBookmarks().filter(item=>item.id!==id)}; state.liveBookmarks=liveBookmarks; saveState({liveBookmarks}); renderBookmarks();
  }
  function exportBookmarks() {
    const payload={channel:channelKey(),bookmarks:getChannelBookmarks()};
    const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download=`kle-bookmarks-${channelKey()||'kick'}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  const MULTI_CSS = `
    #kle-multiview{position:fixed!important;inset:0!important;z-index:2147482050!important;background:rgba(5,8,6,.94)!important;backdrop-filter:blur(10px)!important;color:#f2f6f3!important;display:flex!important;flex-direction:column!important;padding:18px!important;direction:rtl!important;font:13px/1.5 system-ui,sans-serif!important;}
    #kle-multiview *{box-sizing:border-box!important;}
    #kle-multiview .kle-mv-head{display:flex;align-items:center;justify-content:space-between;gap:12px;max-width:1500px;width:100%;margin:0 auto 14px;}
    #kle-multiview .kle-mv-title{font-size:17px;font-weight:850;letter-spacing:.1px;}
    #kle-multiview .kle-mv-sub{color:#9eaaa2;font-size:11px;margin-top:2px;}
    #kle-multiview .kle-mv-tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap;}
    #kle-multiview input{height:36px;min-width:190px;background:#151d17;border:1px solid #35453a;border-radius:8px;padding:0 10px;color:white;direction:ltr;font:12px system-ui;}
    #kle-multiview button{border:1px solid #3a4c3e;border-radius:8px;background:#1b281e;color:#edf5ee;padding:8px 11px;min-height:34px;cursor:pointer;font:11px system-ui;}
    #kle-multiview button.primary{background:#53fc18;color:#10200d;border-color:#53fc18;font-weight:800;}
    #kle-multiview .kle-mv-grid{width:100%;max-width:1500px;margin:0 auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;min-height:0;flex:1;align-content:center;}
    #kle-multiview .kle-mv-card{min-width:0;min-height:0;display:flex;flex-direction:column;background:#111813;border:1px solid #2a392e;border-radius:12px;overflow:hidden;aspect-ratio:16/9;}
    #kle-multiview .kle-mv-card.focused{border:2px solid #53fc18;box-shadow:0 0 0 2px rgba(83,252,24,.12);}
    #kle-multiview .kle-mv-card:only-child{grid-column:1/-1;width:min(100%,1100px);justify-self:center;}
    #kle-multiview .kle-mv-cardhead{height:34px;min-height:34px;display:flex;align-items:center;justify-content:space-between;padding:0 8px;color:#dfe8e1;background:#19221c;font-size:11px;}
    #kle-multiview .kle-mv-cardhead .name{direction:ltr;font-weight:800;}
    #kle-multiview .kle-mv-cardhead .actions{display:flex;gap:5px;}
    #kle-multiview .kle-mv-cardhead button{min-height:24px;padding:2px 7px;font-size:9px;}
    #kle-multiview iframe{border:0;width:100%;height:calc(100% - 34px);flex:1;background:#000;}
    #kle-multiview .kle-mv-empty{display:grid;place-items:center;text-align:center;color:#aab5ad;border:1px dashed #435448;border-radius:12px;min-height:220px;padding:24px;grid-column:1/-1;}
    #kle-multiview .kle-mv-foot{max-width:1500px;width:100%;margin:10px auto 0;color:#9eaaa1;font-size:10px;}
    #kle-multiview.focus-layout .kle-mv-grid{grid-template-columns:minmax(0,2fr) minmax(220px,.8fr);grid-template-rows:repeat(3,minmax(90px,1fr));}
    #kle-multiview.focus-layout .kle-mv-card.focused{grid-row:1/4;aspect-ratio:auto;}
    #kle-multiview.focus-layout .kle-mv-card:not(.focused){aspect-ratio:16/9;}
    @media(max-width:800px){#kle-multiview{padding:9px!important}#kle-multiview .kle-mv-grid{gap:7px}#kle-multiview .kle-mv-head{align-items:flex-start;flex-direction:column}#kle-multiview .kle-mv-card{aspect-ratio:16/9}#kle-multiview .kle-mv-title{font-size:14px}}
    @media(max-width:560px){#kle-multiview .kle-mv-grid{grid-template-columns:1fr;overflow:auto;align-content:start}#kle-multiview .kle-mv-card{min-height:180px}#kle-multiview .kle-mv-tools{width:100%}#kle-multiview input{flex:1;min-width:0}}
  `;
  function normalizeChannelInput(value) {
    let text=String(value||'').trim(); if(!text)return '';
    if(/^https?:\/\//i.test(text)){try{const u=new URL(text);if(!['kick.com','www.kick.com','player.kick.com'].includes(u.hostname))return '';text=u.pathname.split('/').filter(Boolean)[0]||'';}catch{return '';}}
    text=text.replace(/^@/,'').replace(/^\//,'').split(/[?#/]/)[0].toLowerCase();
    return /^[a-z0-9_]{1,25}$/.test(text) && !['browse','categories','following','clips','videos','settings','dashboard','profile'].includes(text) ? text : '';
  }
  function openMultiStream() {
    if(multiViewOverlay?.isConnected){multiViewOverlay.remove();multiViewOverlay=null;multiViewController=null;setStatus('تم إغلاق المشاهدة المتعددة');return;}
    if(!multiViewStyleNode){multiViewStyleNode=document.createElement('style');multiViewStyleNode.id='kle-multiview-style';multiViewStyleNode.textContent=MULTI_CSS;document.documentElement.append(multiViewStyleNode);}
    multiViewOverlay=el('section');multiViewOverlay.id='kle-multiview';
    const head=el('div','kle-mv-head');const titleWrap=el('div');titleWrap.append(el('div','kle-mv-title','Multi‑Stream · مشاهدة عدة بثوث'),el('div','kle-mv-sub','حتى 4 قنوات · مشغل Kick الرسمي · صوت قناة واحدة في كل مرة'));
    const tools=el('div','kle-mv-tools');const input=document.createElement('input');input.placeholder='اسم القناة أو رابط Kick';input.setAttribute('aria-label','اسم قناة Kick');
    const add=el('button','primary','إضافة قناة');add.type='button';const layout=el('button','','تخطيط التركيز');layout.type='button';const close=el('button','','إغلاق ×');close.type='button';
    tools.append(input,add,layout,close);head.append(titleWrap,tools);
    const grid=el('div','kle-mv-grid');const foot=el('div','kle-mv-foot','ملاحظة: المشغل المضمن من Kick يعمل داخل إطار مستقل. قد يعيد تحميل الإطار عند تبديل القناة ذات الصوت.');
    multiViewOverlay.append(head,grid,foot);document.body.append(multiViewOverlay);
    let streams=[...(state.multiStreams||[])].slice(0,4);let focused=0;
    const persist=()=>{state.multiStreams=streams.slice(0,4);saveState({multiStreams:state.multiStreams});};
    const syncFocus=(force=false)=>{
      [...grid.querySelectorAll('.kle-mv-card')].forEach((card,index)=>{
        card.classList.toggle('focused',index===focused);
        const frame=card.querySelector('iframe');
        if(!frame)return;
        const shouldLoad=!(state.resourceSaver || state.bufferAssist || force) || index===focused;
        if(!shouldLoad){
          if(frame.hasAttribute('src')) frame.removeAttribute('src');
          frame.dataset.kleResourceUnloaded='true';
          return;
        }
        const muted=index!==focused;
        const prev=frame.dataset.muted==='true';
        if(!frame.hasAttribute('src') || frame.dataset.kleResourceUnloaded==='true' || prev!==muted){
          frame.dataset.muted=String(muted); delete frame.dataset.kleResourceUnloaded;
          frame.src=`https://player.kick.com/${streams[index]}?autoplay=true&muted=${muted?'true':'false'}&allowfullscreen=true`;
        }
      });
    };
    multiViewController={applyResourceSaver:(force=false)=>syncFocus(force)};
    const render=()=>{
      grid.replaceChildren();
      if(!streams.length){const empty=el('div','kle-mv-empty','أضف اسم قناة Kick لبدء المشاهدة المتعددة. يمكنك إضافة قناتين إلى أربع قنوات، أو الاكتفاء بقناة واحدة.');grid.append(empty);return;}
      streams.forEach((slug,index)=>{
        const card=el('article','kle-mv-card');if(index===focused)card.classList.add('focused');
        const cardHead=el('div','kle-mv-cardhead');const name=el('span','name',slug);const actions=el('div','actions');
        const focus=el('button','',index===focused?'الصوت مفعّل':'تركيز');focus.type='button';focus.addEventListener('click',()=>{focused=index;syncFocus();renderCardStates();});
        const remove=el('button','','×');remove.type='button';remove.title='إزالة القناة';remove.addEventListener('click',()=>{streams.splice(index,1);if(focused>=streams.length)focused=Math.max(0,streams.length-1);persist();render();});
        actions.append(focus,remove);cardHead.append(name,actions);
        const frame=document.createElement('iframe');frame.loading='lazy';frame.allow='autoplay; fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';frame.dataset.muted=String(index!==focused);if(!state.resourceSaver || index===focused)frame.src=`https://player.kick.com/${slug}?autoplay=true&muted=${index===focused?'false':'true'}&allowfullscreen=true`;else frame.dataset.kleResourceUnloaded='true';
        card.append(cardHead,frame);card.addEventListener('click',event=>{if(event.target===frame || event.target===focus)return;focused=index;syncFocus();renderCardStates();});grid.append(card);
      });
      renderCardStates();
    };
    const renderCardStates=()=>{[...grid.querySelectorAll('.kle-mv-card')].forEach((card,index)=>{card.classList.toggle('focused',index===focused);const b=card.querySelector('.actions button');if(b)b.textContent=index===focused?'الصوت مفعّل':'تركيز';});};
    add.addEventListener('click',()=>{const slug=normalizeChannelInput(input.value);if(!slug){input.focus();return;}if(streams.includes(slug)){setStatus('هذه القناة موجودة بالفعل في المشاهدة المتعددة');return;}if(streams.length>=4){setStatus('المشاهدة المتعددة تدعم أربع قنوات كحد أقصى');return;}streams.push(slug);input.value='';persist();render();});
    input.addEventListener('keydown',event=>{if(event.key==='Enter')add.click();});
    layout.addEventListener('click',()=>multiViewOverlay.classList.toggle('focus-layout'));
    close.addEventListener('click',()=>{multiViewOverlay.remove();multiViewOverlay=null;multiViewController=null;setStatus('تم إغلاق المشاهدة المتعددة');});
    render();
  }

  function markStreamInterrupted() {
    if(!hasVideoPlayed||!currentVideo||currentVideo.paused)return;
    if(state.bufferAssist)activateBufferAssist();
    if(!streamInterruptionAt)streamInterruptionAt=Date.now();
  }
  function notifyStreamReturned() {
    if(bufferAssistActive)scheduleBufferAssistRestore();
    const duration=hasVideoPlayed && streamInterruptionAt ? Date.now()-streamInterruptionAt : 0;
    streamInterruptionAt=0;
    hasVideoPlayed=true;
    if(!state.notifyReturn || duration<5000 || duration>30*60*1000)return;
    const channel=channelKey()||'قناة Kick';
    try {
      const pending = chrome.runtime.sendMessage({target:'KLE_BACKGROUND',action:'stream-returned',channel,durationMs:duration});
      pending?.catch?.(()=>{});
    } catch {}
    setStatus('عاد البث بعد انقطاع');
  }

  async function requestPiP() {
    if (!currentVideo) return { ok: false, message: 'لم يتم العثور على فيديو نشط' };
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        updateButtons();
        return { ok: true, message: 'تم إغلاق المشغل المصغّر' };
      }
      if (!document.pictureInPictureEnabled || !currentVideo.requestPictureInPicture) {
        return { ok: false, message: 'المتصفح أو بث Kick لا يدعم صورة داخل صورة' };
      }
      await currentVideo.requestPictureInPicture();
      updateButtons();
      return { ok: true, message: 'تم فتح المشغل المصغّر' };
    } catch { return { ok: false, message: 'تعذّر فتح المشغل المصغّر؛ قد يمنع مصدر البث ذلك' }; }
  }
  async function takeScreenshot() {
    if (!currentVideo || !currentVideo.videoWidth || !currentVideo.videoHeight) {
      return { ok: false, message: 'انتظر حتى يبدأ عرض البث ثم التقط الصورة' };
    }
    try {
      const canvas = document.createElement('canvas');
      canvas.width = currentVideo.videoWidth; canvas.height = currentVideo.videoHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return { ok: false, message: 'تعذّر إنشاء مساحة لقطة الشاشة' };
      ctx.drawImage(currentVideo, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve, reject) => {
        try { canvas.toBlob(value => value ? resolve(value) : reject(new Error('empty canvas')), 'image/png'); }
        catch (error) { reject(error); }
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = `kick-live-${new Date().toISOString().replace(/[:.]/g, '-')}.png`;
      link.style.display = 'none'; document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      return { ok: true, message: 'تم حفظ لقطة الشاشة' };
    } catch { return { ok: false, message: 'مصدر البث يمنع التقاط الشاشة أو لا يسمح بـ CORS' }; }
  }

  function toggleFullscreen() {
    if (!playerRoot) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else playerRoot.requestFullscreen?.().catch(() => setStatus('تعذّر تفعيل ملء الشاشة'));
  }
  function isSeekableVideo(video = currentVideo) {
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0 || !video.seekable?.length) return false;
    try {
      const start = video.seekable.start(0);
      const end = video.seekable.end(video.seekable.length - 1);
      return Number.isFinite(start) && Number.isFinite(end) && end - start > 1;
    } catch { return false; }
  }

  function setLoopA() {
    if (!isSeekableVideo()) {
      setStatus('تكرار المقاطع يتطلب فيديو قابلاً للتقديم؛ البث الحي لا يدعم هذه الوظيفة عادةً.');
      return;
    }
    if (!Number.isFinite(currentVideo.currentTime)) return;
    loopA = currentVideo.currentTime; loopB = null;
    if (bar?._controls?.loopStatus) bar._controls.loopStatus.textContent = `بداية المقطع: ${loopA.toFixed(1)} ثانية. حدّد B.`;
    setStatus('تم تحديد بداية المقطع A');
  }
  function setLoopB() {
    if (!isSeekableVideo()) { setStatus('تكرار المقاطع متاح للفيديو القابل للتقديم فقط.'); return; }
    if (!currentVideo || loopA === null) { setStatus('حدّد نقطة البداية A أولاً'); return; }
    const candidate = currentVideo.currentTime;
    if (candidate <= loopA + .25) { setStatus('يجب أن تكون النهاية B بعد البداية A'); return; }
    try {
      currentVideo.currentTime = loopA;
      loopB = candidate;
      if (bar?._controls?.loopStatus) bar._controls.loopStatus.textContent = `تكرار من ${loopA.toFixed(1)} إلى ${loopB.toFixed(1)} ثانية.`;
      setStatus('تم تفعيل تكرار المقطع A–B');
    } catch { loopA = null; loopB = null; setStatus('تعذّر الانتقال إلى بداية المقطع.'); }
  }
  function clearLoop() {
    loopA = null; loopB = null;
    if (bar?._controls?.loopStatus) bar._controls.loopStatus.textContent = 'لم يتم تحديد مقطع.';
    setStatus('تم مسح تكرار المقطع');
  }
  function resetSettings() {
    // Stop optional processing/capture before resetting to neutral defaults.
    restoreResourceVideos();
    bufferAssistActive=false;clearTimeout(bufferAssistRestoreTimer);bufferAssistRestoreTimer=0;
    restoreVideo();
    restoreAutoplay();
    const existingProfiles = state.channelProfiles || {};
    const existingBookmarks = state.liveBookmarks || {};
    const existingMultiStreams = state.multiStreams || [];
    const existingVodProgress = state.vodProgress || {};
    const existingVodWatchlist = state.vodWatchlist || [];
    const existingSavedChatMessages = state.savedChatMessages || [];
    Object.assign(state, normalizeState({ channelProfiles: existingProfiles, liveBookmarks: existingBookmarks, multiStreams: existingMultiStreams, vodProgress: existingVodProgress, vodWatchlist: existingVodWatchlist, savedChatMessages: existingSavedChatMessages }));
    loopA = null; loopB = null;
    if (bar?._controls) {
      const controls = bar._controls;
      const sliders = { volume: controls.volumeSlider, bass: controls.bassSlider, audioQualityStrength: controls.audioQualityStrengthSlider, ...controls.eqSliders, ...controls.imageSliders, chatFont: controls.fontSlider };
      Object.entries(sliders).forEach(([key, item]) => { item.input.value = state[key]; item.output.textContent = `${state[key]}${key === 'chatFont' ? 'px' : key === 'bass' ? ' dB' : key in {brightness:1,contrast:1,saturation:1} ? '%' : imageSliderSuffix(key)}`; });
      controls.wideCheck.checked = state.wide; controls.theaterCheck.checked = state.theater; controls.focusCheck.checked=state.focusMode;
      controls.chatFilterCheck.checked=state.chatFilterEnabled; controls.filterLinksCheck.checked=state.filterLinks; controls.filterDuplicatesCheck.checked=state.filterDuplicates; controls.notifyCheck.checked=state.notifyReturn; controls.profileSelect.value=state.profile; controls.mutedWordsInput.value=state.mutedWords;
      controls.bufferingAlertsCheck.checked=state.bufferingAlerts; controls.bufferAssistCheck.checked=state.bufferAssist; controls.normalizeAudioCheck.checked=state.normalizeAudio; if(controls.audioQualityCheck)controls.audioQualityCheck.checked=state.audioQualityEnabled; controls.chatFrozenCheck.checked=state.chatFrozen; controls.chatHighlightCheck.checked=state.chatHighlightEnabled; controls.highlightWordsInput.value=state.highlightWords;
      controls.chatCheck.checked = state.chatHidden; controls.suggestionsCheck.checked = state.hideSuggestions;
      controls.autoplayCheck.checked = state.disableAutoplay; controls.themeSelect.value = state.theme;
      controls.repeatCheck.checked = state.repeat;
      Object.entries(controls.hotkeyRows).forEach(([key, button]) => button.textContent = state.hotkeys[key]);
      controls.rateButtons.forEach(item => item.button.classList.toggle('kle-selected', item.rate === 1));
      controls.loopStatus.textContent = 'لم يتم تحديد مقطع.';
    }
    try { chrome.storage.local.set({ ...state }); } catch {}
    if (lastChannelKey) snapshotChannelProfile();
    applyAll(); syncControls(); setStatus('تمت استعادة جميع الإعدادات الافتراضية');
  }

  function restoreAutoplay(video = currentVideo) {
    if (!video || !autoplayOriginals.has(video)) return;
    const original = autoplayOriginals.get(video);
    video.autoplay = original.autoplay;
    if (original.attribute === null) video.removeAttribute('autoplay');
    else video.setAttribute('autoplay', original.attribute);
  }

  function bindVideoEvents(video) {
    if (boundVideo === video) return;
    unbindVideoEvents();
    if (!video) return;
    boundVideo = video;
    boundVideo.addEventListener('timeupdate', handleTimeUpdate);
    boundVideo.addEventListener('loadedmetadata', handleVideoMetadata);
    boundVideo.addEventListener('play', handleVideoPlay);
    boundVideo.addEventListener('waiting', markStreamInterrupted);
    boundVideo.addEventListener('stalled', markStreamInterrupted);
    boundVideo.addEventListener('error', markStreamInterrupted);
    boundVideo.addEventListener('playing', notifyStreamReturned);
    boundVideo.addEventListener('enterpictureinpicture', updateButtons);
    boundVideo.addEventListener('leavepictureinpicture', updateButtons);
  }
  function unbindVideoEvents() {
    if (!boundVideo) return;
    boundVideo.removeEventListener('timeupdate', handleTimeUpdate);
    boundVideo.removeEventListener('loadedmetadata', handleVideoMetadata);
    boundVideo.removeEventListener('play', handleVideoPlay);
    boundVideo.removeEventListener('waiting', markStreamInterrupted);
    boundVideo.removeEventListener('stalled', markStreamInterrupted);
    boundVideo.removeEventListener('error', markStreamInterrupted);
    boundVideo.removeEventListener('playing', notifyStreamReturned);
    boundVideo.removeEventListener('enterpictureinpicture', updateButtons);
    boundVideo.removeEventListener('leavepictureinpicture', updateButtons);
    boundVideo = null;
  }
  function handleVideoMetadata() { if (currentVideo === boundVideo) { applyVideo(); updatePlaybackStats(); if(isVideoVod()){setTimeout(()=>{const pos=state.vodProgress?.[currentVodKey()];if(bar?._controls?.resumeButton){bar._controls.resumeButton.disabled=!pos;bar._controls.resumeButton.textContent=pos?`استكمال من ${formatTime(pos.time)}`:'لا يوجد موضع محفوظ';}},250);} } }
  function handleVideoPlay() {
    if (currentVideo !== boundVideo) return;
    hasVideoPlayed = true;
    if (state.disableAutoplay) applyAutoplay();
  }

  function scheduleMount() {
    if (!state.enabled) return;
    clearTimeout(scanTimer); scanTimer = setTimeout(mount, 550);
  }
  function mutationNeedsPlayerScan(record) {
    const target = record.target?.nodeType === Node.ELEMENT_NODE
      ? record.target
      : record.target?.parentElement;
    if (!target) return false;
    if (host && (target === host || host.contains(target))) return false;

    // Mutations inside the selected chat column belong to the chat observers.
    // They must never trigger a full player/layout remount.
    if (chatRoot?.isConnected && (target === chatRoot || chatRoot.contains(target))) return false;
    if (playerRoot?.isConnected && playerRoot.contains(target)) {
      const changed = [...(record.addedNodes || []), ...(record.removedNodes || [])];
      return changed.some(node => node === currentVideo || node === playerRoot ||
        (node?.nodeType === Node.ELEMENT_NODE && (node.contains?.(currentVideo) || node.contains?.(playerRoot))));
    }

    const changedNodes = [...(record.addedNodes || []), ...(record.removedNodes || [])];
    const isElement = node => node?.nodeType === Node.ELEMENT_NODE;
    const containsTracked = node => isElement(node) && (
      node === currentVideo || node === playerRoot || node === chatRoot ||
      !!currentVideo && node.contains?.(currentVideo) ||
      !!playerRoot && node.contains?.(playerRoot) ||
      !!chatRoot && node.contains?.(chatRoot)
    );
    const looksLikePlayer = node => isElement(node) && (
      node.matches?.('video,[data-testid="video-player"],[class*="video-player" i],[class*="player-wrapper" i]') ||
      !!node.querySelector?.('video,[data-testid="video-player"]')
    );
    const looksLikeChat = node => isElement(node) && (
      node.matches?.('[data-testid*="chat" i],[aria-label*="chat" i],[class*="chatroom" i],[class*="chat-container" i]') ||
      !!node.querySelector?.('[data-testid*="chat" i],[aria-label*="chat" i],[class*="chatroom" i],[class*="chat-container" i]')
    );
    if (changedNodes.some(node => containsTracked(node) || looksLikePlayer(node) || (!chatRoot?.isConnected && looksLikeChat(node)))) return true;

    // Only recover when the tracked player/toolbar was actually detached.
    // Ordinary Kick UI updates, counters, badges and notifications are ignored.
    return !currentVideo?.isConnected || !playerRoot?.isConnected || !host?.isConnected;
  }
  function mount() {
    if (!state.enabled || !isSupportedWatchRoute()) { if (host) removeUI(); return; }
    const video = findMainVideo();
    if (!video) { if (host) removeUI(); return; }
    const root = (currentVideo === video && playerRoot?.isConnected && playerRoot.contains(video))
      ? playerRoot
      : findPlayerRoot(video);
    // If a reliable player wrapper cannot be identified, do nothing rather
    // than inserting the toolbar into the stream/list page layout.
    if (!root?.parentElement) { if (host) removeUI(); return; }
    const changedChannel = loadChannelProfile(channelKey());
    if (changedChannel) streamInterruptionAt=0;
    if (video !== currentVideo || root !== playerRoot) {
      if (currentVideo && currentVideo !== video) {
        saveVodProgress(true);
        unbindVideoEvents();
        const previousVideo = currentVideo;
        restoreVideo();
        restoreAutoplay(previousVideo);
        if (!previousVideo.isConnected) disposeAudioGraph(previousVideo);
        loopA = null; loopB = null;
      }
      restoreToolbarSpace();
      restoreLayout();
      if (host?.isConnected) host.remove();
      host = null; shadow = null; bar = null;
      currentVideo = video; playerRoot = root;lastVodProgressWrite=0;
      // Keep outage tracking across a player element replacement on the same
      // channel. loadChannelProfile() resets it only when the channel changes.
      if (!videoOriginals.has(video)) {
        videoOriginals.set(video, { filter: video.style.getPropertyValue('filter'), filterPriority: video.style.getPropertyPriority('filter'), volume: video.volume, muted: video.muted, playbackRate: video.playbackRate, loop: video.loop });
      }
      buildUI();
      (document.body || document.documentElement).append(host);
      updateHostPlacement();
      bindVideoEvents(currentVideo);
      if (playerResizeObserver) playerResizeObserver.disconnect();
      if ('ResizeObserver' in window) {
        playerResizeObserver = new ResizeObserver(schedulePositionUpdate);
        playerResizeObserver.observe(playerRoot);
      }
      applyAll(); startPlaybackMonitor(); applyResourceSaver(); if(currentVideo.readyState>=1)handleVideoMetadata(); setStatus('شريط التحكم جاهز');
    } else if (!host?.isConnected) {
      buildUI(); (document.body || document.documentElement).append(host); applyAll(); updateHostPlacement(); if(currentVideo?.readyState>=1)handleVideoMetadata();
    }
    if (boundVideo !== currentVideo) bindVideoEvents(currentVideo);
    if (changedChannel) { applyAll(); syncControls(); }
    const previousChatRoot = chatRoot;
    applyChat();
    if (state.wide && previousChatRoot !== chatRoot) refreshWideLayoutForChatChange();
    applyDistractions(); applyFocusMode(); updateHostPlacement();
    if(!playbackMonitorTimer) startPlaybackMonitor();
    if(!resourceScanTimer)resourceScanTimer=window.setInterval(()=>{if(state.enabled&&(state.resourceSaver||state.bufferAssist))applyResourceSaver();},2500);
    if(state.resourceSaver||state.bufferAssist) applyResourceSaver();
  }
  function handleTimeUpdate(event) {
    const video = event?.currentTarget || boundVideo;
    if (video && video === currentVideo && isVideoVod()) saveVodProgress(false);
    if (!video || video !== currentVideo || loopA === null || loopB === null || video.currentTime < loopB) return;
    if (!isSeekableVideo(video)) { clearLoop(); return; }
    try { video.currentTime = loopA; } catch { clearLoop(); }
  }
  function removeUI() {
    if (!state.enabled || !isSupportedWatchRoute()) { hasVideoPlayed=false; streamInterruptionAt=0; }
    unbindVideoEvents();
    if (playerResizeObserver) { playerResizeObserver.disconnect(); playerResizeObserver = null; }
    restoreResourceVideos();
    document.documentElement.classList.remove('kle-motion-comfort'); motionComfortStyleNode?.remove(); motionComfortStyleNode=null;
    const videoToRelease = currentVideo;
    restoreVideo();
    if (videoToRelease && !videoToRelease.isConnected) disposeAudioGraph(videoToRelease);
    restoreAutoplay(); restoreChat(); restoreFocusMode(); restoreToolbarSpace(); restoreLayout();
    clearInterval(playbackMonitorTimer); playbackMonitorTimer=0; clearInterval(normalizerTimer); normalizerTimer=0; clearInterval(resourceScanTimer);resourceScanTimer=0;clearTimeout(bufferAssistRestoreTimer);bufferAssistRestoreTimer=0;bufferAssistActive=false; frameSample=null; streamInterruptionAt=0;
    if(multiViewOverlay?.isConnected)multiViewOverlay.remove();multiViewOverlay=null; multiViewController=null; multiViewStyleNode?.remove(); multiViewStyleNode=null;
    sharpenSvgRoot?.remove();sharpenSvgRoot=null;sharpenMatrixNode=null;colorMatrixNode=null;colorTransferNodes=null;protectorStatusNode=null;
    loopA = null; loopB = null;
    document.querySelectorAll('[data-kle-hidden="true"]').forEach(node => setElementHidden(node, false));
    clearTimeout(toastTimer); toastTimer = 0; toastNode = null;
    if (host?.isConnected) host.remove();
    host = null; shadow = null; bar = null;
    currentVideo = null; playerRoot = null;
  }

  function isTypingTarget(target) {
    return !!target?.closest?.('input,textarea,select,[contenteditable="true"],[role="textbox"]');
  }
  function addHotkeyRow(parent, actionKey, label) {
    const row = el('label', 'kle-switchline');
    row.append(el('span', '', label));
    const keyButton = el('button', 'kle-small-btn', state.hotkeys[actionKey] || '—');
    keyButton.type = 'button';
    keyButton.addEventListener('click', () => {
      keyButton.textContent = 'اضغط مفتاحاً…';
      hotkeyCaptureActive = true;
      const capture = event => {
        if (['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) return;
        if (event.key === 'Escape') {
          event.preventDefault();
          keyButton.textContent = state.hotkeys[actionKey] || '—';
          hotkeyCaptureActive = false;
          window.removeEventListener('keydown', capture, true);
          return; // Let Escape reach the panel so it closes normally.
        }
        event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation();
        const hotkeys = { ...state.hotkeys, [actionKey]: event.key };
        state.hotkeys = hotkeys; keyButton.textContent = event.key;
        saveState({ hotkeys }); setStatus(`تم تعيين اختصار ${label}`);
        hotkeyCaptureActive = false;
        window.removeEventListener('keydown', capture, true);
      };
      window.addEventListener('keydown', capture, true);
    });
    row.append(keyButton); parent.append(row); return keyButton;
  }
  function matchesHotkey(event, actionKey) {
    const configured = state.hotkeys?.[actionKey];
    return !!configured && String(event.key).toLowerCase() === String(configured).toLowerCase();
  }
  function handleKeydown(event) {
    if (event.key === 'Escape' && state.theater && !hotkeyCaptureActive) {
      event.preventDefault(); state.theater=false; applyLayout(); updateButtons(); syncControls(); saveState({theater:false}); setStatus('تم إغلاق وضع السينما'); return;
    }
    if (hotkeyCaptureActive || !state.enabled || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || isTypingTarget(event.target) || host?.contains(event.target)) return;
    if (!currentVideo) return;
    if (matchesHotkey(event, 'speedDown')) { event.preventDefault(); setSpeed(Math.max(.07, state.speed - .1)); }
    else if (matchesHotkey(event, 'speedUp')) { event.preventDefault(); setSpeed(Math.min(16, state.speed + .1)); }
    else if (matchesHotkey(event, 'speedReset')) { event.preventDefault(); setSpeed(1); }
    else if (matchesHotkey(event, 'mute')) { event.preventDefault(); currentVideo.muted = !currentVideo.muted; setStatus(currentVideo.muted ? 'الصوت مكتوم' : 'الصوت يعمل'); }
    else if (matchesHotkey(event, 'fullscreen')) { event.preventDefault(); toggleFullscreen(); }
    else if (matchesHotkey(event, 'pip')) { event.preventDefault(); requestPiP().then(result => setStatus(result.message)); }
    else if (matchesHotkey(event, 'screenshot')) { event.preventDefault(); takeScreenshot().then(result => setStatus(result.message)); }
    else if (matchesHotkey(event, 'theater')) { event.preventDefault(); state.theater = !state.theater; applyLayout(); updateButtons(); saveState({ theater: state.theater }); }
    else if (matchesHotkey(event, 'focus')) { event.preventDefault(); state.focusMode=!state.focusMode; applyFocusMode(); updateButtons(); syncControls(); saveState({focusMode:state.focusMode}); }
  }
  function handleWheel(event) {
    if (!state.enabled || !currentVideo || !playerRoot?.contains(event.target)) return;
    if (event.ctrlKey && state.wheelVolume) {
      event.preventDefault(); state.volume = Math.max(0, Math.min(1000, state.volume + (event.deltaY < 0 ? 5 : -5)));
      state.volumeConfigured = true; applyVolume(); saveState({ volume: state.volume, volumeConfigured: true });
    } else if (event.altKey && state.wheelSpeed) {
      event.preventDefault(); setSpeed(Math.max(.07, Math.min(16, state.speed + (event.deltaY < 0 ? .05 : -.05))));
    }
  }

  function processMessage(message, _sender, sendResponse) {
    if (!message || message.target !== 'KLE') return false;
    const reply = (ok, text) => sendResponse({ ok, ready: !!(host?.isConnected && bar), loaded: true, message: text || '' });
    if (message.action === 'status') { sendResponse({ ok: true, ready: !!(host?.isConnected && bar), loaded: true, enabled: state.enabled, playerFound: !!currentVideo, isVod: !!isVideoVod(), routeType: isVodRoute() ? 'vod' : isLiveChannelRoute() ? 'live-channel' : 'other' }); return false; }
    if (message.action === 'extension-doctor') { sendResponse({ok:true, report:buildExtensionDoctorSnapshot()}); return false; }
    if (message.action === 'stream-doctor') { sendResponse({ok:!!currentVideo, report:diagnoseBuffering()}); return false; }
    if (message.action === 'set-enabled') {
      state.enabled = message.enabled !== false; saveState({ enabled: state.enabled });
      if (state.enabled) { mount(); } else removeUI();
      reply(true, state.enabled ? 'تم تفعيل الإضافة.' : 'تم إيقاف الإضافة.'); return false;
    }
    if (message.action === 'update-state') {
      const allowed = Object.keys(DEFAULTS);
      const patch = Object.fromEntries(Object.entries(message.patch || {}).filter(([key]) => allowed.includes(key)));
      const normalized = normalizeState({ ...state, ...patch });
      Object.assign(state, normalized); saveState(patch); applyAll(); reply(true, 'تم حفظ الإعدادات.'); return false;
    }
    if (!state.enabled) { reply(false, 'فعّل الإضافة أولاً.'); return false; }
    if (message.action === 'set-speed') { setSpeed(message.speed); reply(!!currentVideo, currentVideo ? `تم ضبط السرعة ${state.speed}×` : 'المشغل غير جاهز.'); return false; }
    if (message.action === 'set-volume') {
      state.volume = Math.max(0, Math.min(1000, Number(message.volume) || 0)); state.volumeConfigured = true;
      applyVolume(); saveState({ volume: state.volume, volumeConfigured: true }); reply(!!currentVideo, 'تم ضبط الصوت.'); return false;
    }
    if (message.action === 'toggle-theater') { if (!playerRoot) { reply(false, 'افتح بثاً مباشراً أولاً.'); return false; } state.theater = !state.theater; applyLayout(); updateButtons(); syncControls(); saveState({ theater: state.theater }); reply(true, state.theater ? 'تم تفعيل وضع السينما.' : 'تم إيقاف وضع السينما.'); return false; }
    if (message.action === 'toggle-wide') { if (!playerRoot) { reply(false, 'افتح بثاً مباشراً أولاً.'); return false; } state.wide = !state.wide; applyLayout(); updateButtons(); syncControls(); saveState({ wide: state.wide }); reply(true, state.wide ? 'تم توسيع المشغل.' : 'تم إرجاع حجم المشغل.'); return false; }
    if (message.action === 'toggle-chat') { if (!currentVideo) { reply(false, 'افتح بثاً مباشراً أولاً.'); return false; } state.chatHidden = !state.chatHidden; applyChat(); if (state.wide) applyLayout(); updateButtons(); syncControls(); saveState({ chatHidden: state.chatHidden }); reply(true, state.chatHidden ? 'تم إخفاء الدردشة.' : 'تم إظهار الدردشة.'); return false; }
    if (message.action === 'toggle-focus') { if(!currentVideo){reply(false,'افتح بثاً مباشراً أولاً.');return false;} state.focusMode=!state.focusMode;applyFocusMode();updateButtons();syncControls();saveState({focusMode:state.focusMode});reply(true,state.focusMode?'تم تفعيل وضع التركيز.':'تم إيقاف وضع التركيز.');return false; }
    if (message.action === 'picture-in-picture') { requestPiP().then(result => reply(result.ok, result.message)); return true; }
    if (message.action === 'screenshot') { takeScreenshot().then(result => reply(result.ok, result.message)); return true; }
    if (message.action === 'open-multistream') { openMultiStream(); reply(true,'تم فتح مساحة المشاهدة المتعددة.'); return false; }
    if (message.action === 'add-bookmark') { const saved=addLiveBookmark(); reply(!!saved,saved?'تم حفظ اللحظة.':'تعذّر حفظ اللحظة.'); return false; }
    if (message.action === 'toggle-chat-freeze') { state.chatFrozen=!state.chatFrozen;applyChatFreeze();syncControls();saveState({chatFrozen:state.chatFrozen});reply(true,state.chatFrozen?'تم تجميد التمرير التلقائي.':'تم استئناف التمرير التلقائي.');return false; }
    if (message.action === 'open-chat-window') { openChatWindow();reply(!!chatWindowNode,'تم فتح نافذة الدردشة.');return false; }
    if (message.action === 'open-smart-tools') { bar?._buttons?.smartBtn?.click(); reply(!!bar?._buttons?.smartBtn, 'تم فتح الأدوات الذكية.'); return false; }
    if (message.action === 'reset') { resetSettings(); reply(true, 'تمت استعادة الإعدادات.'); return false; }
    reply(false, 'أمر غير معروف.'); return false;
  }

  function onMessage(message, sender, sendResponse) {
    if (!message || message.target !== 'KLE') return false;
    if (initialized) return processMessage(message, sender, sendResponse);
    initializationPromise.then(() => processMessage(message, sender, sendResponse));
    return true;
  }
  try { chrome.runtime.onMessage.addListener(onMessage); } catch { /* extension context unavailable */ }
  try {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      let shouldApply = false;
      const patch = {};
      for (const [key, change] of Object.entries(changes)) {
        if (key in DEFAULTS) patch[key] = change.newValue;
      }
      if (Object.keys(patch).length) { Object.assign(state, normalizeState({ ...state, ...patch })); shouldApply = true; }
      if (shouldApply) {
        if (state.enabled) { if (!host?.isConnected) mount(); else applyAll(); }
        else removeUI();
      }
    });
  } catch { /* storage event unavailable */ }

  function handleRouteChange() {
    const nextHref = location.href;
    if (nextHref === lastRouteHref) { if (state.enabled) scheduleMount(); return; }
    if (currentVideo && isVideoVod()) saveVodProgress(true);
    lastRouteHref = nextHref;
    clearLoop();
    if (state.enabled) {
      clearTimeout(routeFallbackTimer);
      scheduleMount();
      // KICK swaps the route first and its React player a little later.
      routeFallbackTimer = window.setTimeout(scheduleMount, 900);
      window.setTimeout(scheduleMount, 1900);
    } else if (!isSupportedWatchRoute()) removeUI();
  }

  function installRouteHooks() {
    try {
      // route-hook.js runs in the MAIN world and emits after page-router history
      // changes. These isolated-world listeners also cover browser back/forward;
      // the URL poll below remains a recovery fallback if KICK replaces its router.
      window.addEventListener('kle:page-route-change', handleRouteChange);
      window.addEventListener('popstate', handleRouteChange);
      window.addEventListener('hashchange', handleRouteChange);
      routeHooksInstalled = true;
    } catch { routeHooksInstalled = false; }
  }

  async function initialize() {
    Object.assign(state, await storageGet());
    lastRouteHref = location.href;
    installRouteHooks();
    initialized = true;
    if (state.enabled) mount();
    observer = new MutationObserver(records => {
      if (location.href !== lastRouteHref) handleRouteChange();
      if (records.some(mutationNeedsPlayerScan)) scheduleMount();
    });
    if (document.documentElement) observer.observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener('resize', () => { if (state.wide) applyLayout(); scheduleMount(); }, { passive: true });
    window.addEventListener('pagehide',()=>saveVodProgress(true));
    window.addEventListener('scroll', schedulePositionUpdate, { passive: true, capture: true });
    document.addEventListener('keydown', handleKeydown, true);
    document.addEventListener('wheel', handleWheel, { passive: false, capture: true });
    // Poll only as a recovery fallback when Kick replaces the player without
    // a detectable route mutation. Do not rerun mount every few seconds while
    // the same player is healthy: that can disturb the chat column in Wide mode.
    routePollInterval = window.setInterval(() => { if (location.href !== lastRouteHref) handleRouteChange(); }, 1200);
    scanInterval = window.setInterval(() => {
      if (!state.enabled || !isSupportedWatchRoute()) return;
      const playerLost = !currentVideo?.isConnected || !playerRoot?.isConnected ||
        !playerRoot.contains(currentVideo) || !host?.isConnected;
      if (playerLost) scheduleMount();
    }, 6500);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) scheduleMount(); });
  }

  initializationPromise = initialize().catch(() => { initialized = true; /* wait for next page mutation */ });
})();
