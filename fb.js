import {initializeApp} from 'firebase/app';
import {getAuth,signInWithEmailAndPassword,onAuthStateChanged} from 'firebase/auth';
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,collection,doc,setDoc,deleteDoc,onSnapshot,arrayUnion,query,orderBy,limit} from 'firebase/firestore';
export function connect(cfg,onReady,status,askLogin){
  const app=initializeApp(cfg),auth=getAuth(app),db=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})});
  let signed=false,started=false;
  const watch=(q,cb)=>onSnapshot(q,s=>{status(!s.metadata.fromCache);cb(s.docChanges().map(c=>({type:c.type=='removed'?'remove':'upsert',id:c.doc.id,data:c.doc.data()})))},()=>status(false));
  const api={ready:()=>signed,
    setM:(id,o)=>setDoc(doc(db,'machines',id),{d:JSON.stringify(o),u:o.u||0}),delM:id=>deleteDoc(doc(db,'machines',id)),
    setS:(id,o)=>setDoc(doc(db,'sessions',id),{d:JSON.stringify(o),start:o.start}),delS:id=>setDoc(doc(db,'sessions',id),{del:1,start:''}),
    ops:l=>setDoc(doc(db,'meta','ops'),{list:arrayUnion(...l)},{merge:true}),
    setL:(id,o)=>setDoc(doc(db,'live',id),{d:JSON.stringify(o)}),delL:id=>deleteDoc(doc(db,'live',id)),
    onM:cb=>watch(collection(db,'machines'),cb),onS:cb=>watch(query(collection(db,'sessions'),orderBy('start','desc'),limit(400)),cb),onL:cb=>watch(collection(db,'live'),cb),
    onOps:cb=>onSnapshot(doc(db,'meta','ops'),s=>cb(s.exists()?s.data().list||[]:[]),()=>{})};
  onAuthStateChanged(auth,u=>{signed=!!u;if(u){status(true);if(!started){started=true;onReady(api)}}else{status(false,'Masuk');askLogin()}});
  return{login:pw=>signInWithEmailAndPassword(auth,cfg.loginEmail,pw)};
}
