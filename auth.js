'use strict';
/* Real accounts through Firebase Authentication. Passwords go straight to Firebase over HTTPS;
   ReadEase never stores them. The Firebase code is only downloaded when it is needed. */
const FB='https://www.gstatic.com/firebasejs/13.5.1/firebase-';
const AUTH_ERRORS={
 'auth/email-already-in-use':['email','There’s already an account with this email. Try logging in.'],
 'auth/invalid-email':['email','Enter an email address like name@example.com.'],
 'auth/weak-password':['pw','Choose a stronger password.'],
 'auth/password-does-not-meet-requirements':['pw','Choose a stronger password, with a mix of letters and numbers.'],
 'auth/invalid-credential':['pw','That email and password don’t match. Check them, or reset your password.'],
 'auth/wrong-password':['pw','That email and password don’t match. Check them, or reset your password.'],
 'auth/user-not-found':['pw','That email and password don’t match. Check them, or reset your password.'],
 'auth/user-disabled':['','This account has been turned off.'],
 'auth/too-many-requests':['','Too many tries. Wait a few minutes, then try again.'],
 'auth/network-request-failed':['','We couldn’t connect. Check your internet and try again.'],
 'auth/popup-blocked':['','Your browser blocked the sign-in window. Allow pop-ups for this site, then try again.'],
 'auth/account-exists-with-different-credential':['','You already have an account with this email. Log in the way you did before.'],
 'auth/requires-recent-login':['','To keep your account safe, sign out and log in again first.'],
 'auth/operation-not-allowed':['','This way of signing in isn’t switched on yet.'],
 'auth/unauthorized-domain':['','Sign-in isn’t set up for this web address yet.']};
const CANCELLED=['auth/popup-closed-by-user','auth/cancelled-popup-request','auth/user-cancelled'];
const Auth={on:!!FIREBASE,user:null,m:null,a:null,loading:null,
 // Downloads Firebase once and waits until it knows whether someone is already logged in.
 ready(){return this.loading??=(async()=>{const[app,m]=await Promise.all([import(FB+'app.js'),import(FB+'auth.js')]);this.m=m;this.a=m.getAuth(app.initializeApp(FIREBASE));this.a.useDeviceLanguage();
   await new Promise(r=>m.onAuthStateChanged(this.a,u=>{this.user=u;authChanged(u);r()}))})().catch(e=>{this.loading=null;throw e?.code?e:{code:'auth/network-request-failed'}})},
 async signup(name,email,pw){await this.ready();const{user}=await this.m.createUserWithEmailAndPassword(this.a,email,pw);await this.m.updateProfile(user,{displayName:name}).catch(()=>{});let sent=true;await this.m.sendEmailVerification(user).catch(()=>sent=false);return sent},
 async login(email,pw){await this.ready();await this.m.signInWithEmailAndPassword(this.a,email,pw)},
 async social(kind){await this.ready();const p=kind==='Apple'?new this.m.OAuthProvider('apple.com'):new this.m.GoogleAuthProvider();if(kind==='Apple'){p.addScope('email');p.addScope('name')}const r=await this.m.signInWithPopup(this.a,p);return!!this.m.getAdditionalUserInfo(r)?.isNewUser},
 async reset(email){await this.ready();await this.m.sendPasswordResetEmail(this.a,email).catch(e=>{if(e.code!=='auth/user-not-found')throw e})},
 async verify(){await this.ready();await this.m.sendEmailVerification(this.a.currentUser)},
 async out(){await this.ready();await this.m.signOut(this.a)},
 async remove(){await this.ready();await this.m.deleteUser(this.a.currentUser)}};
// Keeps the screen in step with the real login state.
function authChanged(u){const was=S.signed;S.signed=!!u;S.email=u?.email||'';if(u&&!S.name&&u.displayName)S.name=u.displayName.split(' ')[0].slice(0,40);save();if(was&&!u&&!authBusy){closeSheet();go('login')}else if(!R.b&&!dlg.open&&/^#\/(settings|account)/.test(location.hash))redraw()}
const authMessage=e=>AUTH_ERRORS[e?.code]||['','Something went wrong. Please try again.'];
// Runs one sign-in step at a time and shows a clear message if it fails. Returns undefined on failure.
let authBusy=false;
async function attempt(fn){if(authBusy)return;authBusy=true;const bs=$$('form[data-s] .btn,[data-a=social],[data-a=forgot],[data-a=signout2],[data-a=delacc2]');bs.forEach(b=>{b.disabled=true});document.body.setAttribute('aria-busy','true');
 try{return{value:await fn()}}catch(e){if(!CANCELLED.includes(e?.code)){if(!AUTH_ERRORS[e?.code])console.warn('Sign-in problem:',e?.code||e);const[f,m]=authMessage(e);if(f&&$('form[data-s=signup],form[data-s=login]')){U.errs={[f]:m};redraw();$('.bad')?.focus()}else toast(m)}}
 finally{authBusy=false;document.body.removeAttribute('aria-busy');bs.forEach(b=>{b.disabled=false})}}
