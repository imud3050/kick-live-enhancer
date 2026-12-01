const DEFAULTS = { enabled: true, speed: 1, volume: 100, volumeConfigured: false, focusMode:false };
const switchButton = document.getElementById('enabledSwitch');
const statusEl = document.getElementById('status');
const hintEl = document.getElementById('hint');
const stateTitle = document.querySelector('.state-copy strong');
const speedSelect = document.getElementById('defaultSpeed');
const volumeSlider = document.getElementById('defaultVolume');
const volumeOutput = document.getElementById('volumeOutput');
const recordStartButton = document.getElementById('recordStart');
const recordStopButton = document.getElementById('recordStop');
const recordBadge = document.getElementById('recordBadge');
const recordTimer = document.getElementById('recordTimer');
const recordSize = document.getElementById('recordSize');
const recordHint = document.getElementById('recordHint');
const doctorRunButton = document.getElementById('doctorRun');
const doctorResults = document.getElementById('doctorResults');
let state = { ...DEFAULTS };
let activeTab = null;
let recorderState = { status: 'idle' };
let recorderTick = null;

function setStatus(message, kind = '') {
  statusEl.textContent = message;
  statusEl.className = `status ${kind}`.trim();
}
function isKickUrl(url = '') {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && ['kick.com', 'www.kick.com'].includes(parsed.hostname);
  } catch { return false; }
}
function formatDuration(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h,m,s].map(value => String(value).padStart(2,'0')).join(':');
}
function formatBytes(bytes) {
  const value = Number(bytes) || 0;
  if (value < 1024) return `${value} B`;
  if (value < 1024*1024) return `${(value/1024).toFixed(1)} KB`;
  if (value < 1024*1024*1024) return `${(value/1024/1024).toFixed(1)} MB`;
  return `${(value/1024/1024/1024).toFixed(2)} GB`;
}
function renderRecorder(next = recorderState) {
  recorderState = { ...recorderState, ...(next || {}) };
  const status = recorderState.status || 'idle';
  const active = ['starting','recording','stopping'].includes(status);
  const saving = status === 'saving';
  recordStartButton.hidden = active || saving;
  recordStopButton.hidden = !active;
  recordStartButton.disabled = !isKickUrl(activeTab?.url);
  recordStopButton.disabled = status !== 'recording';
  recordBadge.className = `record-badge ${status}`;
  const labels = {
    idle: 'غير نشط', starting: 'جارٍ البدء', recording: 'يسجل الآن',
    stopping: 'جارٍ الإيقاف', saving: 'جارٍ الحفظ', saved: 'تم الحفظ', error: 'تعذّر التسجيل'
  };
  recordBadge.textContent = labels[status] || 'غير نشط';
  if (status === 'starting') recordTimer.textContent = 'تحقق';
  else if (recorderState.startedAt && active) recordTimer.textContent = formatDuration(Date.now() - recorderState.startedAt);
  else if (status === 'saved') recordTimer.textContent = 'اكتمل';
  else recordTimer.textContent = '00:00:00';
  const actualBytes = Number(recorderState.bytesRecorded || recorderState.fileSize || 0);
  const captureShape = recorderState.width && recorderState.height ? `${recorderState.width}×${recorderState.height}` : '';
  const captureAudio = recorderState.hasAudio ? 'صوت + صورة' : 'صورة فقط';
  recordSize.textContent = actualBytes > 0
    ? `${formatBytes(actualBytes)} · ${Number(recorderState.chunkCount)||0} أجزاء${captureShape ? ` · ${captureShape}` : ''} · ${captureAudio}`
    : (status === 'starting' ? 'في انتظار أول جزء فيديو فعلي…' : '');
  if (status === 'starting') {
    recordHint.textContent = 'يتم فتح مسار الالتقاط. لن يظهر التسجيل نشطاً حتى تصل بيانات فيديو فعلية من التبويب.';
  } else if (status === 'recording') {
    recordHint.textContent = `وصلت بيانات فعلية من: ${recorderState.tabTitle || 'تبويب Kick'}. ${captureShape ? `الدقة الملتقطة ${captureShape}. ` : ''}${recorderState.hasAudio ? 'الصوت والصورة قيد التسجيل.' : 'لم يُكتشف مسار صوت في التبويب.'} اضغط إيقاف وحفظ عند الانتهاء.`;
  } else if (status === 'saving') {
    recordHint.textContent = 'انتهى التسجيل. جارٍ حفظ ملف WebM في مجلد التنزيلات داخل KICK LIVE ENHANCER.';
  } else if (status === 'saved') {
    recordHint.textContent = `تم حفظ ${recorderState.filename || 'ملف WebM'} في مجلد التنزيلات داخل KICK LIVE ENHANCER. افتحه للتحقق من الصورة والصوت.`;
  } else if (status === 'error') {
    recordHint.textContent = recorderState.error || 'تعذر تسجيل التبويب. تحقق من أذونات المتصفح وحاول مرة أخرى.';
  } else {
    recordHint.textContent = isKickUrl(activeTab?.url)
      ? 'يسجل محتوى تبويب Kick الحالي مع صوته (المشغل والدردشة والعناصر الظاهرة). يستمر بعد إغلاق هذه النافذة، ويحفظ بصيغة WebM عند الإيقاف.'
      : 'افتح تبويب Kick الذي تريد تسجيله، ثم افتح نافذة الإضافة واضغط بدء التسجيل.';
  }
}
function render() {
  switchButton.setAttribute('aria-checked', String(state.enabled));
  stateTitle.textContent = state.enabled ? 'الإضافة مفعّلة' : 'الإضافة متوقفة';
  hintEl.textContent = state.enabled
    ? 'عند فتح بث مباشر أو تسجيل VOD سيظهر شريط التحكم أسفل المشغّل.'
    : 'الإضافة متوقفة مؤقتاً. شغّل المفتاح لإعادة أدوات التحكم.';
  speedSelect.value = String(state.speed ?? 1);
  volumeSlider.value = String(state.volume ?? 100);
  volumeOutput.textContent = Number(state.volume ?? 100) > 100 ? `${(Number(state.volume)/100).toFixed(1)}×` : `${state.volume ?? 100}%`;
}
async function save(patch) {
  state = { ...state, ...patch };
  render();
  await chrome.storage.local.set(patch);
  return state;
}
async function ensureContentScript(tab) {
  if (!tab?.id || !isKickUrl(tab.url)) return false;
  try {
    const response = await chrome.tabs.sendMessage(tab.id, { target: 'KLE', action: 'status' });
    if (response?.ready || response?.loaded) return true;
  } catch { /* Inject below when the tab was opened before installation. */ }
  try {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content.js'] });
    for (let attempt = 0; attempt < 12; attempt++) {
      await new Promise(resolve => setTimeout(resolve, 80));
      try {
        const ready = await chrome.tabs.sendMessage(tab.id, { target: 'KLE', action: 'status' });
        if (ready?.loaded) return true;
      } catch { /* retry while content script finishes initialization */ }
    }
    return false;
  } catch { return false; }
}
async function sendAction(action, extra = {}) {
  if (!activeTab?.id || !isKickUrl(activeTab.url)) {
    setStatus('افتح صفحة بث على Kick أولاً.', 'error');
    return;
  }
  const injected = await ensureContentScript(activeTab);
  if (!injected) {
    setStatus('تعذّر تشغيل الأدوات. حدّث صفحة Kick ثم أعد المحاولة.', 'error');
    return;
  }
  try {
    const result = await chrome.tabs.sendMessage(activeTab.id, { target: 'KLE', action, ...extra });
    if (result?.ok) setStatus(result.message || 'تم تنفيذ الأمر.', 'ready');
    else setStatus(result?.message || 'المشغل غير جاهز. افتح بثاً مباشراً.', 'error');
  } catch { setStatus('حدّث صفحة Kick ثم أعد المحاولة.', 'error'); }
}

