(function(root){
'use strict';
// Same public Firebase project as Briefings; separate collection to protect its existing documents.
const CONFIG={"apiKey":"AIzaSyBB7iB8w7c_MtWgrKopi1y1lZ283noWDug","authDomain":"airmanship-briefings.firebaseapp.com","projectId":"airmanship-briefings","storageBucket":"airmanship-briefings.firebasestorage.app","messagingSenderId":"465277027858","appId":"1:465277027858:web:3d3c7dccc350306fb5bacb"};
// Explicit sign-in only. Read/write a separate per-user Cards document.
// Never writes Briefings' users/{uid}. CheckWX credentials are stored separately.
function attach({box,getState,adopt,hasData}){
  let sdk,auth,db,user,unsub,ref,ready=false,dirty=false,base=null,pending=null,timer,status='Not signed in',busy=false,writingRev=null;
  const clean=s=>{const copy=JSON.parse(JSON.stringify(s));delete copy.cur;return copy};
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const valid=s=>s&&typeof s==='object'&&Array.isArray(s.sectors)&&s.sectors.length===4&&s.sectors.every(x=>x&&typeof x==='object'&&!Array.isArray(x));
  function render(){
    box.replaceChildren();
    const line=document.createElement('p');line.className='sub';line.textContent=status;box.append(line);
    const btn=(label,fn)=>{const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=label;b.disabled=busy;b.onclick=fn;box.append(b)};
    if(pending){
      btn('Use cloud data',()=>resolve(true));btn('Keep this device',()=>resolve(false));
    }else if(!user){btn('Sign in with Google',signIn)}
    else{btn('Sync now',()=>{if(ready){dirty=true;push()}});btn('Sign out',signOut)}
    const h=document.createElement('details');h.className='help-card';
    const sum=document.createElement('summary');sum.textContent='Sync information';
    const p=document.createElement('p');p.className='sub';p.textContent='Optional: sync your Cards flight data, extracted NOTAMs and weather across devices signed in to the same Google account. Your CheckWX key stays local. Do not use cloud sync for confidential documents without authorization. Cloud setup and connectivity are required.';
    h.append(sum,p);box.append(h);
  }
  async function init(){
    if(sdk)return;
    const mods=await Promise.all(['app','auth','firestore'].map(n=>import('https://www.gstatic.com/firebasejs/10.13.0/firebase-'+n+'.js')));
    sdk=Object.assign({},...mods);
    const app=sdk.initializeApp(CONFIG,'airmanship-cards');
    auth=sdk.getAuth(app);db=sdk.getFirestore(app);
    // Session-local sign in is explicit to avoid unexpectedly transmitting local data after a reload.
    await sdk.setPersistence(auth,sdk.browserSessionPersistence);
  }
  async function signIn(){
    if(busy)return;
    if(!sdk){busy=true;status='Connecting to Google…';render();try{await init()}catch(e){sdk=null;status='Cloud setup unavailable. Local data unchanged.';busy=false;render();return}busy=false;status='Ready. Tap Sign in with Google again.';render();return}
    busy=true;render();
    try{
      const res=await sdk.signInWithPopup(auth,new sdk.GoogleAuthProvider());
      user=res.user;ref=sdk.doc(db,'cardsUsers',user.uid);
      ready=false;dirty=false;base=null;pending=null;
      if(unsub)unsub();
      unsub=sdk.onSnapshot(ref,{includeMetadataChanges:true},snap=>{
        if(snap.metadata.hasPendingWrites||snap.metadata.fromCache)return;
        const data=snap.data(),incoming=data?.state;
        const rev=data?.rev||null;
        if(writingRev&&rev===writingRev)return;
        if(incoming&&!valid(incoming)){status='Cloud document format not recognized; no data changed.';ready=false;render();return}
        if(!ready){
          ready=true;base=rev;
          const local=clean(getState());
          if(incoming&&!same(incoming,local)){
            if(hasData(local)){pending={incoming,rev};status='Cloud and device contain different Cards data. Choose which to keep.'}
            else if(!adopt(incoming)){status='Could not save cloud data on device.';ready=false}
            else status='Synced from Google';
          }else if(!incoming&&hasData(local)){dirty=true;status='Connected · saving local Cards';schedule()}
          else status='Connected';
        }else if(rev!==base){
          if(incoming&&same(incoming,clean(getState()))){base=rev;dirty=false;status='Synced'}
          else if(dirty||pending){pending={incoming,rev};status='Cards changed on another device. Choose which to keep.'}
          else if(incoming&&adopt(incoming)){base=rev;status='Synced from Google'}
          else{ready=false;status='Cloud changed or device storage unavailable. No local data deleted.'}
        }
        render();
      },()=>{ready=false;status='Cloud access denied or unavailable. Cards data remains local. Check Firebase configuration/rules.';render()});
      status='Waiting for cloud data…';
    }catch(e){status='Google sign-in failed or was canceled. Local data unchanged.'}
    finally{busy=false;render()}
  }
  function schedule(){clearTimeout(timer);if(ready&&!pending&&dirty)timer=setTimeout(push,1000)}
  function changed(){if(!user)return;dirty=true;schedule()}
  async function push(){
    if(!ready||pending||!user||busy||!dirty)return;
    clearTimeout(timer);
    const payload=clean(getState());
    if(new TextEncoder().encode(JSON.stringify(payload)).length>750000){status='Cards data too large to sync safely. Local data retained.';render();return}
    const expected=base,newRev=crypto.randomUUID();
    writingRev=newRev;busy=true;status='Syncing…';render();
    try{
      const result=await sdk.runTransaction(db,async tx=>{
        const snap=await tx.get(ref),remote=snap.data(),rev=remote?.rev||null;
        if(rev!==expected)return {conflict:true,incoming:remote?.state,rev};
        tx.set(ref,{state:payload,rev:newRev,savedAt:sdk.serverTimestamp()});
        return {conflict:false};
      });
      if(result.conflict){pending={incoming:result.incoming,rev:result.rev};status='Cards changed on another device. Choose which to keep.'}
      else{base=newRev;dirty=!same(payload,clean(getState()));status='Synced · '+(user.email||'Google')}
    }catch(e){dirty=true;status='Could not sync. Local data retained; try Sync now when online.'}
    finally{writingRev=null;busy=false;render();if(dirty&&!pending&&status.startsWith('Synced'))schedule()}
  }
  function resolve(useCloud){
    if(!pending)return;
    const p=pending;
    if(useCloud){
      if(!valid(p.incoming)||!adopt(p.incoming)){status='Cloud data unavailable or cannot be saved locally.';render();return}
      base=p.rev;dirty=false;pending=null;status='Synced from Google';
    }else{base=p.rev;pending=null;dirty=true;status='Keeping this device';schedule()}
    render();
  }
  async function signOut(){
    if(dirty&&!confirm('Unsynced changes will stay on this device. Sign out?'))return;
    clearTimeout(timer);if(unsub)unsub();unsub=null;ready=false;pending=null;dirty=false;
    try{await sdk.signOut(auth)}catch(e){}
    user=null;ref=null;base=null;status='Signed out. Local data retained.';render();
  }
  render();
  return {changed};
}
root.CardsCloud={attach};
})(window);
