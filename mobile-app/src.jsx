import React,{useState,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {IonApp,IonPage,IonHeader,IonToolbar,IonTitle,IonContent,IonButton,setupIonicReact} from '@ionic/react';
import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
setupIonicReact();
const API=import.meta.env.VITE_API_URL||'http://localhost:3000/api';
async function api(path,token='',method='GET',body){const r=await fetch(API+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});const d=await r.json();if(!r.ok)throw Error(d.error||'Request failed');return d;}
function readPhoto(file){return new Promise((resolve,reject)=>{if(!file?.size)return resolve(undefined);if(file.size>1000000||!['image/jpeg','image/png','image/webp'].includes(file.type))return reject(Error('JPEG, PNG or WebP under 1 MB required'));const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(Error('Photo read failed'));r.readAsDataURL(file);});}
function App(){
 const [token,setToken]=useState(''),[issues,setIssues]=useState([]),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function load(t=token){try{setError('');setIssues(await api('/issues',t));}catch(e){setError(e.message);}}
 useEffect(()=>{if(token)load(token);},[token]);
 async function login(e){e.preventDefault();setBusy(true);setError('');try{const f=new FormData(e.currentTarget);const d=await api('/auth/login','','POST',{email:f.get('email'),password:f.get('password')});if(d.role!=='worker')throw Error('Worker account required');setToken(d.token);}catch(e){setError(e.message);}finally{setBusy(false);}}
 async function update(e,i){e.preventDefault();setBusy(true);setError('');try{const f=new FormData(e.currentTarget);await api('/issues/'+i._id+'/status',token,'PATCH',{status:i.status==='assigned'?'in_progress':'resolved',note:f.get('note'),photo:await readPhoto(f.get('photo'))});await load();}catch(e){setError(e.message);}finally{setBusy(false);}}
 return <IonApp><IonPage><IonHeader><IonToolbar><IonTitle>CivicResolve · Field Work</IonTitle></IonToolbar></IonHeader><IonContent><main>{error&&<p className="error" role="alert">{error}</p>}{!token?<section><h2>Worker sign in</h2><form onSubmit={login}><label htmlFor="email">Email</label><input id="email" name="email" type="email" required/><label htmlFor="password">Password</label><input id="password" name="password" type="password" required/><button disabled={busy}>Sign in</button></form></section>:<><IonButton onClick={()=>load()}>Refresh assignments</IonButton><IonButton fill="outline" onClick={()=>{setToken('');setIssues([]);setError('');}}>Sign out</IonButton><h2>Assigned issues ({issues.length})</h2>{issues.map(i=><article key={i._id}><span className="pill">{i.status.replaceAll('_',' ')}</span><h3>{i.title}</h3><p>{i.description}</p><p>Priority {i.priority}/5 · {i.category}</p><p>Location: {i.location.coordinates[1]}, {i.location.coordinates[0]}</p>{i.photo&&<img className="evidence" src={i.photo} alt="Issue photo"/>}{['assigned','in_progress'].includes(i.status)&&<form onSubmit={e=>update(e,i)}><label htmlFor={'note'+i._id}>Work notes</label><textarea id={'note'+i._id} name="note" required minLength={3} maxLength={500}/><label htmlFor={'photo'+i._id}>Evidence photo (optional)</label><input id={'photo'+i._id} name="photo" type="file" accept="image/jpeg,image/png,image/webp"/><button disabled={busy}>{i.status==='assigned'?'Start work':'Mark resolved'}</button></form>}<ul>{i.history.map((h,j)=><li key={j}>{h.note}</li>)}</ul></article>)}</>}</main></IonContent></IonPage></IonApp>;
}
createRoot(document.getElementById('root')).render(<App/>);
