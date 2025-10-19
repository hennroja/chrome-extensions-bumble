/*
  Bumble One-Click Unmatch - Content Script (MV3)
  - Injects a small Unmatch button into each conversation item in list view
  - Listens to DOM changes via MutationObserver (SPA)
  - Performs the unmatch API call directly (so page cookies are automatically included)
*/

(() => {
  const SETTINGS_KEY = 'settings';

  const state = {
    enabled: true,
    confirm: true,
  };

  function loadSettings() {
    try {
      chrome.storage?.sync.get([SETTINGS_KEY], (res) => {
        if (res && res[SETTINGS_KEY]) {
          Object.assign(state, res[SETTINGS_KEY]);
        }
      });
    } catch (e) {
      console.debug('[BumbleUnmatch] settings load error', e);
    }
  }

  function isOnBumbleListView() {
    // Detect Bumble conversations list container or any contact rows
    return (
      document.body &&
      document.querySelector('[data-qa-role="conversations-tab-section-content"], [data-qa-role="contact"]')
    );
  }

  function createButton() {
    const btn = document.createElement('button');
    btn.className = 'bumble-unmatch-btn';
    btn.type = 'button';
    btn.title = 'Unmatch';
    btn.textContent = 'Unmatch';
    return btn;
  }

  function getConversationId(node) {
    // Use Bumble's data-qa-uid as the stable user/conversation id
    const id = node?.getAttribute?.('data-qa-uid');
    return id || null;
  }

  // Calculate X-Pingback checksum from payload
  function calculateBumbleChecksum(payload) {
    // Accept object or string; stringify objects deterministically via JSON.stringify
    let inputString = typeof payload === 'string' ? payload : JSON.stringify(payload);
    inputString += 'whitetelevisionbulbelectionroofhorseflying';
    const hc = '0123456789abcdef';
    function rh(n) {
      let j, s = '';
      for (j = 0; j <= 3; j++) s += hc.charAt((n >> (j * 8 + 4)) & 0x0F) + hc.charAt((n >> (j * 8)) & 0x0F);
      return s;
    }
    function ad(x, y) {
      let l = (x & 0xFFFF) + (y & 0xFFFF);
      let m = (x >> 16) + (y >> 16) + (l >> 16);
      return (m << 16) | (l & 0xFFFF);
    }
    function rl(n, c) { return (n << c) | (n >>> (32 - c)); }
    function cm(q, a, b, x, s, t) { return ad(rl(ad(ad(a, q), ad(x, t)), s), b); }
    function ff(a, b, c, d, x, s, t) { return cm((b & c) | ((~b) & d), a, b, x, s, t); }
    function gg(a, b, c, d, x, s, t) { return cm((b & d) | (c & (~d)), a, b, x, s, t); }
    function hh(a, b, c, d, x, s, t) { return cm(b ^ c ^ d, a, b, x, s, t); }
    function ii(a, b, c, d, x, s, t) { return cm(c ^ (b | (~d)), a, b, x, s, t); }
    function sb(x) {
      let i; let nblk = ((x.length + 8) >> 6) + 1; let blks = new Array(nblk * 16);
      for (i = 0; i < nblk * 16; i++) blks[i] = 0;
      for (i = 0; i < x.length; i++) blks[i >> 2] |= x.charCodeAt(i) << ((i % 4) * 8);
      blks[i >> 2] |= 0x80 << ((i % 4) * 8);
      blks[nblk * 16 - 2] = x.length * 8; return blks;
    }
    let i, x = sb(inputString), a = 1732584193, b = -271733879, c = -1732584194, d = 271733878, olda, oldb, oldc, oldd;
    for (i = 0; i < x.length; i += 16) { olda = a; oldb = b; oldc = c; oldd = d;
      a = ff(a, b, c, d, x[i + 0], 7, -680876936); d = ff(d, a, b, c, x[i + 1], 12, -389564586); c = ff(c, d, a, b, x[i + 2], 17, 606105819);
      b = ff(b, c, d, a, x[i + 3], 22, -1044525330); a = ff(a, b, c, d, x[i + 4], 7, -176418897); d = ff(d, a, b, c, x[i + 5], 12, 1200080426);
      c = ff(c, d, a, b, x[i + 6], 17, -1473231341); b = ff(b, c, d, a, x[i + 7], 22, -45705983); a = ff(a, b, c, d, x[i + 8], 7, 1770035416);
      d = ff(d, a, b, c, x[i + 9], 12, -1958414417); c = ff(c, d, a, b, x[i + 10], 17, -42063); b = ff(b, c, d, a, x[i + 11], 22, -1990404162);
      a = ff(a, b, c, d, x[i + 12], 7, 1804603682); d = ff(d, a, b, c, x[i + 13], 12, -40341101); c = ff(c, d, a, b, x[i + 14], 17, -1502002290);
      b = ff(b, c, d, a, x[i + 15], 22, 1236535329); a = gg(a, b, c, d, x[i + 1], 5, -165796510); d = gg(d, a, b, c, x[i + 6], 9, -1069501632);
      c = gg(c, d, a, b, x[i + 11], 14, 643717713); b = gg(b, c, d, a, x[i + 0], 20, -373897302); a = gg(a, b, c, d, x[i + 5], 5, -701558691);
      d = gg(d, a, b, c, x[i + 10], 9, 38016083); c = gg(c, d, a, b, x[i + 15], 14, -660478335); b = gg(b, c, d, a, x[i + 4], 20, -405537848);
      a = gg(a, b, c, d, x[i + 9], 5, 568446438); d = gg(d, a, b, c, x[i + 14], 9, -1019803690); c = gg(c, d, a, b, x[i + 3], 14, -187363961);
      b = gg(b, c, d, a, x[i + 8], 20, 1163531501); a = gg(a, b, c, d, x[i + 13], 5, -1444681467); d = gg(d, a, b, c, x[i + 2], 9, -51403784);
      c = gg(c, d, a, b, x[i + 7], 14, 1735328473); b = gg(b, c, d, a, x[i + 12], 20, -1926607734); a = hh(a, b, c, d, x[i + 5], 4, -378558);
      d = hh(d, a, b, c, x[i + 8], 11, -2022574463); c = hh(c, d, a, b, x[i + 11], 16, 1839030562); b = hh(b, c, d, a, x[i + 14], 23, -35309556);
      a = hh(a, b, c, d, x[i + 1], 4, -1530992060); d = hh(d, a, b, c, x[i + 4], 11, 1272893353); c = hh(c, d, a, b, x[i + 7], 16, -155497632);
      b = hh(b, c, d, a, x[i + 10], 23, -1094730640); a = hh(a, b, c, d, x[i + 13], 4, 681279174); d = hh(d, a, b, c, x[i + 0], 11, -358537222);
      c = hh(c, d, a, b, x[i + 3], 16, -722521979); b = hh(b, c, d, a, x[i + 6], 23, 76029189); a = hh(a, b, c, d, x[i + 9], 4, -640364487);
      d = hh(d, a, b, c, x[i + 12], 11, -421815835); c = hh(c, d, a, b, x[i + 15], 16, 530742520); b = hh(b, c, d, a, x[i + 2], 23, -995338651);
      a = ii(a, b, c, d, x[i + 0], 6, -198630844); d = ii(d, a, b, c, x[i + 7], 10, 1126891415); c = ii(c, d, a, b, x[i + 14], 15, -1416354905);
      b = ii(b, c, d, a, x[i + 5], 21, -57434055); a = ii(a, b, c, d, x[i + 12], 6, 1700485571); d = ii(d, a, b, c, x[i + 3], 10, -1894986606);
      c = ii(c, d, a, b, x[i + 10], 15, -1051523); b = ii(b, c, d, a, x[i + 1], 21, -2054922799); a = ii(a, b, c, d, x[i + 8], 6, 1873313359);
      d = ii(d, a, b, c, x[i + 15], 10, -30611744); c = ii(c, d, a, b, x[i + 6], 15, -1560198380); b = ii(b, c, d, a, x[i + 13], 21, 1309151649);
      a = ii(a, b, c, d, x[i + 4], 6, -145523070); d = ii(d, a, b, c, x[i + 11], 10, -1120210379); c = ii(c, d, a, b, x[i + 2], 15, 718787259);
      b = ii(b, c, d, a, x[i + 9], 21, -343485551); a = ad(a, olda); b = ad(b, oldb); c = ad(c, oldc); d = ad(d, oldd);
    }
    return rh(a) + rh(b) + rh(c) + rh(d);
  }

  function getApiOrigin() {
    // Use current origin (e.g., https://fr1.bumble.com)
    return window.location.origin;
  }

  async function performUnmatch(conversationId) {
    if (!conversationId) {
      throw new Error('Missing conversationId');
    }
    const origin = getApiOrigin();
    const url = `${origin}/mwebapi.phtml?SERVER_SECTION_USER_ACTION`;

    const payload = {
      $gpb: 'badoo.bma.BadooMessage',
      body: [
        {
          message_type: 259,
          server_section_user_action: {
            action: 1,
            folder_id: 0,
            user_list: [
              {
                person_id: [conversationId],
              },
            ],
          },
        },
      ],
      message_id: Math.floor(Math.random() * 100000) + 1,
      message_type: 259,
      version: 1,
      is_background: false,
    };

    const headers = new Headers({
      'Accept': '*/*',
      'Content-Type': 'application/json',
      'X-Message-type': '259',
      'x-use-session-cookie': '1',
      'Origin': origin,
      'Referer': `${origin}/app/connections`,
    });
    // Compute X-Pingback from payload deterministically
    const pingback = calculateBumbleChecksum(payload);
    headers.set('X-Pingback', pingback);

    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      credentials: 'include',
      mode: 'cors',
      cache: 'no-store',
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`HTTP ${res.status} ${res.statusText} ${text}`);
    }

    // Bumble returns a protobuf JSON-ish envelope; we optimistically treat 200 as success
    return true;
  }

  function injectButtons(root = document) {
    // Identify conversation list items using Bumble's contact row selector
    const selector = '[data-qa-role="contact"], .contact';
    const items = [];
    if (root && root.nodeType === 1 && root.matches?.(selector)) {
      items.push(root);
    }
    root.querySelectorAll?.(selector).forEach((el) => items.push(el));
    if (items.length) {
      console.debug('[BumbleUnmatch] injectButtons: candidates found', items.length);
    }
    items.forEach((item) => {
      // Avoid duplicate injection per row
      if (item.dataset.bumbleUnmatchInjected === '1') {
        // Already injected for this row
        return;
      }

      const btn = createButton();
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        e.preventDefault();

        const convId = getConversationId(item);
        if (state.confirm) {
          const ok = window.confirm('Unmatch this conversation?');
          if (!ok) return;
        }

        btn.disabled = true;
        btn.textContent = 'Unmatching…';

        try {
          const ok = await performUnmatch(convId);
          if (ok) {
            btn.textContent = 'Unmatched';
            item.style.opacity = '0.5';
          } else {
            btn.disabled = false;
            btn.textContent = 'Unmatch';
            alert('Failed to unmatch.');
          }
        } catch (err) {
          console.error('[BumbleUnmatch] message error', err);
          btn.disabled = false;
          btn.textContent = 'Unmatch';
          const msg = err?.message || 'Failed to unmatch.';
          alert(msg);
        }
      });

      // Place button in a stable area inside the contact row
      const nameArea = item.querySelector('.contact__name') || item.querySelector('.contact__info');
      if (nameArea) {
        console.debug('[BumbleUnmatch] append button into .contact__name/.contact__info for', getConversationId(item) || '(unknown)');
        nameArea.appendChild(btn);
      } else {
        console.debug('[BumbleUnmatch] append button into contact root for', getConversationId(item) || '(unknown)');
        item.appendChild(btn);
      }

      // Mark as injected to prevent duplicates
      item.dataset.bumbleUnmatchInjected = '1';
      console.debug('[BumbleUnmatch] injection complete for', getConversationId(item) || '(unknown)');
    });
  }

  function setupObserver() {
    const obs = new MutationObserver((mutations) => {
      if (!state.enabled) return;
      for (const m of mutations) {
        if (m.type === 'childList') {
          m.addedNodes.forEach((n) => {
            if (n.nodeType === 1) injectButtons(n);
          });
        }
      }
    });
    obs.observe(document.documentElement, { subtree: true, childList: true });
    return obs;
  }

  function setupScrollInnerObservers() {
    // Specifically watch scroll containers where new contacts are appended during infinite scroll
    const containers = document.querySelectorAll(
      '[data-qa-role="conversations-tab-section-content"] .scroll__inner, .scroll__inner'
    );
    const observers = [];
    containers.forEach((el) => {
      const o = new MutationObserver((mutations) => {
        if (!state.enabled) return;
        for (const m of mutations) {
          if (m.type === 'childList') {
            if (m.addedNodes && m.addedNodes.length) {
              console.debug('[BumbleUnmatch] scroll__inner mutation: added nodes', m.addedNodes.length);
            }
            m.addedNodes.forEach((n) => {
              if (n.nodeType !== 1) return;
              // If a contact row itself is added or a subtree containing contacts is added
              if (n.matches?.('[data-qa-role="contact"], .contact')) {
                const cid = getConversationId(n) || '(unknown)';
                injectButtons(n);
              } else {
                // Subtree might include contacts
                injectButtons(n);
              }
            });
          }
        }
      });
      o.observe(el, { childList: true, subtree: true });
      observers.push(o);
    });
    return observers;
  }

  function init() {
    loadSettings();
    if (!isOnBumbleListView()) return;
    injectButtons(document);
    setupObserver();
    setupScrollInnerObservers();
    console.log('[BumbleUnmatch] content script initialized');
  }

  document.addEventListener('readystatechange', () => {
    if (document.readyState === 'interactive' || document.readyState === 'complete') {
      init();
    }
  });

  // Also try init after a small delay for SPA
  setTimeout(init, 2000);
})();