async function runExtensionDoctor() {
  doctorRunButton.disabled = true;
  doctorRunButton.textContent = 'جارٍ الفحص…';
  doctorResults.textContent = 'يفحص حالة التفعيل والصفحة والمشغل والدردشة…';
  try {
    if (!activeTab?.id || !isKickUrl(activeTab.url)) throw new Error('افتح صفحة بث أو VOD على Kick ثم أعد الفحص.');
    const injected = await ensureContentScript(activeTab);
    if (!injected) throw new Error('لم يستطع المتصفح تشغيل سكريبت الإضافة في هذا التبويب.');
    const response = await chrome.tabs.sendMessage(activeTab.id, {target:'KLE', action:'extension-doctor'});
    if (!response?.ok || !response.report) throw new Error('لم يصل تقرير التشخيص من صفحة Kick.');
    const report = response.report;
    doctorResults.replaceChildren();
    for (const check of (report.checks || [])) {
      const row = document.createElement('div'); row.className = 'doctor-row';
      const name = document.createElement('b'); name.textContent = check.name;
      const detail = document.createElement('span'); detail.textContent = check.detail;
      const status = document.createElement('em'); status.className = check.status === 'pass' ? '' : check.status; status.textContent = check.status === 'pass' ? 'سليم' : check.status === 'fail' ? 'خلل' : 'يحتاج تحقق';
      row.append(name, detail, status); doctorResults.append(row);
    }
    const footer = document.createElement('div'); footer.textContent = `KLE ${report.version} · ${report.routeType} · ملفات القنوات: ${report.channelProfiles} · عرض الشريط: ${report.dock.width}px`;
    doctorResults.append(footer);
    setStatus(report.enabled ? (report.toolbarReady ? 'الفحص اكتمل: الإضافة والشريط يعملان في الصفحة الحالية.' : 'الفحص اكتمل: الإضافة مفعّلة لكن الشريط ينتظر مشغلاً صالحاً.') : 'الفحص اكتمل: الإضافة متوقفة.', report.enabled ? 'ready' : 'error');
  } catch (error) {
    doctorResults.textContent = error?.message || 'تعذر إكمال الفحص.';
    setStatus(doctorResults.textContent, 'error');
  } finally {
    doctorRunButton.disabled = false;
    doctorRunButton.textContent = 'فحص الآن';
  }
}

