import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getFirestore,doc,setDoc,updateDoc,onSnapshot,increment,runTransaction} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import {getMessaging,getToken} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js';
const app=initializeApp({apiKey:"AIzaSyBn4fvqusE8kvY59U5hduQwAppl0yz9Eg0",authDomain:"poco-cielo.firebaseapp.com",projectId:"poco-cielo",storageBucket:"poco-cielo.firebasestorage.app",messagingSenderId:"479478025875",appId:"1:479478025875:web:33106b3dc163a86324c766"});
const VAPID='BEzN4P92QiVdl3bHz4aSI3xdNsprcpz8yFHIr9i0tyl91wrAX8xHn8X6Ino9C2j5TqU3z3QGN9zyeiceoMJ1Y2U';
const db=getFirestore(app);
pv.remove();
const btn=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.style.cssText='font-size:1rem;padding:8px 12px';b.onclick=fn;$('home').append(b);return b};
const read=h=>new URLSearchParams((h.split('#')[1]||''));
let q=read(location.href);
if(!q.get('r'))q=new URLSearchParams(localStorage.getItem('room')||'');
const room=q.get('r'),me=q.get('s')=='b'?'b':'a',them=me=='a'?'b':'a';
if(!room){
  $('kiss').onclick=()=>$('status').textContent='Create your space first, or open the link you were sent';
  btn('Create our space',()=>{location.hash='r='+crypto.randomUUID()+'&s=a';location.reload()});
  btn('I have a link',()=>{const box=document.createElement('input');box.placeholder='Paste the link here';box.oninput=()=>{if(read(box.value).get('r')){location.hash=box.value.split('#')[1];location.reload()}};$('home').append(box)});
}else start();
function start(){
  const link='r='+room+'&s='+me;
  localStorage.setItem('room',link);history.replaceState(null,'','#'+link);
  const ref=doc(db,'rooms',room);
  const fail=()=>$('status').textContent='Couldn’t connect. Check your internet and the database rules';
  const save=data=>setDoc(ref,data,{merge:true}).catch(fail);
  let data={},ready=false,last='',count=0,timer,sent=false,opening=false;
  const shared=()=>JSON.stringify({names:P.names,food:P.food,joy:P.joy,clean:P.clean,energy:P.energy,t:P.t});
  const original=window.show;
  window.show=msg=>{original(msg);if(ready&&shared()!=last){last=shared();updateDoc(ref,{pet:JSON.parse(last)}).catch(fail)}};
  $('name').placeholder='Save your person as';
  $('name').oninput=e=>save({names:{[them]:e.target.value}});
  async function open(){
    if(opening||document.hidden||!(data['pending_'+me]>0))return;
    opening=true;
    try{
      const n=await runTransaction(db,async tx=>{const v=(await tx.get(ref)).data()['pending_'+me]||0;tx.update(ref,{['pending_'+me]:0});return v});
      if(n){const who=data.names?.[them]||'Someone';$('title').textContent=who+' sent u '+n+(n>1?' kisses':' kiss');rain(n)}
    }catch(e){fail()}
    opening=false;
  }
  save({joined:{[me]:true}}).then(()=>onSnapshot(ref,snap=>{
    data=snap.data()||{};
    if(document.activeElement!==$('name'))$('name').value=data.names?.[them]||'';
    if(data.pet){
      Object.assign(P,data.pet);P.names=data.pet.names||{};P.name=P.names[P.type]||'';
      if(document.activeElement!==$('pname'))$('pname').value=P.name;
      last=shared();
    }
    ready=true;window.show();
    if(sent&&!data['pending_'+them]){sent=false;$('status').textContent='Seen 💌'}
    open();
  },fail));
  document.addEventListener('visibilitychange',open);
  $('kiss').onclick=()=>{
    count++;hearts=[];x.clearRect(0,0,c.width,c.height);
    $('title').textContent=count+(count>1?' kisses':' kiss');
    $('status').textContent='Keep tapping, sends 3 seconds after you stop';
    clearTimeout(timer);
    timer=setTimeout(async()=>{
      const n=count;count=0;
      try{
        await updateDoc(ref,{['pending_'+them]:increment(n)});sent=true;
        const r=await fetch('/api/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({room,from:me,n})});
        const out=await r.json();
        if(sent)$('status').textContent=out.pushed?'Delivered, waiting to be opened 💌':'Saved. They’ll see it when they open the site';
      }catch(e){$('status').textContent=sent?'Saved, but the notification didn’t go':'Couldn’t send. Check your internet'}
    },3000);
  };
  btn('Turn on notifications 🔔',async()=>{
    try{
      if(await Notification.requestPermission()!='granted')throw 0;
      await navigator.serviceWorker.register('/sw.js');
      const token=await getToken(getMessaging(app),{vapidKey:VAPID,serviceWorkerRegistration:await navigator.serviceWorker.ready});
      await save({['token_'+me]:token});$('status').textContent='Notifications are on';
       }catch(e){$('status').textContent='Notifications failed: '+(e===0?'blocked in browser settings':e.message)}
  });
  if(me=='a')btn('Copy their link',()=>{const u=location.origin+'/#r='+room+'&s=b';navigator.clipboard.writeText(u).then(()=>$('status').textContent='Copied! Send it to your person')});
}
