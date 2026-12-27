self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('push', e => {
  let data = { title: '联动手机', body: '你收到一条新消息', cid: '', tag: '' };
  try {
    if (e.data) {
      const parsed = e.data.json();
      if (parsed && typeof parsed === 'object') data = { ...data, ...parsed };
    }
  } catch (_) {
    try {
      const txt = e.data && e.data.text();
      if (txt) data.body = txt;
    } catch (__) {}
  }

  const notifTag = data.tag || (data.cid ? ('wx_' + data.cid) : ('push_' + Date.now() + '_' + Math.floor(Math.random() * 999)));

  e.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const isForeground = list.some(c => c.focused || c.visibilityState === 'visible');

    // 只有切后台或锁屏时才弹出系统横幅通知；正在看本软件时绝不弹窗，只静默同步
    if (!isForeground) {
      await self.registration.showNotification(data.title || '新消息', {
        body: data.body || '点开查看',
        icon: '/apple-touch-icon.png',
        badge: '/apple-touch-icon.png',
        tag: notifTag,
        renotify: true,
        data: { cid: data.cid || '' }
      });
    }
    list.forEach(c => c.postMessage({ type: 'PUSH_PULL_NOW', cid: data.cid || '' }));
  })());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const cid = (e.notification.data && e.notification.data.cid) || '';
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of list) {
      if ('focus' in c) {
        await c.focus();
        c.postMessage({ type: 'PUSH_OPEN_WECHAT', cid });
        return;
      }
    }
    const targetUrl = cid ? ('/?openWechat=' + encodeURIComponent(cid)) : '/';
    if (self.clients.openWindow) await self.clients.openWindow(targetUrl);
  })());
});
