const SETTINGS_KEY = 'settings';

function load() {
  chrome.storage.sync.get([SETTINGS_KEY], (res) => {
    const s = res?.[SETTINGS_KEY] || { enabled: true, confirm: true };
    document.getElementById('enabled').checked = !!s.enabled;
    document.getElementById('confirm').checked = !!s.confirm;
  });
}

function save() {
  const settings = {
    enabled: document.getElementById('enabled').checked,
    confirm: document.getElementById('confirm').checked,
  };
  chrome.runtime.sendMessage({ type: 'UPDATE_SETTINGS', payload: settings });
}

document.addEventListener('DOMContentLoaded', () => {
  load();
  document.getElementById('enabled').addEventListener('change', save);
  document.getElementById('confirm').addEventListener('change', save);
});