async function refreshRecorderState() {
  try {
    const response = await chrome.runtime.sendMessage({ target: 'KLE_RECORDER', action: 'get-state' });
    if (response?.state) renderRecorder(response.state);
  } catch { renderRecorder({ status: 'error', error: 'خدمة التسجيل غير متاحة. أعد تحميل الإضافة من صفحة Extensions.' }); }
}
async function startRecording() {
  if (!activeTab?.id || !isKickUrl(activeTab.url)) {
    renderRecorder({ status: 'error', error: 'افتح صفحة بث أو VOD على Kick أولاً.' });
    return;
  }

  // Request the capture stream ID immediately inside the user's button click.
  // Calling tabCapture later in the service worker, after async setup, can lose
  // Chrome's user-invocation context and produce a fake-looking start/failure.
  let captureIdPromise;
  try {
    captureIdPromise = chrome.tabCapture.getMediaStreamId({ targetTabId: activeTab.id });
  } catch (error) {
    renderRecorder({ status: 'error', error: error?.message || 'لم يسمح المتصفح بالتقاط هذا التبويب.' });
    return;
  }

  recordStartButton.disabled = true;
  renderRecorder({ status: 'starting', startedAt: Date.now(), tabTitle: activeTab.title });
  try {
    const streamId = await captureIdPromise;
    if (typeof streamId !== 'string' || !streamId) throw new Error('لم يُرجع المتصفح معرّف التقاط صالحاً. اضغط بدء التسجيل من نافذة الإضافة المفتوحة فوق تبويب Kick.');
    const result = await chrome.runtime.sendMessage({
      target: 'KLE_RECORDER', action: 'start',
      tabId: activeTab.id, tabTitle: activeTab.title || 'Kick', streamId
    });
    if (!result?.ok) {
      renderRecorder({ status: 'error', error: result?.message || 'تعذّر بدء التسجيل.' });
      return;
    }
    renderRecorder(result.state || { status: 'recording', startedAt: Date.now(), tabId: activeTab.id, tabTitle: activeTab.title });
    setStatus('بدأ تسجيل تبويب Kick.', 'ready');
  } catch (error) {
    renderRecorder({ status: 'error', error: error?.message || 'تعذّر بدء التسجيل.' });
  }
}
async function stopRecording() {
  recordStopButton.disabled = true;
  try {
    const result = await chrome.runtime.sendMessage({ target: 'KLE_RECORDER', action: 'stop' });
    if (!result?.ok) {
      renderRecorder({ status: 'error', error: result?.message || 'تعذّر إيقاف التسجيل.' });
      return;
    }
    renderRecorder({ status: 'saving' });
    setStatus('تم إيقاف التسجيل، جارٍ حفظ الملف.', 'ready');
  } catch (error) {
    renderRecorder({ status: 'error', error: error?.message || 'تعذّر إيقاف التسجيل.' });
  }
}

