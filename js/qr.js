/* ==========================================================================
   DEAR FIRST v3 — Real Camera & Live QR Code Scanner Engine
   Uses navigator.mediaDevices.getUserMedia + native BarcodeDetector / jsQR
   ========================================================================== */

(function (window) {
  let stream = null;
  let videoEl = null;
  let rafId = null;
  let isScanning = false;
  let isFlashOn = false;
  let facingMode = 'environment';
  let lastDecoded = '';
  let lastDecodedAt = 0;
  let scanWarmupUntil = 0;
  let pendingCode = '';
  let pendingSince = 0;
  let pendingLastSeen = 0;
  const FOCUS_WARMUP_MS = 700;
  const FOCUS_LOCK_MS = 600;
  const FOCUS_GRACE_MS = 380;
  let onResultCallback = null;
  let onStateChangeCallback = null;
  let canvas = null;
  let ctx = null;
  let nativeDetector = null;

  if ('BarcodeDetector' in window) {
    try {
      nativeDetector = new window.BarcodeDetector({ formats: ['qr_code'] });
    } catch (e) {
      nativeDetector = null;
    }
  }

  function emitState(status, message) {
    if (typeof onStateChangeCallback === 'function') {
      onStateChangeCallback(status, message);
    }
  }

  async function start(targetVideoEl, { onResult, onStateChange } = {}) {
    stop();
    videoEl = targetVideoEl;
    onResultCallback = onResult;
    onStateChangeCallback = onStateChange;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      emitState('unsupported', '이 브라우저에서는 카메라 접근이 지원되지 않아요. 아래에서 QR 사진 스캔이나 코드 입력을 이용해 주세요.');
      return false;
    }

    emitState('starting', '카메라 연결 중...');

    const constraintsList = [
      {
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          focusMode: { ideal: 'continuous' }
        },
        audio: false
      },
      { video: { facingMode: { ideal: facingMode }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
      { video: { facingMode: 'user' }, audio: false },
      { video: true, audio: false }
    ];

    let acquired = null;
    let lastError = null;

    for (const constraints of constraintsList) {
      try {
        acquired = await navigator.mediaDevices.getUserMedia(constraints);
        break;
      } catch (err) {
        lastError = err;
      }
    }

    if (!acquired) {
      const msg = lastError && lastError.name === 'NotAllowedError'
        ? '카메라 권한이 거부되었어요. 브라우저 설정에서 허용하거나 아래 코드 입력/사진 스캔을 이용해 주세요.'
        : '연결된 카메라를 찾지 못했어요. QR 사진 업로드나 테스트 QR로 바로 체험해 보세요!';
      emitState('error', msg);
      return false;
    }

    stream = acquired;
    if (!videoEl) {
      stop();
      return false;
    }

    // Explicitly apply continuous autofocus & mild zoom if hardware supports it
    await applyAutoFocus(stream);

    videoEl.srcObject = stream;
    videoEl.setAttribute('playsinline', 'true');
    videoEl.muted = true;

    try {
      await videoEl.play();
    } catch (e) {
      // Autoplay fallback
    }

    canvas = document.createElement('canvas');
    ctx = canvas.getContext('2d', { willReadFrequently: true });
    isScanning = true;
    scanWarmupUntil = Date.now() + FOCUS_WARMUP_MS;
    pendingCode = '';
    pendingSince = 0;
    pendingLastSeen = 0;
    emitState('live', '실시간 QR 인식 중...');
    loop();
    return true;
  }

  async function applyAutoFocus(mediaStream) {
    if (!mediaStream) return false;
    const track = mediaStream.getVideoTracks()[0];
    if (!track || !track.getCapabilities || !track.applyConstraints) return false;

    try {
      const caps = track.getCapabilities();
      const adv = {};
      if (Array.isArray(caps.focusMode)) {
        if (caps.focusMode.includes('continuous')) adv.focusMode = 'continuous';
        else if (caps.focusMode.includes('single-shot')) adv.focusMode = 'single-shot';
      }
      if (Object.keys(adv).length > 0) {
        await track.applyConstraints({ advanced: [adv] });
        return true;
      }
    } catch (e) {
      // Some browsers reject optional focus constraints; safely ignore
    }
    return false;
  }

  async function refocus() {
    if (!stream) return false;
    const track = stream.getVideoTracks()[0];
    if (!track || !track.getCapabilities || !track.applyConstraints) return false;
    try {
      const caps = track.getCapabilities();
      if (Array.isArray(caps.focusMode)) {
        if (caps.focusMode.includes('single-shot')) {
          await track.applyConstraints({ advanced: [{ focusMode: 'single-shot' }] });
        }
        if (caps.focusMode.includes('continuous')) {
          setTimeout(() => {
            track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {});
          }, 300);
        }
        return true;
      }
    } catch (e) {}
    return false;
  }

  function captureCurrentFrame() {
    if (!videoEl || videoEl.readyState < 2 || !videoEl.videoWidth) return '';
    try {
      const c = document.createElement('canvas');
      const targetW = Math.min(720, videoEl.videoWidth);
      const scale = targetW / videoEl.videoWidth;
      c.width = targetW;
      c.height = Math.round(videoEl.videoHeight * scale);
      const cx = c.getContext('2d');
      cx.drawImage(videoEl, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.85);
    } catch (e) {
      return '';
    }
  }

  function handleDecoded(rawText) {
    const now = Date.now();
    if (!rawText) return;
    if (now < scanWarmupUntil) return;
    if (rawText === lastDecoded && now - lastDecodedAt < 2500) return;

    // Require steady focus lock-in before finalizing recognition
    if (rawText !== pendingCode) {
      pendingCode = rawText;
      pendingSince = now;
      pendingLastSeen = now;
      emitState('focusing', '포커스 맞추는 중...');
      if (navigator.vibrate) {
        try { navigator.vibrate(15); } catch (_) {}
      }
      return;
    }

    pendingLastSeen = now;
    if (now - pendingSince < FOCUS_LOCK_MS) {
      return;
    }

    pendingCode = '';
    pendingSince = 0;
    pendingLastSeen = 0;
    lastDecoded = rawText;
    lastDecodedAt = now;

    const snapshotUrl = captureCurrentFrame();

    // Tactile vibration on mobile
    if (navigator.vibrate) {
      try { navigator.vibrate([35, 30, 50]); } catch (_) {}
    }

    if (typeof onResultCallback === 'function') {
      onResultCallback(rawText, snapshotUrl);
    }
  }

  let frameTick = 0;

  async function loop() {
    if (!isScanning || !videoEl) return;

    if (videoEl.readyState >= 2 && videoEl.videoWidth > 0 && videoEl.videoHeight > 0) {
      try {
        // 1. Try native BarcodeDetector first (hardware accelerated on Chrome/Android)
        if (nativeDetector) {
          const codes = await nativeDetector.detect(videoEl);
          if (codes && codes.length > 0 && codes[0].rawValue) {
            handleDecoded(codes[0].rawValue);
          }
        } else if (typeof window.jsQR === 'function') {
          // 2. Fallback to jsQR: alternate center-crop (crisp close-up QR) & full frame
          frameTick = (frameTick + 1) % 2;
          const vw = videoEl.videoWidth;
          const vh = videoEl.videoHeight;

          if (frameTick === 0) {
            // Center square crop at high detail
            const cropSize = Math.round(Math.min(vw, vh) * 0.72);
            const sx = Math.round((vw - cropSize) / 2);
            const sy = Math.round((vh - cropSize) / 2);
            const outSize = Math.min(640, cropSize);
            if (canvas.width !== outSize || canvas.height !== outSize) {
              canvas.width = outSize;
              canvas.height = outSize;
            }
            ctx.drawImage(videoEl, sx, sy, cropSize, cropSize, 0, 0, outSize, outSize);
          } else {
            const targetW = Math.min(720, vw);
            const scale = targetW / vw;
            const targetH = Math.round(vh * scale);
            if (canvas.width !== targetW || canvas.height !== targetH) {
              canvas.width = targetW;
              canvas.height = targetH;
            }
            ctx.drawImage(videoEl, 0, 0, targetW, targetH);
          }

          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const result = window.jsQR(imageData.data, canvas.width, canvas.height, {
            inversionAttempts: 'attemptBoth'
          });
          if (result && result.data) {
            handleDecoded(result.data);
          }
        }
      } catch (e) {
        // Ignore transient frame decode errors
      }
    }

    if (pendingCode && Date.now() - pendingLastSeen > FOCUS_GRACE_MS) {
      pendingCode = '';
      pendingSince = 0;
      pendingLastSeen = 0;
      if (isScanning) {
        emitState('live', '실시간 QR 인식 중...');
      }
    }

    if (isScanning) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function stop() {
    isScanning = false;
    isFlashOn = false;
    pendingCode = '';
    pendingSince = 0;
    pendingLastSeen = 0;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (stream) {
      stream.getTracks().forEach(t => t.stop());
      stream = null;
    }
    if (videoEl) {
      videoEl.srcObject = null;
    }
  }

  async function toggleFlash() {
    if (!stream) {
      return { ok: false, isOn: false, reason: '카메라가 실행 중일 때 플래시를 켤 수 있어요.' };
    }
    const track = stream.getVideoTracks()[0];
    if (!track) return { ok: false, isOn: false, reason: '카메라 트랙을 찾지 못했어요.' };

    const capabilities = track.getCapabilities ? track.getCapabilities() : {};
    if (!capabilities.torch) {
      isFlashOn = !isFlashOn;
      return { ok: true, isOn: isFlashOn, simulated: true, reason: '현재 기기는 하드웨어 플래시를 지원하지 않아 화면 밝기 모드로 전환했어요.' };
    }

    try {
      isFlashOn = !isFlashOn;
      await track.applyConstraints({ advanced: [{ torch: isFlashOn }] });
      return { ok: true, isOn: isFlashOn, simulated: false };
    } catch (e) {
      return { ok: false, isOn: false, reason: '플래시 제어에 실패했어요.' };
    }
  }

  async function flipCamera(targetVideoEl) {
    facingMode = facingMode === 'environment' ? 'user' : 'environment';
    return start(targetVideoEl, {
      onResult: onResultCallback,
      onStateChange: onStateChangeCallback
    });
  }

  function decodeImageFile(file) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('파일이 선택되지 않았어요.'));
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const c = document.createElement('canvas');
          const maxDim = 900;
          const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
          c.width = Math.round(img.width * ratio);
          c.height = Math.round(img.height * ratio);
          const cx = c.getContext('2d');
          cx.drawImage(img, 0, 0, c.width, c.height);
          const imgData = cx.getImageData(0, 0, c.width, c.height);
          if (typeof window.jsQR === 'function') {
            const decoded = window.jsQR(imgData.data, c.width, c.height);
            if (decoded && decoded.data) {
              resolve(decoded.data);
            } else {
              reject(new Error('이미지에서 QR 코드를 찾지 못했어요.'));
            }
          } else {
            reject(new Error('QR 디코더가 아직 로드되지 않았어요.'));
          }
        };
        img.onerror = () => reject(new Error('이미지를 불러오지 못했어요.'));
        img.src = reader.result;
      };
      reader.onerror = () => reject(new Error('파일을 읽지 못했어요.'));
      reader.readAsDataURL(file);
    });
  }

  function createQRDataURL(text) {
    if (typeof window.qrcode !== 'function') return '';
    try {
      const qr = window.qrcode(0, 'M');
      qr.addData(text);
      qr.make();
      return qr.createDataURL(6, 2);
    } catch (e) {
      return '';
    }
  }

  window.DearFirstQR = {
    start,
    stop,
    refocus,
    toggleFlash,
    flipCamera,
    decodeImageFile,
    createQRDataURL,
    isFlashOn: () => isFlashOn
  };
})(window);
