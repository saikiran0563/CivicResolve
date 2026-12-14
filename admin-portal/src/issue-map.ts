import {AfterViewInit,Component,ElementRef,Input,OnChanges,OnDestroy,ViewChild} from '@angular/core';
import * as L from 'leaflet';

export interface MapIssue {
  title:string; category:string; priority:number; status:string;
  location:{coordinates:number[]};
}
@Component({
  selector:'issue-map',
  standalone:true,
  template:'<div #canvas class="map" aria-label="Map of reported community issues"></div>',
  styles:['.map{height:clamp(250px,48vh,440px);width:100%;border-radius:12px;background:#e1ebe7}']
})
export class IssueMap implements AfterViewInit,OnChanges,OnDestroy {
  @Input() issues:MapIssue[]=[];
  @Input() hotspots:{latitude:number;longitude:number;count:number;high_priority:number;radius_m:number}[]=[];
  @ViewChild('canvas',{static:true}) canvas!:ElementRef<HTMLDivElement>;
  private map?:L.Map;
  private markers?:L.LayerGroup;
  private observer?:ResizeObserver;
  ngAfterViewInit(){
    this.map=L.map(this.canvas.nativeElement,{scrollWheelZoom:false}).setView([0,0],2);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
      maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(this.map);
    this.markers=L.layerGroup().addTo(this.map);
    if(typeof ResizeObserver!=='undefined'){this.observer=new ResizeObserver(()=>this.map?.invalidateSize({pan:false}));this.observer.observe(this.canvas.nativeElement);}
    this.render();
  }
  ngOnChanges(){this.render();}
  ngOnDestroy(){this.observer?.disconnect();this.map?.remove();}
  private render(){
    if(!this.map||!this.markers)return;
    this.markers.clearLayers();
    const points:L.LatLngTuple[]=[];
    for(const i of this.issues){
      const [lng,lat]=i.location.coordinates;
      if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)continue;
      const point:L.LatLngTuple=[lat,lng]; points.push(point);
      const color=i.status==='resolved'?'#16815f':i.priority>=4?'#b52d38':'#cc8612';
      const content=document.createElement('div');
      const title=document.createElement('strong');title.textContent=i.title;
      const detail=document.createElement('p');detail.textContent=i.category+' · '+i.status.replaceAll('_',' ')+' · priority '+i.priority+'/5';
      content.append(title,detail);
      L.circleMarker(point,{radius:9,color,fillColor:color,fillOpacity:0.8,weight:2}).bindPopup(content).addTo(this.markers);
    }
    for(const h of this.hotspots){
      const center:L.LatLngTuple=[h.latitude,h.longitude];points.push(center);
      const info=document.createElement('div');info.textContent=h.count+' open reports · '+h.high_priority+' high priority';
      L.circle(center,{radius:Math.max(35,h.radius_m),color:'#7c3aed',weight:2,fillOpacity:.12}).bindPopup(info).addTo(this.markers);
    }
    if(points.length)this.map.fitBounds(L.latLngBounds(points),{padding:[28,28],maxZoom:16});
  }
}
