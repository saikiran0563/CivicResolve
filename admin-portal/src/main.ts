import {Component} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';

interface History {status:string;note:string;at:string;photo?:string}
interface Issue {_id:string;title:string;description:string;category:string;priority:number;status:string;duplicateIds:string[];location:{coordinates:number[]};photo?:string;history:History[];createdAt:string}
interface Worker {_id:string;email:string}
@Component({
 selector:'app-root',
 standalone:true,
 imports:[CommonModule,FormsModule],
 template:`
 <header><div><h1>CivicResolve</h1><p>Operations console · Community maintenance</p></div><button *ngIf="token" (click)="logout()">Sign out</button></header>
 <main><p *ngIf="error" class="error" role="alert">{{error}}</p>
 <section *ngIf="!token"><h2>Administrator sign in</h2><form (ngSubmit)="login()"><label for="email">Email</label><input id="email" name="email" type="email" [(ngModel)]="email" required><label for="password">Password</label><input id="password" name="password" type="password" [(ngModel)]="password" required><button [disabled]="busy">Sign in</button></form></section>
 <ng-container *ngIf="token">
 <div class="grid"><section *ngFor="let s of stats"><p>{{s.label}}</p><h2>{{s.count}}</h2></section></div>
 <section><h2>Incident queue</h2><p>Priority suggestions require human review. Potential duplicates are not automatically merged.</p><button (click)="load()" [disabled]="busy">Refresh</button><label for="filter">Status</label><select id="filter" [(ngModel)]="filter"><option *ngFor="let s of statuses" [value]="s">{{s}}</option></select></section>
 <article *ngFor="let i of visible"><span class="pill">{{i.status}}</span><h3>{{i.title}}</h3><p>{{i.description}}</p><p>{{i.category}} · priority {{i.priority}}/5 · {{i.location.coordinates[1]}}, {{i.location.coordinates[0]}}</p><p *ngIf="i.duplicateIds.length">Potential duplicate IDs: {{i.duplicateIds.join(', ')}}</p><img *ngIf="i.photo" [src]="i.photo" alt="Issue photo">
 <form *ngIf="i.status==='reported'" (ngSubmit)="assign(i)"><label [for]="'worker'+i._id">Assign worker</label><select [id]="'worker'+i._id" [name]="'worker'+i._id" [(ngModel)]="selected[i._id]" required><option [ngValue]="undefined">Select worker</option><option *ngFor="let w of workers" [value]="w._id">{{w.email}}</option></select><button [disabled]="busy||!selected[i._id]">Assign</button></form>
 <h4>History</h4><ul><li *ngFor="let h of i.history">{{h.at | date:'medium'}} — {{h.note}}<div *ngIf="h.photo"><img [src]="h.photo" alt="Maintenance evidence"></div></li></ul></article>
 </ng-container></main>`,
 styles:[`:host{display:block;min-height:100vh;background:#eff5f3;color:#18342f;font:16px system-ui}header{background:#124c42;color:white;padding:20px;display:flex;justify-content:space-between;align-items:center}h1,h2,h3{margin-top:0}header h1,header p{margin:4px 0}main{max-width:1100px;margin:24px auto;padding:0 16px}section,article{background:white;border:1px solid #d6e4df;border-radius:14px;padding:20px;margin-bottom:16px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px}label{display:block;font-weight:600;margin:10px 0 4px}input,select{box-sizing:border-box;width:100%;padding:10px;border:1px solid #aabfba;border-radius:8px;font:inherit}button{margin-top:10px;padding:10px 15px;border:0;background:#126b58;color:white;font:inherit;border-radius:8px;cursor:pointer}button:disabled{opacity:.5}.pill{display:inline-block;background:#e1efe9;border-radius:99px;padding:4px 10px;font-size:13px}.error{background:#fce8e8;color:#9b2929;padding:12px}img{max-width:100%;max-height:220px;border-radius:8px}p{overflow-wrap:anywhere}`]
})
class App{
 token='';email='';password='';error='';busy=false;issues:Issue[]=[];workers:Worker[]=[];selected:Record<string,string|undefined>={};filter='all';statuses=['all','reported','assigned','in_progress','resolved'];
 get stats(){return [{label:'Total',count:this.issues.length},...this.statuses.slice(1).map(s=>({label:s.replaceAll('_',' '),count:this.issues.filter(i=>i.status===s).length}))];}
 get visible(){return this.issues.filter(i=>this.filter==='all'||i.status===this.filter).sort((a,b)=>b.priority-a.priority||a.createdAt.localeCompare(b.createdAt));}
 async api<T>(path:string,method='GET',body?:unknown):Promise<T>{const response=await fetch('http://localhost:3000/api'+path,{method,headers:{'Content-Type':'application/json',...(this.token?{Authorization:'Bearer '+this.token}:{})},...(body?{body:JSON.stringify(body)}:{})});const data=await response.json();if(!response.ok)throw Error(data.error||'Request failed');return data as T;}
 async login(){this.busy=true;this.error='';try{const d=await this.api<{role:string;token:string}>('/auth/login','POST',{email:this.email,password:this.password});if(d.role!=='admin')throw Error('Administrator account required');this.token=d.token;this.password='';await this.load();}catch(e){this.error=(e as Error).message;}finally{this.busy=false;}}
 async load(){this.error='';try{[this.issues,this.workers]=await Promise.all([this.api<Issue[]>('/issues'),this.api<Worker[]>('/workers')]);}catch(e){this.error=(e as Error).message;}}
 async assign(i:Issue){this.busy=true;this.error='';try{await this.api('/issues/'+i._id+'/assign','PATCH',{workerId:this.selected[i._id]});await this.load();}catch(e){this.error=(e as Error).message;}finally{this.busy=false;}}
 logout(){this.token='';this.issues=[];this.workers=[];this.selected={};this.error='';}
}
bootstrapApplication(App).catch(console.error);
