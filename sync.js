/* Stylelist cloud sync: Google sign-in + Firestore. Active only when config.js defines window.SL_FIREBASE.
   Stores: style profile, wardrobe pieces (small thumbnails), saved looks, taste scores, preferences.
   Never stores the face/body photo (it stays on the device). */
(function(){
const cfg=window.SL_FIREBASE;
if(!cfg||!cfg.apiKey||!window.firebase){window.SLSYNC={on:false,card:()=>''};return}
firebase.initializeApp(cfg);
const auth=firebase.auth(),db=firebase.firestore();
let mode='in',busy=false,pw0='',be0='',em0='',first=false,user=null,agree=false,lastSig='',timer=null,lastSync=0,err='';
const mobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
const doc=()=>db.collection('users').doc(user.uid);
const ready=()=>RESTORED||['fit','ward','sty','h2','w2','l2','s2','m2'].includes(V)||(typeof k2ok=='function'&&k2ok());
const strip=w=>{const o=Object.assign({},w);delete o.cut;return o};
const pack=()=>{let w=W.map(strip);while(JSON.stringify(w).length>600000){let bi=-1,bl=3000;w.forEach((x,i)=>{if(x.img&&x.img.startsWith('data:image')&&x.img.length>bl){bl=x.img.length;bi=i}});if(bi<0)break;w[bi]=Object.assign({},w[bi],{img:''})}return{v:1,p:P,w:JSON.stringify(w),sv:JSON.stringify(SV),ts:JSON.stringify(TS),open:OPEN,t:Date.now()}};
const sigNow=()=>JSON.stringify([P,W.map(w=>w.id+w.n+w.c+w.hex+(w.bought||'')),SV,TS,OPEN]);
const key=w=>(w.srcId||'')+'|'+w.n+'|'+w.c+'|'+w.hex;
function apply(d){
  const cw=JSON.parse(d.w||'[]'),cs=JSON.parse(d.sv||'[]'),ct=JSON.parse(d.ts||'null');
  const seen=new Set(cw.map(key));const merged=cw.concat(W.filter(w=>!seen.has(key(w))));
  let n=0;merged.forEach(w=>{w.id='w'+(++n);if(!w.img)w.img=svgUrl(gi(w))});
  W=merged;WN=n;
  const ss=new Set(cs.map(x=>JSON.stringify(x)));SV=cs.concat(SV.filter(x=>!ss.has(JSON.stringify(x))));
  if(ct&&(!TS||(ct.n||0)>=(TS.n||0)))TS=ct;
  if(d.p&&d.p.sh)P=Object.assign(P,d.p);
  if(d.open)OPEN=d.open;
  ls.s('sl_w',W.map(strip));ls.s('sl_sv',SV);ls.s('sl_taste',TS);ls.s('sl_p',P);ls.s('sl_open',OPEN);
  if(P.sh&&P.tn&&V==='login'){try{reset()}catch(e){}}
  WSIG='';PSIG='';
}
async function push(){if(!user||!ready())return;try{await doc().set(pack());lastSync=Date.now();lastSig=sigNow();err=''}catch(e){err='Could not sync. Will retry.'}draw()}
async function pull(){try{const s=await doc().get();if(s.exists){apply(s.data())}lastSig='';await push();}catch(e){err='Could not load your saved data.';draw()}}
setTimeout(()=>{if(!first){first=true;draw()}},4000);
auth.onAuthStateChanged(async u=>{first=true;user=u;if(u){try{ls.s('sl_guest',1)}catch(_){}if(V==='login')toast('Signed in as '+(u.displayName||u.email));await pull();if(V==='login'){V=(typeof k2ok=='function'&&k2ok())?'h2':'hero';draw()}}else{let g=0;try{g=ls.g('sl_guest')}catch(_){}if(V!=='login'&&!g){V='login'}draw()}});
auth.getRedirectResult().catch(e=>{err='Sign-in failed: '+(e.code||e.message);draw()});
setInterval(()=>{if(!user||!ready())return;const s=sigNow();if(s!==lastSig){clearTimeout(timer);timer=setTimeout(push,1500)}},4000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&user)pull()});
document.addEventListener('change',e=>{if(e.target&&e.target.id==='gc')agree=e.target.checked});
document.addEventListener('input',e=>{if(e.target&&e.target.id==='em'){const w=document.getElementById('bew');if(w)w.style.display=e.target.value.includes('@')?'none':'block'}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='pw'){const b=document.querySelector('[data-a=eml_go]');if(b)b.click()}});
const UD='@users.stylelist.app',isEm=v=>v.includes('@'),toEm=v=>isEm(v)?v:v.toLowerCase()+UD,shown=v=>(v||'').endsWith(UD)?v.slice(0,-UD.length):(v||'');
const fr=c=>({'auth/invalid-credential':'Email or password is not right. New here? Tap Create account.','auth/wrong-password':'Email or password is not right.','auth/invalid-login-credentials':'Email or password is not right. New here? Tap Create account.','auth/user-not-found':'No account with this name. Tap Create account.','auth/email-already-in-use':'This username or email already has an account. Tap Sign in, or pick another.','auth/weak-password':'Password needs 6 or more characters.','auth/invalid-email':'Please enter a valid username or email.','auth/missing-password':'Please enter your password.','auth/too-many-requests':'Too many tries. Please wait a few minutes.','auth/operation-not-allowed':'Password sign-up is not switched on yet. Please use Google, or tap Continue without an account.','auth/admin-restricted-operation':'Sign-up is switched off for now. Please use Google, or tap Continue without an account.','auth/configuration-not-found':'Sign-in is not set up yet. Please tap Continue without an account.','auth/unauthorized-domain':'This web address is not allowed for sign-in yet. Please tap Continue without an account.','auth/internal-error':'Something went wrong on our side. Please try again in a minute.','auth/user-disabled':'This account has been disabled.','auth/requires-recent-login':'Please sign in again.','auth/invalid-api-key':'Sign-in is not set up correctly yet. Please tap Continue without an account.','auth/network-request-failed':'No internet. Please try again.'}[c]||'Could not continue. Please try again. ('+(c||'unknown')+')');
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-a]');if(!b)return;let a=b.dataset.a;
  if(a==='lm_in'||a==='lm_up'){e.stopImmediatePropagation();mode=a==='lm_up'?'up':'in';err='';const x=document.getElementById('em'),y=document.getElementById('pw');if(x)em0=x.value.trim();if(y)pw0=y.value;const z=document.getElementById('be');if(z)be0=z.value.trim();draw();return}
  if(a==='pwv'){e.stopImmediatePropagation();const y=document.getElementById('pw');if(y){y.type=y.type==='password'?'text':'password';b.setAttribute('aria-pressed',y.type==='text');b.textContent=y.type==='text'?'Hide':'Show'}return}
  if(a==='eml_go'){a=mode==='up'?'eml_up':'eml_in';if(busy){e.stopImmediatePropagation();return}}
  if(a==='gin'||a==='gin2'){e.stopImmediatePropagation();if(a==='gin2')agree=true;if(!agree){toast('Please tick the agreement first');return}
    const pr=new firebase.auth.GoogleAuthProvider();pr.setCustomParameters({prompt:'select_account'});
    try{await auth.signInWithPopup(pr)}catch(x){if(x.code==='auth/popup-blocked'||x.code==='auth/operation-not-supported-in-this-environment'){try{await auth.signInWithRedirect(pr);return}catch(y){x=y}}if(x.code!=='auth/popup-closed-by-user'&&x.code!=='auth/cancelled-popup-request'){err='Sign-in failed: '+(x.code||x.message);draw()}}}
  else if(a==='eml_in'||a==='eml_up'||a==='eml_rs'){e.stopImmediatePropagation();const em=((document.getElementById('em')||{}).value||'').trim(),pw=(document.getElementById('pw')||{}).value||'';em0=em;pw0=pw;err='';
    if(!em){err='Please enter a username or email.';draw();return}
    if(isEm(em)){if(!/^\S+@\S+\.\S+$/.test(em)){err='Please enter a valid email.';draw();return}}else if(!/^[A-Za-z0-9._]{3,20}$/.test(em)){err='Username: 3 to 20 letters, numbers, . or _';draw();return}
    const unm=v=>v.toLowerCase(),look=async v=>{try{const d=await db.collection('usernames').doc(unm(v)).get();return d.exists?d.data():null}catch(_){return null}};
    if(a==='eml_rs'){busy=true;draw();try{let to=em;if(!isEm(em)){const d=await look(em);to=d&&d.email&&!d.email.endsWith(UD)?d.email:''}
        if(!to)err='No backup email is saved for this username, so it cannot be reset.';else{await auth.sendPasswordResetEmail(to);toast('Reset link sent to '+to.replace(/^(.).*(@.*)$/,'$1***$2'))}}catch(x){err=fr(x.code)}busy=false;draw();return}
    if(!pw){err='Please enter your password.';draw();return}
    if(a==='eml_up'&&pw.length<6){err='Password needs 6 or more characters.';draw();return}
    const bz=((document.getElementById('be')||{}).value||'').trim();be0=bz;
    const p2=(document.getElementById('pw2')||{}).value;if(a==='eml_up'&&p2!==undefined&&p2!==pw){err='The two passwords are not the same.';draw();return}if(a==='eml_up'&&!isEm(em)&&bz&&!/^\S+@\S+\.\S+$/.test(bz)){err='Backup email should look like name@gmail.com. Leave it empty if you do not want one.';draw();return}
    busy=true;draw();
    try{
      if(a==='eml_up'){
        if(isEm(em)){await auth.createUserWithEmailAndPassword(em,pw)}
        else{if(await look(em)){err='This username is taken. Pick another.';busy=false;draw();return}
          const ae=(bz&&/^\S+@\S+\.\S+$/.test(bz))?bz:toEm(em);await auth.createUserWithEmailAndPassword(ae,pw);
          try{await auth.currentUser.updateProfile({displayName:em})}catch(_){}
          try{await db.collection('usernames').doc(unm(em)).set({uid:auth.currentUser.uid,email:ae})}catch(_){toast('Saved. If username sign-in fails, sign in with '+ae+' instead.')}}
      }else{
        let ae=em;if(!isEm(em)){const d=await look(em);ae=d&&d.email?d.email:toEm(em)}
        await auth.signInWithEmailAndPassword(ae,pw)}
      pw0='';be0=''
    }catch(x){err=fr(x.code);if(x.code==='auth/email-already-in-use')mode='in';if(x.code==='auth/user-not-found')mode='up'}
    busy=false;draw()}
  else if(a==='gout'){e.stopImmediatePropagation();try{await push()}catch(_){}try{await auth.signOut()}catch(_){}['sl_guest','sl_w','sl_sv','sl_taste','sl_p','sl_open','sl_k2p','sl_k2b','sl_k2later','sl_gone','sl_pend'].forEach(k=>{try{localStorage.removeItem(k)}catch(_){}});location.reload()}
  else if(a==='gdel'){e.stopImmediatePropagation();if(!confirm('Delete your cloud data and account? Data on this phone stays until you clear it.'))return;
    try{await doc().delete();try{await user.delete()}catch(_){await auth.signOut()}toast('Your cloud data was deleted')}catch(x){toast('Could not delete. Try again.')}}
},true);
window.SLSYNC={on:true,be:()=>be0,mode:()=>mode,busy:()=>busy,pw:()=>pw0,wait:()=>!first,err:()=>err,em:()=>em0,acct:()=>user?`<section class="k2acc" aria-label="Account"><b>Your account</b><p>Signed in as ${esc(shown(user.email).includes('@')?(user.displayName||user.email):shown(user.email))}</p><button type="button" class="btn k2alt" data-a="gout">Sign out or switch account</button><button type="button" class="k2lk" data-a="gdel">Delete my cloud data</button></section>`:'',card(mini){
  if(user)return`<div class="card"><b>Signed in</b><br><span class="m">${esc(user.email||'')}${lastSync?' · saved '+new Date(lastSync).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):''}</span>${err?`<p class="m" style="color:#C5221A">${esc(err)}</p>`:''}<p class="m">Your profile, wardrobe and saved looks are backed up and come back on any phone when you sign in. Your face and body photo are never uploaded.</p><button class="btn s" data-a="gout">Sign out</button><button class="btn l" data-a="gdel">Delete my cloud data</button></div>`;
  return`<div class="card"><b>${mini?'Already a member? Restore your data':'Save your profile'}</b><p class="m">Sign in with Google to keep your profile, wardrobe and saved looks safe and get them back on any phone. We store your style choices and wardrobe pieces. We never upload your face or body photo.</p>${err?`<p class="m" style="color:#C5221A">${esc(err)}</p>`:''}<label class="row m" style="gap:10px;align-items:flex-start"><input type="checkbox" id="gc" ${agree?'checked':''} style="width:22px;height:22px;flex:none;margin-top:2px"><span>I agree to the <a href="privacy.html" target="_blank" rel="noopener">Privacy Policy</a> and to saving this data to my account.</span></label><button class="btn" data-a="gin">Continue with Google</button></div>`}};
draw();
})();
