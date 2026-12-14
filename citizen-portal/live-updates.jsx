import React,{useEffect,useRef,useState} from 'react';
import {io} from 'socket.io-client';

export function LiveUpdates({token,api,onChange,t}){
 const [connection,setConnection]=useState('Connecting'),[data,setData]=useState({items:[],unread:0,readThrough:null}),[error,setError]=useState(''),[saving,setSaving]=useState(false);
 const changeRef=useRef(onChange),reloadRef=useRef(null);
 changeRef.current=onChange;
 useEffect(()=>{
  let active=true,sequence=0;
  const controller=new AbortController();
  const reload=async()=>{
   const id=++sequence;
   try{
    const r=await fetch(api+'/notifications',{headers:{Authorization:'Bearer '+token},signal:controller.signal});
    if(!r.ok)throw Error('Notification history unavailable');
    const result=await r.json();
    if(!Array.isArray(result.items))throw Error('Invalid notification response');
    if(active&&id===sequence){setData(result);setError('');}
   }catch(e){if(active&&id===sequence)setError(e.message);}
  };
  reloadRef.current=reload;
  const socket=io(new URL(api,window.location.origin).origin,{auth:{token},autoConnect:false});
  const changed=()=>{void changeRef.current();void reload();};
  socket.on('connect',()=>{if(active){setConnection('Live');changed();}});
  socket.on('disconnect',()=>{if(active)setConnection(socket.active?'Reconnecting':'Offline — sign in again');});
  socket.on('connect_error',()=>{if(active)setConnection(socket.active?'Reconnecting':'Offline — sign in again');});
  socket.on('issues:changed',changed);
  socket.on('notifications:changed',reload);
  socket.connect();void reload();
  return()=>{active=false;controller.abort();reloadRef.current=null;socket.disconnect();};
 },[token,api]);
 async function markRead(){
  if(!data.readThrough||saving)return;
  setSaving(true);
  try{
   const r=await fetch(api+'/notifications/read',{method:'PATCH',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({through:data.readThrough})});
   if(!r.ok)throw Error('Could not mark notifications read');
   await reloadRef.current?.();
  }catch(e){setError(e.message);}finally{setSaving(false);}
 }
 return <section className="live-panel"><div className="section-head"><h3>{t('Notifications')} {data.unread>0&&<span className="live-count">{data.unread} {t('unread')}</span>}</h3><span className="live-state" data-live={connection==='Live'} role="status">{t(connection)}</span></div><p className="muted">Recent activity on reports you can access. Updates arrive while this portal is open.</p>{error&&<p className="error" role="alert">{error}</p>}<details><summary>{t('View activity')} ({data.items.length})</summary><div className="actions"><button type="button" className="secondary" onClick={()=>reloadRef.current?.()}>{t("Reload notifications")}</button><button type="button" disabled={saving||!data.unread} onClick={markRead}>{t(saving?'Saving…':'Mark all read')}</button></div><ul className="live-list">{data.items.map(i=><li key={i._id}><strong>{i.title}</strong><span>{t(i.status)} · {new Date(i.at).toLocaleString()} {i.read?'':' · '+t('New')}</span></li>)}</ul>{!data.items.length&&<p className="muted">{t("No recent activity.")}</p>}</details></section>;
}
