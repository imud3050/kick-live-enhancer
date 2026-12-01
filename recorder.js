let mediaStream = null;
let recorder = null;
let audioContext = null;
let writable = null;
let fileHandle = null;
let tempName = '';
let finalFilename = '';
let writeChain = Promise.resolve();
let stopRequested = false;
let startedAt = 0;
let objectUrl = '';
let recordingFailure = '';
let totalBytes = 0;
let chunkCount = 0;
let captureInfo = { width: 0, height: 0, hasAudio: false, mimeType: '' };
let firstChunkResolve = null;
let firstChunkReject = null;
let stopResolve = null;
let stopPromise = null;
let finalizePromise = null;
let startOperation = null;

function chooseRecorderMimeType() {
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp8',
    'video/webm'
  ];
  return candidates.find(type => MediaRecorder.isTypeSupported(type)) || '';
}

async function cleanupTracks() {
  if (mediaStream) {
    for (const track of mediaStream.getTracks()) {
      try { track.stop(); } catch {}
    }
  }
  mediaStream = null;
  if (audioContext) {
    try { await audioContext.close(); } catch {}
  }
  audioContext = null;
  recorder = null;
  stopRequested = false;
  firstChunkResolve = null;
  firstChunkReject = null;
  stopResolve = null;
  stopPromise = null;
  finalizePromise = null;
}

async function sendBackground(action, payload = {}) {
  try {
    return await chrome.runtime.sendMessage({ target: 'KLE_BACKGROUND', action, ...payload });
  } catch {
    return null;
  }
}

function makeFirstChunkPromise(timeoutMs = 12000) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      firstChunkResolve = null;
      firstChunkReject = null;
      reject(new Error('لم يصل أي جزء فيديو مسجل من تبويب Kick خلال 12 ثانية. لم يتم تأكيد التسجيل.'));
    }, timeoutMs);
    firstChunkResolve = value => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      firstChunkResolve = null;
      firstChunkReject = null;
      resolve(value);
    };
    firstChunkReject = error => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      firstChunkResolve = null;
      firstChunkReject = null;
      reject(error);
    };
  });
}

