import {Component,Input,Output,EventEmitter,OnChanges,OnDestroy,NgZone,inject} from '@angular/core';
import {CommonModule} from '@angular/common';
import {LanguageService} from './language';
import {API} from './api-config';
import {io,Socket} from 'socket.io-client';
interface Notice {_id:string;title:string;status:string;at:string;read:boolean}
interface NoticeData {items:Notice[];unread:number;readThrough:string|null}
@Component({
 selector:'live-updates',standalone:true,imports:[CommonModule],
 template:`<section class="live-panel"><div class="section-head"><h3>{{t('Notifications')}} <span *ngIf="data.unread" class="live-count">{{data.unread}} {{t('unread')}}</span></h3><span class="live-state" [attr.data-live]="connection==='Live'" role="status">{{t(connection)}}</span></div><p class="muted">Recent activity on reports you can access. Updates arrive while this portal is open.</p><p class="error" role="alert" *ngIf="error">{{error}}</p><details><summary>{{t('View activity')}} ({{data.items.length}})</summary><div class="actions"><button type="button" class="secondary" (click)="reload()">{{t('Reload notifications')}}</button><button type="button" (click)="markRead()" [disabled]="saving||!data.unread">{{t(saving?'Saving…':'Mark all read')}}</button></div><ul class="live-list"><li *ngFor="let i of data.items"><strong>{{i.title}}</strong><span>{{t(i.status)}} · {{i.at | date:'medium'}} {{i.read?'':' · '+t('New')}}</span></li></ul><p class="muted" *ngIf="!data.items.length">{{t('No recent activity.')}}</p></details></section>`
})
export class LiveUpdates implements OnChanges,OnDestroy{
 private language=inject(LanguageService);t(key:string){return this.language.t(key);}
 @Input() token='';@Output() changed=new EventEmitter<void>();
 data:NoticeData={items:[],unread:0,readThrough:null};connection='Connecting';error='';saving=false;
 private socket?:Socket;private zone=inject(NgZone);private sequence=0;private destroyed=false;
 private readonly api=API;
 ngOnChanges(){
  this.socket?.disconnect();this.sequence++;this.data={items:[],unread:0,readThrough:null};this.connection='Connecting';
  if(!this.token)return;
  const socket=io(new URL(this.api,window.location.origin).origin,{auth:{token:this.token},autoConnect:false});this.socket=socket;
  const changed=()=>this.zone.run(()=>{this.changed.emit();void this.reload();});
  socket.on('connect',()=>this.zone.run(()=>{this.connection='Live';changed();}));
  socket.on('disconnect',()=>this.zone.run(()=>{this.connection=socket.active?'Reconnecting':'Offline — sign in again';}));
  socket.on('connect_error',()=>this.zone.run(()=>{this.connection=socket.active?'Reconnecting':'Offline — sign in again';}));
  socket.on('issues:changed',changed);socket.on('notifications:changed',()=>this.zone.run(()=>void this.reload()));
  socket.connect();void this.reload();
 }
 async reload(){
  const id=++this.sequence;
  try{const r=await fetch(this.api+'/notifications',{headers:{Authorization:'Bearer '+this.token}});if(!r.ok)throw Error('Notification history unavailable');const result:NoticeData=await r.json();if(!Array.isArray(result.items))throw Error('Invalid notification response');if(!this.destroyed&&id===this.sequence){this.data=result;this.error='';}}
  catch(e){if(!this.destroyed&&id===this.sequence)this.error=(e as Error).message;}
 }
 async markRead(){if(!this.data.readThrough||this.saving)return;this.saving=true;try{const r=await fetch(this.api+'/notifications/read',{method:'PATCH',headers:{Authorization:'Bearer '+this.token,'Content-Type':'application/json'},body:JSON.stringify({through:this.data.readThrough})});if(!r.ok)throw Error('Could not mark notifications read');await this.reload();}catch(e){this.error=(e as Error).message;}finally{this.saving=false;}}
 ngOnDestroy(){this.destroyed=true;this.sequence++;this.socket?.disconnect();}
}
