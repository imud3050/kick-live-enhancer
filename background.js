const RECORDER_STATE_KEY = 'kleRecorderState';
const OFFSCREEN_PATH = 'recorder.html';
let offscreenCreating = null;

const idleState = {
  status: 'idle',
  tabId: null,
  startedAt: null,
  tabTitle: '',
  filename: '',
  downloadId: null,
  error: '',
  bytesRecorded: 0,
  chunkCount: 0,
  width: 0,
  height: 0,
  hasAudio: false,
  mimeType: ''
};

async function getRecorderState() {
  try {
    const result = await chrome.storage.session.get(RECORDER_STATE_KEY);
    return { ...idleState, ...(result[RECORDER_STATE_KEY] || {}) };
  } catch {
    return { ...idleState };
  }
}

async function setRecorderState(patch) {
  const next = { ...(await getRecorderState()), ...patch };
  await chrome.storage.session.set({ [RECORDER_STATE_KEY]: next });
  await notifyRecorderState(next);
  return next;
}

async function notifyRecorderState(state) {
  try {
    await chrome.runtime.sendMessage({ target: 'KLE_RECORDER_UI', action: 'state', state });
  } catch { /* The popup may be closed. State is persisted in storage.session. */ }
}

async function ensureOffscreenDocument() {
  const url = chrome.runtime.getURL(OFFSCREEN_PATH);
  const contexts = await chrome.runtime.getContexts({
    contextTypes: ['OFFSCREEN_DOCUMENT'],
    documentUrls: [url]
  });
  if (contexts.length) return;
  if (!offscreenCreating) {
    offscreenCreating = chrome.offscreen.createDocument({
      url: OFFSCREEN_PATH,
      reasons: ['USER_MEDIA', 'BLOBS'],
      justification: 'Capture the user-selected Kick tab, keep audio audible, record it locally, and prepare a downloadable video file.'
    });
  }
  try { await offscreenCreating; }
  finally { offscreenCreating = null; }
}

async function setActionBadge(text, color = '#e53935') {
  try {
    await chrome.action.setBadgeText({ text });
    if (text) await chrome.action.setBadgeBackgroundColor({ color });
  } catch { /* Badge APIs may be unavailable in some managed browsers. */ }
}

function isKickUrl(url = '') {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && (parsed.hostname === 'kick.com' || parsed.hostname === 'www.kick.com');
  } catch { return false; }
}