async function startRecordingInternal(message) {
  if (recorder && recorder.state !== 'inactive') {
    return { ok: false, message: 'التسجيل يعمل بالفعل.' };
  }
  if (!navigator.storage?.getDirectory) {
    return { ok: false, message: 'التخزين المحلي للملفات غير متاح في هذا المتصفح. استخدم Chrome أو Edge حديثاً.' };
  }

  totalBytes = 0;
  chunkCount = 0;
  writeChain = Promise.resolve();
  recordingFailure = '';
  tempName = '';
  finalFilename = '';
  fileHandle = null;
  writable = null;
  objectUrl = '';
  captureInfo = { width: 0, height: 0, hasAudio: false, mimeType: '' };

  try {
    const constraints = {
      audio: { mandatory: { chromeMediaSource: 'tab', chromeMediaSourceId: message.streamId } },
      video: { mandatory: { chromeMediaSource: 'tab', chromeMediaSourceId: message.streamId } }
    };
    mediaStream = await navigator.mediaDevices.getUserMedia(constraints);

    const videoTrack = mediaStream.getVideoTracks()[0];
    if (!videoTrack || videoTrack.readyState !== 'live') throw new Error('لم يصل مسار فيديو حي من التبويب.');
    const audioTrack = mediaStream.getAudioTracks()[0] || null;
    captureInfo.hasAudio = !!audioTrack;

    // Tab capture silences the tab by default. Route captured sound back to the
    // speakers while MediaRecorder records the same stream.
    if (audioTrack) {
      audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(new MediaStream([audioTrack]));
      source.connect(audioContext.destination);
      try { await audioContext.resume(); } catch {
        throw new Error('تعذّر إعادة صوت Kick إلى السماعات. لم يبدأ التسجيل حتى لا يصبح البث صامتاً.');
      }
      if (audioContext.state !== 'running') {
        throw new Error('لم يتمكن المتصفح من تشغيل صوت البث أثناء التسجيل.');
      }
    }

    const root = await navigator.storage.getDirectory();
    tempName = `kle-recording-${Date.now()}.webm`;
    fileHandle = await root.getFileHandle(tempName, { create: true });
    writable = await fileHandle.createWritable();
    finalFilename = String(message.filename || `KICK_Recording_${Date.now()}.webm`)
      .replace(/[\\/:*?"<>|]+/g, '_').slice(0, 150);

    const settings = videoTrack.getSettings?.() || {};
    captureInfo.width = Number(settings.width) || 0;
    captureInfo.height = Number(settings.height) || 0;
    const pixels = captureInfo.width * captureInfo.height;
    const videoBitrate = pixels >= 3840 * 2160 ? 16000000 : pixels >= 1920 * 1080 ? 9000000 : 5000000;
    const options = { videoBitsPerSecond: videoBitrate, audioBitsPerSecond: 160000 };
    const mimeType = chooseRecorderMimeType();
    if (mimeType) options.mimeType = mimeType;

    recorder = new MediaRecorder(mediaStream, options);
    captureInfo.mimeType = recorder.mimeType || mimeType || 'video/webm';
    stopPromise = new Promise(resolve => { stopResolve = resolve; });

    recorder.ondataavailable = event => {
      if (!event.data || !event.data.size || !writable) return;
      const chunk = event.data;
      totalBytes += chunk.size;
      chunkCount += 1;
      writeChain = writeChain.then(() => writable ? writable.write(chunk) : undefined).catch(error => {
        recordingFailure = `فشل حفظ بيانات التسجيل: ${error?.message || error}`;
        if (recorder && recorder.state !== 'inactive' && !stopRequested) {
          stopRequested = true;
          try { recorder.stop(); } catch {}
        }
        throw error;
      });
      if (firstChunkResolve) firstChunkResolve({ size: chunk.size, count: chunkCount });
      // Report real encoded bytes; the popup must not show a fake recording
      // state based on a timer alone.
      void sendBackground('recording-progress', {
        bytesRecorded: totalBytes,
        chunkCount,
        width: captureInfo.width,
        height: captureInfo.height,
        hasAudio: captureInfo.hasAudio,
        mimeType: captureInfo.mimeType,
        lastChunkAt: Date.now()
      });
    };
    recorder.onerror = event => {
      recordingFailure = event?.error?.message || 'حدث خطأ في MediaRecorder.';
      firstChunkReject?.(new Error(recordingFailure));
      if (recorder && recorder.state !== 'inactive' && !stopRequested) {
        stopRequested = true;
        try { recorder.stop(); } catch {}
      }
    };
    recorder.onstop = () => {
      // If the user stops before the encoder emits its first chunk, unblock
      // startRecording immediately instead of waiting for the 12-second timer.
      if (chunkCount === 0) firstChunkReject?.(new Error('أُوقف التسجيل قبل وصول أول جزء فيديو. لم يتم إنشاء تسجيل.'));
      // cleanupTracks() clears the shared stopResolve reference. Capture the
      // resolver before finalization so startup-error cleanup can await stop.
      const resolveStop = stopResolve;
      finalizePromise = finalizeRecording().finally(() => resolveStop?.());
    };

    startedAt = Date.now();
    stopRequested = false;
    const firstChunkPromise = makeFirstChunkPromise(12000);
    recorder.start(1000);

    // A timer/status change alone is not success. Wait until the encoder has
    // emitted an actual non-empty media chunk and that chunk has been written.
    await firstChunkPromise;
    await writeChain;
    if (totalBytes <= 0 || chunkCount < 1) throw new Error('لم ينتج المشغل بيانات فيديو فعلية.');
    const freshSettings = videoTrack.getSettings?.() || {};
    captureInfo.width = Number(freshSettings.width) || captureInfo.width;
    captureInfo.height = Number(freshSettings.height) || captureInfo.height;
    if (captureInfo.width <= 0 || captureInfo.height <= 0) {
      throw new Error('وصلت بيانات تسجيل لكن تعذّر تأكيد أبعاد الفيديو. لم يتم اعتماد التسجيل.');
    }

    return {
      ok: true,
      width: captureInfo.width,
      height: captureInfo.height,
      hasAudio: captureInfo.hasAudio,
      bytesRecorded: totalBytes,
      chunkCount,
      mimeType: captureInfo.mimeType,
      message: 'وصلت بيانات صوت/صورة فعلية وبدأ التسجيل.'
    };
  } catch (error) {
    recordingFailure = error?.message || 'تعذّر بدء التسجيل.';
    firstChunkReject?.(new Error(recordingFailure));
    if (recorder && recorder.state !== 'inactive') {
      stopRequested = true;
      try { recorder.stop(); } catch {}
      try { await Promise.race([stopPromise, new Promise(resolve => setTimeout(resolve, 5000))]); } catch {}
    } else {
      try { await writable?.abort(); } catch {}
      writable = null;
      await cleanupTracks();
    }
    try { await writeChain; } catch {}
    try { writable?.abort(); } catch {}
    writable = null;
    if (tempName) {
      try { const root = await navigator.storage.getDirectory(); await root.removeEntry(tempName); } catch {}
    }
    fileHandle = null; tempName = ''; finalFilename = '';
    return { ok: false, message: recordingFailure };
  }
}

function startRecording(message) {
  if (startOperation) {
    return Promise.resolve({ ok: false, message: 'طلب بدء التسجيل قيد التنفيذ بالفعل.' });
  }
  const operation = startRecordingInternal(message);
  startOperation = operation;
  operation.then(
    () => { if (startOperation === operation) startOperation = null; },
    () => { if (startOperation === operation) startOperation = null; }
  );
  return operation;
}

async function finalizeRecording() {
  try {
    if (recordingFailure) throw new Error(recordingFailure);
    await writeChain;
    await writable?.close();
    writable = null;
    if (!fileHandle) throw new Error('ملف التسجيل غير موجود.');
    const file = await fileHandle.getFile();
    if (!file.size || file.size < 256) throw new Error('ملف التسجيل فارغ أو لا يحتوي بيانات كافية.');
    const header = new Uint8Array(await file.slice(0, 4).arrayBuffer());
    if (header.length !== 4 || header[0] !== 0x1a || header[1] !== 0x45 || header[2] !== 0xdf || header[3] !== 0xa3) {
      throw new Error('الملف الناتج ليس WebM صالحاً؛ أُلغي الحفظ حتى لا تحصل على تسجيل وهمي.');
    }
    objectUrl = URL.createObjectURL(file);
    const delivered = await sendBackground('recording-ready', {
      url: objectUrl,
      filename: finalFilename,
      tempName,
      fileSize: file.size,
      chunkCount,
      durationMs: Math.max(0, Date.now() - startedAt),
      width: captureInfo.width,
      height: captureInfo.height,
      hasAudio: captureInfo.hasAudio,
      mimeType: captureInfo.mimeType
    });
    if (!delivered?.ok) throw new Error(delivered?.message || 'تعذر تسليم ملف WebM إلى خدمة التنزيل. لم يتم تأكيد الحفظ.');
  } catch (error) {
    try { await writable?.abort(); } catch {}
    writable = null;
    if (tempName) {
      try { const root = await navigator.storage.getDirectory(); await root.removeEntry(tempName); } catch {}
    }
    await sendBackground('recording-error', { message: error?.message || 'تعذر تجهيز ملف تسجيل صالح.' });
  } finally {
    await cleanupTracks();
  }
}

async function stopRecording() {
  // A stop click can arrive while getUserMedia, OPFS setup or the encoder's
  // first chunk is still pending. Wait for startup to settle before deciding
  // whether there is a real MediaRecorder to stop; otherwise a quick click
  // could leave a recording running after the UI reported a failure.
  if (startOperation) {
    const startResult = await startOperation;
    if (!startResult?.ok) {
      return { ok: false, message: startResult?.message || 'لم يبدأ التسجيل، لذلك لا يوجد تسجيل لإيقافه.' };
    }
  }
  if (!recorder || recorder.state === 'inactive') {
    return { ok: false, message: 'لا يوجد تسجيل نشط لإيقافه.' };
  }
  if (stopRequested) return { ok: true, message: 'جارٍ إنهاء التسجيل.' };
  stopRequested = true;
  try {
    recorder.requestData?.();
    recorder.stop();
    return { ok: true, message: 'تم طلب إيقاف التسجيل. يجري التحقق من ملف WebM ثم حفظه.' };
  } catch (error) {
    return { ok: false, message: error?.message || 'تعذر إيقاف التسجيل.' };
  }
}

async function cleanupRecording(message) {
  if (message.tempName) {
    try {
      const root = await navigator.storage.getDirectory();
      await root.removeEntry(message.tempName);
    } catch { /* The temporary file may already have been removed. */ }
  }
  if (objectUrl) {
    try { URL.revokeObjectURL(objectUrl); } catch {}
  }
  objectUrl = '';
  recordingFailure = '';
  fileHandle = null;
  tempName = '';
  finalFilename = '';
  return { ok: true };
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.target !== 'KLE_OFFSCREEN') return false;
  if (message.action === 'start-recording') {
    startRecording(message).then(sendResponse).catch(error => sendResponse({ ok: false, message: error?.message || 'خطأ في بدء التسجيل.' }));
    return true;
  }
  if (message.action === 'stop-recording') {
    stopRecording().then(sendResponse).catch(error => sendResponse({ ok: false, message: error?.message || 'خطأ في إيقاف التسجيل.' }));
    return true;
  }
  if (message.action === 'cleanup-recording') {
    cleanupRecording(message).then(sendResponse).catch(error => sendResponse({ ok: false, message: error?.message || 'تعذر حذف الملف المؤقت.' }));
    return true;
  }
  return false;
});
