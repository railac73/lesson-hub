(function () {
  'use strict';

  var SALT = 'lilac-atelier-v1:';
  var EXPECTED_HASH = '27d805954f15e95c5c52126d492f6db950afea0f45cfbf2b1bec46789253b31e';
  var SESSION_KEY = 'lilac_lesson_auth_v1';

  // Detect mobile devices (recipe lessons are completely private on mobile)
  function isMobileDevice() {
    var ua = navigator.userAgent || '';
    var mobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua);
    var coarseSmall = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches && window.innerWidth < 1024);
    var narrowScreen = (window.innerWidth || 1280) < 768;
    return mobileUA || coarseSmall || narrowScreen;
  }

  // Pure-JS SHA-256 (works on both HTTPS GitHub Pages and local file:///)
  function sha256Hex(str) {
    var bytes = new TextEncoder().encode(str);
    var K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    var H = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ];

    var bitLen = bytes.length * 8;
    var paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
    var msg = new Uint8Array(paddedLen);
    msg.set(bytes);
    msg[bytes.length] = 0x80;
    var view = new DataView(msg.buffer);
    view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
    view.setUint32(paddedLen - 4, bitLen >>> 0, false);

    var W = new Uint32Array(64);
    for (var offset = 0; offset < paddedLen; offset += 64) {
      for (var i = 0; i < 16; i++) W[i] = view.getUint32(offset + i * 4, false);
      for (var j = 16; j < 64; j++) {
        var s0 = ((W[j - 15] >>> 7) | (W[j - 15] << 25)) ^ ((W[j - 15] >>> 18) | (W[j - 15] << 14)) ^ (W[j - 15] >>> 3);
        var s1 = ((W[j - 2] >>> 17) | (W[j - 2] << 15)) ^ ((W[j - 2] >>> 19) | (W[j - 2] << 13)) ^ (W[j - 2] >>> 10);
        W[j] = (W[j - 16] + s0 + W[j - 7] + s1) >>> 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (var t = 0; t < 64; t++) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        var ch = (e & f) ^ (~e & g);
        var temp1 = (h + S1 + ch + K[t] + W[t]) >>> 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var temp2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    return H.map(function (v) { return ('00000000' + v.toString(16)).slice(-8); }).join('');
  }

  function isUnlockedInSession() {
    try {
      return sessionStorage.getItem(SESSION_KEY) === EXPECTED_HASH;
    } catch (_) {
      return false;
    }
  }

  var mobile = isMobileDevice();

  // Desktop already authenticated in this session -> allow immediately
  if (!mobile && isUnlockedInSession()) {
    return;
  }

  // Immediately hide slide content before body paints (zero content flash)
  document.documentElement.classList.add('lg-locked');
  var style = document.createElement('style');
  style.id = 'lesson-guard-style';
  style.textContent = [
    'html.lg-locked, html.lg-locked body { overflow: hidden !important; height: 100% !important; margin: 0 !important; }',
    'html.lg-locked body > *:not(#lg-overlay) { visibility: hidden !important; pointer-events: none !important; }',
    '#lg-overlay {',
    '  position: fixed; inset: 0; z-index: 2147483647;',
    '  background: linear-gradient(145deg, #24182a 0%, #3a2642 58%, #261b29 100%);',
    '  display: flex; align-items: center; justify-content: center; padding: 20px;',
    '  font-family: "Noto Sans KR", -apple-system, BlinkMacSystemFont, "Malgun Gothic", sans-serif;',
    '  color: #1f191d; box-sizing: border-box;',
    '}',
    '#lg-overlay * { box-sizing: border-box; }',
    '.lg-card {',
    '  width: 100%; max-width: 420px; background: #ffffff; border-radius: 20px;',
    '  padding: 32px 28px 28px; text-align: center;',
    '  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.42);',
    '  border: 1px solid rgba(228, 195, 148, 0.32);',
    '}',
    '.lg-icon {',
    '  width: 60px; height: 60px; margin: 0 auto 16px; border-radius: 16px;',
    '  background: #f5eff7; border: 1px solid #decfe2; color: #5b3c63;',
    '  display: flex; align-items: center; justify-content: center; font-size: 28px;',
    '}',
    '.lg-brand { font-size: 12px; font-weight: 700; letter-spacing: 0.14em; color: #ad733b; text-transform: uppercase; margin-bottom: 6px; }',
    '.lg-title { font-size: 21px; font-weight: 700; color: #1f191d; margin: 0 0 10px; line-height: 1.35; word-break: keep-all; }',
    '.lg-desc { font-size: 14px; color: #5d5258; line-height: 1.6; margin: 0 0 22px; word-break: keep-all; }',
    '.lg-form { display: flex; flex-direction: column; gap: 10px; }',
    '.lg-input-wrap { position: relative; display: flex; align-items: center; }',
    '.lg-input {',
    '  width: 100%; font-family: inherit; font-size: 17px; font-weight: 600; letter-spacing: 0.12em;',
    '  padding: 13px 46px 13px 16px; border-radius: 12px; border: 1.5px solid #cfc4b8;',
    '  background: #faf7f3; color: #1f191d; outline: none; text-align: center;',
    '}',
    '.lg-input:focus { border-color: #5b3c63; background: #ffffff; box-shadow: 0 0 0 3px rgba(91, 60, 99, 0.16); }',
    '.lg-eye {',
    '  position: absolute; right: 10px; background: none; border: none; cursor: pointer;',
    '  font-size: 16px; padding: 6px; color: #766b71;',
    '}',
    '.lg-err { min-height: 20px; font-size: 13px; font-weight: 600; color: #a6342a; margin: 2px 0; }',
    '.lg-btn {',
    '  width: 100%; font-family: inherit; font-size: 15.5px; font-weight: 700;',
    '  padding: 13px 18px; border-radius: 12px; border: none; cursor: pointer;',
    '  background: linear-gradient(135deg, #4b2f54 0%, #6b4675 100%); color: #ffffff;',
    '  text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px;',
    '}',
    '.lg-btn:hover { opacity: 0.94; }',
    '.lg-sub-link {',
    '  display: inline-block; margin-top: 14px; font-size: 13.5px; font-weight: 600;',
    '  color: #6b5f66; text-decoration: none;',
    '}',
    '.lg-sub-link:hover { color: #5b3c63; text-decoration: underline; }',
    '@keyframes lgShake { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-7px)} 40%,80%{transform:translateX(7px)} }',
    '.lg-shake { animation: lgShake 0.34s ease; }'
  ].join('\n');
  document.head.appendChild(style);

  // Prevent keyboard navigation of hidden slides while locked
  function blockKeys(e) {
    if (!document.documentElement.classList.contains('lg-locked')) return;
    var overlay = document.getElementById('lg-overlay');
    if (overlay && overlay.contains(e.target)) return;
    e.stopImmediatePropagation();
    e.preventDefault();
  }
  window.addEventListener('keydown', blockKeys, true);

  function mountGuard() {
    if (document.getElementById('lg-overlay')) return;

    var overlay = document.createElement('div');
    overlay.id = 'lg-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');

    if (mobile) {
      // Mobile: completely private (no password input)
      overlay.innerHTML =
        '<div class="lg-card">' +
          '<div class="lg-icon" aria-hidden="true">🔒</div>' +
          '<div class="lg-brand">LILAC\'S ATELIER</div>' +
          '<h1 class="lg-title">모바일에서는 비공개 자료입니다</h1>' +
          '<p class="lg-desc">레시피 및 강의 슬라이드 보호를 위해 모바일 기기에서는 열람이 제한됩니다.<br>강사 프로필과 출강 커리큘럼 안내를 확인해 주세요.</p>' +
          '<a class="lg-btn" href="../../card/profile.html">📱 모바일 강사 프로필 보기</a>' +
        '</div>';
      document.body.appendChild(overlay);
      return;
    }

    // Desktop Web: SHA-256 Password Gate
    overlay.innerHTML =
      '<div class="lg-card" id="lg-card">' +
        '<div class="lg-icon" aria-hidden="true">🔐</div>' +
        '<div class="lg-brand">LILAC\'S ATELIER · PRIVATE LESSON</div>' +
        '<h1 class="lg-title">강의 교안 비밀번호 입력</h1>' +
        '<p class="lg-desc">라일락의 작업실 레시피 및 수업 슬라이드는<br>비밀번호 인증 후 PC 웹에서 열람하실 수 있습니다.</p>' +
        '<form class="lg-form" id="lg-form" autocomplete="off">' +
          '<div class="lg-input-wrap">' +
            '<input class="lg-input" id="lg-pw" type="password" inputmode="numeric" placeholder="비밀번호 입력" required />' +
            '<button type="button" class="lg-eye" id="lg-eye" aria-label="비밀번호 표시 전환">👁️</button>' +
          '</div>' +
          '<div class="lg-err" id="lg-err" aria-live="polite"></div>' +
          '<button type="submit" class="lg-btn">교안 열기</button>' +
        '</form>' +
        '<a class="lg-sub-link" href="../../index.html">← 교육자료 홈으로 돌아가기</a>' +
      '</div>';

    document.body.appendChild(overlay);

    var form = document.getElementById('lg-form');
    var pwInput = document.getElementById('lg-pw');
    var eyeBtn = document.getElementById('lg-eye');
    var errEl = document.getElementById('lg-err');
    var cardEl = document.getElementById('lg-card');

    eyeBtn.addEventListener('click', function () {
      var isPw = pwInput.type === 'password';
      pwInput.type = isPw ? 'text' : 'password';
      eyeBtn.textContent = isPw ? '🙈' : '👁️';
      pwInput.focus();
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var entered = pwInput.value.trim();
      var hashed = sha256Hex(SALT + entered);
      if (hashed === EXPECTED_HASH) {
        try { sessionStorage.setItem(SESSION_KEY, EXPECTED_HASH); } catch (_) {}
        document.documentElement.classList.remove('lg-locked');
        window.removeEventListener('keydown', blockKeys, true);
        overlay.remove();
        var st = document.getElementById('lesson-guard-style');
        if (st) st.remove();
      } else {
        errEl.textContent = '비밀번호가 일치하지 않습니다. 다시 입력해 주세요.';
        pwInput.value = '';
        pwInput.focus();
        cardEl.classList.remove('lg-shake');
        void cardEl.offsetWidth;
        cardEl.classList.add('lg-shake');
      }
    });

    setTimeout(function () {
      try { pwInput.focus(); } catch (_) {}
    }, 60);
  }

  if (document.body) {
    mountGuard();
  } else {
    document.addEventListener('DOMContentLoaded', mountGuard);
  }
})();