function safeName(value) {
  return String(value || 'Kick')
    .replace(/https?:\/\//gi, '')
    .replace(/[^\p{L}\p{N}._ -]+/gu, '')
    .trim()
    .replace(/[ ._-]+/g, '_')
    .slice(0, 64) || 'Kick';
}

async function startRecording(message) {
  const current = await getRecorderState();
  if (['starting', 'recording', 'stopping', 'saving'].includes(current.status)) {
    if (current.tabId === message.tabId) return { ok: false, message: 'التسجيل يعمل بالفعل على هذا التبويب.' };
    return { ok: false, message: 'يوجد تسجيل آخر يعمل. أوقفه أولاً.' };
  }

  const tab = await chrome.tabs.get(message.tabId);
  if (!tab?.id || !isKickUrl(tab.url)) {
    return { ok: false, message: 'افتح بثاً أو تسجيل VOD على Kick في التبويب النشط.' };
  }
  const activeTabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (activeTabs?.[0]?.id !== tab.id) {
    return { ok: false, message: 'افتح تبويب Kick المطلوب ثم اضغط بدء التسجيل من أيقونة الإضافة.' };
  }

  await setRecorderState({
    status: 'starting', tabId: tab.id, startedAt: Date.now(),
    tabTitle: String(message.tabTitle || tab.title || 'Kick').slice(0, 120),
    filename: '', downloadId: null, error: '', bytesRecorded: 0, chunkCount: 0, width: 0, height: 0, hasAudio: false, mimeType: ''
  });

  try {
    // The popup requests tabCapture.getMediaStreamId synchronously in the
    // user's click handler and passes the ID here. This avoids losing the
    // user-invocation context after asynchronous background setup.
    const streamId = String(message.streamId || '');
    if (!streamId) throw new Error('لم يصل معرّف التقاط التبويب من نافذة الإضافة. افتح نافذة الإضافة واضغط بدء التسجيل من جديد.');
    await ensureOffscreenDocument();

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `KICK_${safeName(message.tabTitle || tab.title)}_${timestamp}.webm`;

    const response = await chrome.runtime.sendMessage({
      target: 'KLE_OFFSCREEN',
      action: 'start-recording',
      streamId,
      filename,
      tabId: tab.id,
      tabTitle: String(message.tabTitle || tab.title || 'Kick').slice(0, 120)
    });

    if (!response?.ok) throw new Error(response?.message || 'لم يتمكن مسجل التبويب من بدء التسجيل.');

    const stateBeforeReady = await getRecorderState();
    const preservedStatus = ['stopping', 'saving', 'saved', 'error'].includes(stateBeforeReady.status)
      ? stateBeforeReady.status
      : 'recording';
    const state = await setRecorderState({
      status: preservedStatus,
      filename: stateBeforeReady.filename || filename,
      error: preservedStatus === 'error' ? (stateBeforeReady.error || 'حدث خطأ أثناء بدء التسجيل.') : '',
      bytesRecorded: Number(response.bytesRecorded) || 0,
      chunkCount: Number(response.chunkCount) || 0,
      width: Number(response.width) || 0,
      height: Number(response.height) || 0,
      hasAudio: !!response.hasAudio,
      mimeType: response.mimeType || ''
    });
    if (preservedStatus === 'recording') await setActionBadge('REC', '#e53935');
    return { ok: true, message: preservedStatus === 'recording'
      ? 'بدأ تسجيل تبويب Kick. سيستمر حتى تضغط إيقاف التسجيل.'
      : 'اكتمل بدء التسجيل ويجري إيقافه بناءً على طلبك.', state };
  } catch (error) {
    const messageText = error?.message || 'حدث خطأ غير معروف أثناء بدء التسجيل.';
    try { await chrome.offscreen.closeDocument(); } catch { /* It may not have been created. */ }
    await setRecorderState({ ...idleState, status: 'error', error: messageText });
    await setActionBadge('ERR', '#b3261e');
    return { ok: false, message: `تعذّر بدء التسجيل: ${messageText}` };
  }
}

async function stopRecording() {
  const current = await getRecorderState();
  if (!['recording', 'starting'].includes(current.status)) {
    return { ok: false, message: 'لا يوجد تسجيل نشط لإيقافه.' };
  }
  await setRecorderState({ status: 'stopping' });
  try {
    const response = await chrome.runtime.sendMessage({ target: 'KLE_OFFSCREEN', action: 'stop-recording' });
    if (!response?.ok) throw new Error(response?.message || 'تعذّر إيقاف التسجيل.');
    await setActionBadge('SAVE', '#b7791f');
    return { ok: true, message: 'تم إيقاف التسجيل. جارٍ تجهيز الملف للحفظ.' };
  } catch (error) {
    await setRecorderState({ status: 'error', error: error?.message || 'تعذّر إيقاف التسجيل.' });
    await setActionBadge('ERR', '#b3261e');
    return { ok: false, message: `تعذّر إيقاف التسجيل: ${error?.message || 'خطأ غير معروف'}` };
  }
}

async function handleRecorderMessage(message, sender) {
  if (!message || message.target !== 'KLE_RECORDER') return null;
  if (sender?.url !== chrome.runtime.getURL('popup.html')) return { ok: false, message: 'يجب تشغيل التسجيل من نافذة الإضافة.' };

  if (message.action === 'get-state') {
    return { ok: true, state: await getRecorderState() };
  }

  if (message.action === 'start') {
    if (!Number.isInteger(message.tabId)) return { ok: false, message: 'لم يتم تحديد تبويب Kick.' };
    return startRecording(message);
  }

  if (message.action === 'stop') return stopRecording();

  return { ok: false, message: 'أمر تسجيل غير معروف.' };
}

async function handleOffscreenMessage(message, sender) {
  if (!message || message.target !== 'KLE_BACKGROUND') return false;
  const expectedUrl = chrome.runtime.getURL(OFFSCREEN_PATH);
  if (sender?.url !== expectedUrl) return false;


  if (message.action === 'recording-progress') {
    const current = await getRecorderState();
    if (!['starting', 'recording'].includes(current.status)) return false;
    await setRecorderState({
      status: 'recording',
      bytesRecorded: Number(message.bytesRecorded) || current.bytesRecorded || 0,
      chunkCount: Number(message.chunkCount) || current.chunkCount || 0,
      width: Number(message.width) || current.width || 0,
      height: Number(message.height) || current.height || 0,
      hasAudio: !!message.hasAudio,
      mimeType: String(message.mimeType || current.mimeType || ''),
      lastChunkAt: Number(message.lastChunkAt) || Date.now()
    });
    return true;
  }

  if (message.action === 'recording-ready') {
    const current = await getRecorderState();
    const expectedBlobPrefix = `blob:${chrome.runtime.getURL('')}`;
    const validUrl = typeof message.url === 'string' && message.url.startsWith(expectedBlobPrefix);
    const validFile = Number(message.fileSize) >= 256 && Number(message.chunkCount) >= 1 &&
      String(message.mimeType || '').toLowerCase().includes('webm') && validUrl;
    if (!validFile) {
      await setRecorderState({ status: 'error', error: 'تم رفض الملف: بيانات التسجيل أو رابط الحفظ غير صالح.' });
      await setActionBadge('ERR', '#b3261e');
      try { await chrome.runtime.sendMessage({ target: 'KLE_OFFSCREEN', action: 'cleanup-recording', tempName: message.tempName }); } catch {}
      return false;
    }

    await setRecorderState({
      status: 'saving', filename: message.filename || current.filename,
      fileSize: Number(message.fileSize) || 0,
      bytesRecorded: Number(message.fileSize) || 0,
      chunkCount: Number(message.chunkCount) || current.chunkCount || 0,
      durationMs: Number(message.durationMs) || 0,
      width: Number(message.width) || current.width || 0,
      height: Number(message.height) || current.height || 0,
      hasAudio: !!message.hasAudio,
      mimeType: message.mimeType || current.mimeType || '', error: ''
    });
    await setActionBadge('SAVE', '#b7791f');
    try {
      const downloadId = await chrome.downloads.download({
        url: message.url,
        filename: `KICK LIVE ENHANCER/${message.filename || current.filename || 'KICK_Recording.webm'}`,
        conflictAction: 'uniquify',
        saveAs: false
      });
      await chrome.storage.session.set({ kleRecorderPendingDownload: { downloadId, filename: message.tempName, url: message.url } });
      await notifyRecorderState({ ...(await getRecorderState()), status: 'saving', downloadId });

      // A very short recording can finish downloading before the pending id is
      // persisted and before downloads.onChanged runs. Check the current state
      // immediately after persisting to avoid leaving the UI stuck on Saving.
      const items = await chrome.downloads.search({ id: downloadId });
      const item = items?.[0];
      if (item?.state === 'complete' || item?.state === 'interrupted') {
        await settlePendingDownload(downloadId, item.state);
      }
      return true;
    } catch (error) {
      try { await chrome.runtime.sendMessage({ target: 'KLE_OFFSCREEN', action: 'cleanup-recording', tempName: message.tempName }); } catch {}
      try { await chrome.offscreen.closeDocument(); } catch {}
      await setRecorderState({ status: 'error', error: `تكوّن ملف التسجيل لكن تعذّر تنزيله: ${error?.message || 'خطأ تنزيل'}` });
      await setActionBadge('ERR', '#b3261e');
      return false;
    }
  }

  if (message.action === 'recording-error') {
    await setRecorderState({ status: 'error', error: String(message.message || 'حدث خطأ أثناء التسجيل.') });
    await setActionBadge('ERR', '#b3261e');
    return true;
  }

  return false;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.target === 'KLE_RECORDER') {
    handleRecorderMessage(message, sender)
      .then(result => sendResponse(result || { ok: false, message: 'لم تتم معالجة أمر التسجيل.' }))
      .catch(error => sendResponse({ ok: false, message: error?.message || 'حدث خطأ.' }));
    return true;
  }

  if (message?.target === 'KLE_BACKGROUND') {
    handleOffscreenMessage(message, sender)
      .then(ok => sendResponse({ ok: !!ok }))
      .catch(error => sendResponse({ ok: false, message: error?.message || 'حدث خطأ.' }));
    return true;
  }

  if (message?.target === 'KLE' && message.action === 'stream-returned') {
    const sourceUrl = String(sender?.url || sender?.tab?.url || '');
    if (!isKickUrl(sourceUrl)) return false;
    const channel = String(message.channel || 'قناة Kick').slice(0, 80);
    const seconds = Math.max(1, Math.round((Number(message.durationMs) || 0) / 1000));
    chrome.notifications.create(`kle-return-${Date.now()}`, {
      type: 'basic', iconUrl: 'icons/icon128.png',
      title: `عاد البث المباشر: ${channel}`,
      message: `عاد البث بعد انقطاع استمر نحو ${seconds} ثانية.`, priority: 1
    });
    return false;
  }
  return false;
});

