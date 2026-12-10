self.addEventListener('push',e=>{const d=e.data.json().data;e.waitUntil(self.registration.showNotification(d.title,{body:'Tap to see 💋',data:d.url}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l[0]?l[0].focus():clients.openWindow(e.notification.data)))});