async function init() {
  try { state = { ...DEFAULTS, ...(await chrome.storage.local.get(DEFAULTS)) }; }
  catch { state = { ...DEFAULTS }; }
  render();
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  activeTab = tabs?.[0] || null;
  await refreshRecorderState();
  if (!isKickUrl(activeTab?.url)) {
    setStatus('افتح صفحة بث على Kick لاستخدام أدوات التحكم. ويمكن إيقاف تسجيل نشط من هذه النافذة.', '');
  } else {
    const injected = await ensureContentScript(activeTab);
    if (!injected) setStatus('تعذّر الاتصال بالصفحة. أعد تحميل Kick.', 'error');
    else {
      try {
        const result = await chrome.tabs.sendMessage(activeTab.id, { target: 'KLE', action: 'status' });
        setStatus(result?.ready ? 'شريط التحكم جاهز أسفل المشغّل.' : 'افتح بثاً مباشراً أو تسجيل VOD لإظهار الشريط.', result?.ready ? 'ready' : '');
      } catch { setStatus('حدّث صفحة Kick لتفعيل الإضافة.', 'error'); }
    }
  }
  recorderTick = setInterval(() => {
    if (recorderState.status === 'recording' && recorderState.startedAt) {
      recordTimer.textContent = formatDuration(Date.now() - recorderState.startedAt);
    }
  }, 1000);
}

switchButton.addEventListener('click', async () => {
  const next = !state.enabled;
  try { await save({ enabled: next }); await sendAction('set-enabled', { enabled: next }); }
  catch { setStatus('تعذّر حفظ الإعدادات.', 'error'); }
});
speedSelect.addEventListener('change', async () => {
  const speed = Number(speedSelect.value);
  await save({ speed });
  await sendAction('set-speed', { speed });
});
volumeSlider.addEventListener('input', async () => {
  const volume = Number(volumeSlider.value);
  volumeOutput.textContent = volume > 100 ? `${(volume/100).toFixed(1)}×` : `${volume}%`;
  state.volume = volume;
});
volumeSlider.addEventListener('change', async () => {
  await save({ volume: state.volume, volumeConfigured: true });
  await sendAction('set-volume', { volume: state.volume });
});
document.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => sendAction(button.dataset.action)));
doctorRunButton.addEventListener('click', runExtensionDoctor);
recordStartButton.addEventListener('click', startRecording);
recordStopButton.addEventListener('click', stopRecording);
chrome.runtime.onMessage.addListener(message => {
  if (message?.target === 'KLE_RECORDER_UI' && message.action === 'state') renderRecorder(message.state);
});
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.enabled) { state.enabled = changes.enabled.newValue !== false; render(); }
  if (area === 'session' && changes.kleRecorderState?.newValue) renderRecorder(changes.kleRecorderState.newValue);
});
window.addEventListener('unload', () => { if (recorderTick) clearInterval(recorderTick); });
init();
