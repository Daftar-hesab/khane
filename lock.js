'use strict';
/* ---------- قفل برنامه با چهره، اثر انگشت یا رمز گوشی ----------
   فقط صفحه‌ی برنامه را روی همین گوشی قفل می‌کند؛ ورود به حساب همان ایمیل و رمز است.
   مرورگر و آیفون: کلید دستگاه (WebAuthn). نسخه‌ی اندروید: AndroidBridge.auth */
const LK='hesab-khane-lock',LD=$('#lock'),B64={e:b=>btoa(String.fromCharCode(...new Uint8Array(b))),d:s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))},rnd=n=>crypto.getRandomValues(new Uint8Array(n));
let lockAC=null,hidAt=0,nativeCb=null,lockBusy=false;
const locked=()=>ROOT.classList.contains('locked'),lockOn=()=>LS.get(LK);
window.androidAuth=ok=>{const f=nativeCb;nativeCb=null;f?.(!!ok)};
const nativeAuth=()=>new Promise((ok,no)=>{nativeCb=v=>v?ok():no({name:'NotAllowedError'});window.AndroidBridge.auth()});
async function lockCan(){if(window.AndroidBridge)return typeof window.AndroidBridge.auth==='function'&&window.AndroidBridge.canAuth()?'native':window.AndroidBridge.auth?'none':'old';
 try{return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()?'web':'none'}catch(e){return'none'}}
async function verify(l){if(l.native)return nativeAuth();lockAC?.abort();const ac=lockAC=new AbortController;
 try{const c=await navigator.credentials.get({signal:ac.signal,publicKey:{challenge:rnd(32),rpId:location.hostname,userVerification:'required',timeout:60000,allowCredentials:[{type:'public-key',id:B64.d(l.id),transports:['internal']}]}});
  if(!c||!(new Uint8Array(c.response.authenticatorData)[32]&4))throw{name:'NotAllowedError'}}finally{if(lockAC===ac)lockAC=null}}
function lockShow(auto=true){if(!lockOn()||!C||need)return lockClear();ROOT.classList.add('locked');document.activeElement?.blur();
 LD.innerHTML=`<div class="lk">${LOGO(84)}<h1>${L('حساب خانه')}</h1><p>${L('برنامه قفل است')}</p><p id="lkM" role="alert"></p><button class="btn" data-act="unlock">${ic('finger')}${L('باز کردن')}</button><button class="lnk" data-act="lkPass">${L('با رمز حساب باز می‌کنم')}</button></div>`;if(!LD.open)LD.showModal();if(auto)unlock(true)}
function lockClear(){lockAC?.abort();ROOT.classList.remove('locked');if(LD.open)LD.close();LD.innerHTML='';hidAt=0;saGo()}
async function unlock(quiet){if(lockBusy&&quiet)return;const l=lockOn();if(!l)return lockClear();lockBusy=true;try{await verify(l);if(locked())lockClear()}catch(e){if(e?.name!=='AbortError'&&!quiet&&$('#lkM'))$('#lkM').textContent=L('باز نشد. دوباره امتحان کنید یا با رمز حساب باز کنید.')}finally{lockBusy=false}}
LD.addEventListener('cancel',e=>e.preventDefault());LD.addEventListener('close',()=>{if(locked())LD.showModal()});
// بعد از یک دقیقه بیرون بودن از برنامه دوباره قفل می‌شود
document.addEventListener('visibilitychange',()=>{if(document.hidden)hidAt=hidAt||Date.now();else{const t=hidAt;hidAt=0;if(t&&Date.now()-t>60000&&!locked()&&lockOn())lockShow()}});
Object.assign(A,{
 unlock(){unlock()},
 lkPass(){lockAC?.abort();LD.innerHTML=`<form class="lk" onsubmit="return false"><h1>${L('باز کردن با رمز حساب')}</h1><p>${L('رمزی که با آن وارد حساب خانه می‌شوید. اینترنت لازم است.')}</p><label class="fld">${ic('key')}<input id="lkP" type="password" dir="ltr" class="ltr" autocomplete="current-password" placeholder="${L('رمز حساب')}" aria-label="${L('رمز حساب')}"></label><p id="lkM" role="alert"></p><button class="btn" data-act="lkGo">${L('باز کردن')}</button><button class="lnk" data-act="lkBack">${L('برگشت')}</button></form>`;$('#lkP').focus()},
 lkBack(){lockShow(false)},
 async lkGo(d,b){b=b||$('[data-act=lkGo]');if(b.disabled)return;const p=$('#lkP').value,m=$('#lkM');m.textContent='';b.disabled=true;try{await wait(fb());const e=AU.currentUser?.email;if(!e){lockClear();need=true;gate('login');return}await wait(FB.signInWithEmailAndPassword(AU,e,p));lockClear()}catch(e){m.textContent=/wrong-password|invalid-credential|missing-password|invalid-login/.test(e?.code||'')?L('رمز درست نیست.'):ERR(e);b.disabled=false}},
 async lockSet(){const on=lockOn(),can=on?'':await lockCan();
  open(top_(L('قفل برنامه'))+`<div class="sb"><p>${on?L('قفل روشن است. برنامه با چهره، اثر انگشت یا رمز همین گوشی باز می‌شود.'):can==='old'?L('برای این امکان باید نسخه‌ی جدید فایل اندروید (APK) را نصب کنید.'):can==='none'?L('این گوشی یا مرورگر تشخیص چهره و اثر انگشت را در اختیار برنامه نمی‌گذارد. اول قفل صفحه‌ی خود گوشی را روشن کنید.'):L('برنامه هنگام باز شدن، و بعد از یک دقیقه بیرون بودن، چهره یا اثر انگشت می‌خواهد. این تنظیم فقط برای همین گوشی است.')}</p>${on||can==='web'||can==='native'?`<small>${L('اگر چهره یا اثر انگشت کار نکرد، با رمز حساب هم باز می‌شود. رمز حسابتان را فراموش نکنید.')}</small>`:''}<p id="lsM" class="out" role="alert"></p></div>${on?`<div class="sf"><button class="btn soft" data-act="lockOff">${L('خاموش کردن قفل')}</button></div>`:can==='web'||can==='native'?`<div class="sf"><button class="btn" data-act="lockGo" data-v="${can}">${ic('finger')}${L('روشن کردن قفل')}</button></div>`:''}`)},
 async lockGo(d,b){b.disabled=true;try{let v;if(d.v==='native'){await nativeAuth();v={native:1}}else{const c=await navigator.credentials.create({publicKey:{challenge:rnd(32),rp:{name:L('حساب خانه'),id:location.hostname},user:{id:rnd(16),name:L('قفل حساب خانه'),displayName:L('قفل حساب خانه')},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000,attestation:'none'}});v={id:B64.e(c.rawId)}}
   LS.set(LK,v);if(!lockOn())throw 0;close();render();toast(L('قفل برنامه روشن شد'))}catch(e){b.disabled=false;if($('#lsM'))$('#lsM').textContent=L('روشن نشد. دوباره امتحان کنید.')}},
 async lockOff(d,b){b.disabled=true;try{await verify(lockOn());LS.set(LK,null);close();render();toast(L('قفل برنامه خاموش شد'))}catch(e){b.disabled=false;if($('#lsM'))$('#lsM').textContent=L('برای خاموش کردن باید چهره، اثر انگشت یا رمز گوشی تأیید شود.')}}});
if(CFG&&C&&lockOn())lockShow();else ROOT.classList.remove('locked');
if(CFG)saCheck();
