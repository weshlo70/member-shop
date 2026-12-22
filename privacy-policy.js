(() => {
  if (new URLSearchParams(location.search).get('confirm') !== '1') return;
  const API = "https://script.google.com/macros/s/AKfycbzoiQXbZQt12Ez_2yz2aQo4guCJwrmggYgGZr2XhB1N0xXXXH7qLUmp4-9xzDhMCvtN/exec";
  const VERSION = '2026-12-22';
  const token = localStorage.getItem('memberToken');
  if (!token) { location.replace('index.html'); return; }
  const notice = document.getElementById('privacyNotice');
  const panel = document.getElementById('privacyConfirmation');
  const nav = document.getElementById('privacyNav');
  const check = document.getElementById('privacyAccepted');
  const submit = document.getElementById('privacySubmit');
  const logout = document.getElementById('privacyLogout');
  const message = document.getElementById('privacyMessage');
  notice.hidden = false;
  panel.hidden = false;
  nav.style.display = 'none';
  check.checked = false;
  let ready = false;
  let busy = false;
  const refresh = () => {
    check.disabled = !ready || busy;
    submit.disabled = !ready || busy || !check.checked;
    logout.disabled = busy;
  };
  const request = async (action, extra = {}) => {
    const res = await fetch(API, {
      method:'POST',
      headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify({action, token, ...extra})
    });
    return res.json();
  };
  check.addEventListener('change',refresh);
  submit.addEventListener('click',async () => {
    if (!ready || busy || !check.checked) return;
    busy = true; refresh(); message.textContent = '確認中，請稍候…';
    try {
      const result = await request('privacyConfirm', {version:VERSION, acknowledged:true});
      if (result.success === true && result.acknowledged === true && result.version === VERSION) {
        location.replace('index.html'); return;
      }
      message.textContent = result.message || '確認失敗，請稍後再試';
    } catch (_) { message.textContent = '連線失敗，請稍後再試'; }
    finally { busy = false; refresh(); }
  });
  logout.addEventListener('click', async () => {
    if (busy) return;
    busy = true; refresh();
    try { await request('logout'); } catch (_) {}
    if (localStorage.getItem('memberToken') === token) localStorage.removeItem('memberToken');
    location.replace('index.html');
  });
  (async () => {
    message.textContent = '正在確認閱讀狀態…';
    try {
      const result = await request('privacyStatus');
      if (result.success !== true || result.version !== VERSION ||
          typeof result.acknowledged !== 'boolean') {
        message.textContent = result.success === false
          ? (result.message || '無法確認閱讀狀態')
          : '政策確認功能尚未完成部署或版本已更新，請稍後再試';
        return;
      }
      if (result.acknowledged) { location.replace('index.html'); return; }
      ready = true; message.textContent = '';
    } catch (_) { message.textContent = '連線失敗，請重新整理後再試'; }
    finally { refresh(); }
  })();
})();