async function settlePendingDownload(downloadId, outcome) {
  const stored = await chrome.storage.session.get('kleRecorderPendingDownload');
  const pending = stored.kleRecorderPendingDownload;
  if (!pending || pending.downloadId !== downloadId) return;
  // Remove first so a racing onChanged event and the post-download search
  // cannot finalize the same item twice.
  await chrome.storage.session.remove('kleRecorderPendingDownload');
  if (outcome === 'complete') {
    try {
      await chrome.runtime.sendMessage({ target: 'KLE_OFFSCREEN', action: 'cleanup-recording', tempName: pending.filename });
      await chrome.offscreen.closeDocument();
    } catch { /* Offscreen may already be gone. */ }
    const current = await getRecorderState();
    await setRecorderState({
      ...idleState, status: 'saved', error: '', lastSavedAt: Date.now(),
      filename: current.filename, fileSize: current.fileSize,
      durationMs: current.durationMs, width: current.width,
      height: current.height, hasAudio: current.hasAudio
    });
    await setActionBadge('');
    try {
      chrome.notifications.create(`kle-recorded-${Date.now()}`, {
        type: 'basic', iconUrl: 'icons/icon128.png',
        title: 'اكتمل تسجيل Kick',
        message: 'تم حفظ ملف WebM. افتح التنزيلات للتحقق منه وتشغيله.', priority: 1
      });
    } catch { /* Notifications are optional. */ }
  } else {
    try { await chrome.runtime.sendMessage({ target: 'KLE_OFFSCREEN', action: 'cleanup-recording', tempName: pending.filename }); } catch {}
    try { await chrome.offscreen.closeDocument(); } catch {}
    await setRecorderState({ status: 'error', error: 'تعذر تنزيل ملف التسجيل. تحقق من مساحة القرص ومجلد التنزيلات.' });
    await setActionBadge('ERR', '#b3261e');
  }
}

chrome.downloads.onChanged.addListener(async delta => {
  if (!delta.state || !['complete', 'interrupted'].includes(delta.state.current)) return;
  await settlePendingDownload(delta.id, delta.state.current);
});

chrome.tabs.onRemoved.addListener(async tabId => {
  const current = await getRecorderState();
  if (current.tabId === tabId && ['starting', 'recording'].includes(current.status)) {
    try { await chrome.runtime.sendMessage({ target: 'KLE_OFFSCREEN', action: 'stop-recording' }); } catch {}
  }
});


chrome.tabs.onUpdated.addListener(async (tabId, changeInfo) => {
  if (!changeInfo.url || isKickUrl(changeInfo.url)) return;
  const current = await getRecorderState();
  if (current.tabId === tabId && ['starting', 'recording'].includes(current.status)) {
    try { await chrome.runtime.sendMessage({ target: 'KLE_OFFSCREEN', action: 'stop-recording' }); } catch {}
  }
});
