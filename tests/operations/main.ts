import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { VqUpload,VqTransfer, type VqUploadFile, type VqTransferMove, type VqUploadRejection } from '../../lib/operations';

@Component({selector:'app-root',imports:[VqUpload,VqTransfer],styles:[`main{background:Canvas;color:CanvasText;display:grid;gap:1rem;min-width:0;padding:.5rem}section{display:flex;gap:.4rem;flex-wrap:wrap}output{max-width:100%;overflow-wrap:anywhere}`],template:`
<section><button id="theme" (click)="dark.set(!dark())">Theme</button><button id="rtl" (click)="rtl.set(!rtl())">RTL</button><button id="locked" (click)="locked.set(!locked())">Disable</button><button id="single" (click)="multiple.set(false)">Single</button><button id="clear" (click)="files.set([])">Clear</button><button id="progress" (click)="setProgress()">Progress</button><button id="protect" (click)="setProtected()">Protect</button><button id="targetlock" (click)="targetDisabled.set(!targetDisabled())">Disable target</button></section>
<main [style.color-scheme]="dark()?'dark':'light'" [attr.dir]="rtl()?'rtl':'ltr'">
<vq-upload id="upload" [(files)]="files" [multiple]="multiple()" [disabled]="locked()" accept=".txt,image/*" [maxSizeBytes]="8" [maxCount]="2" (accepted)="accepted.set($event.length)" (rejected)="setRejected($event)" (removed)="removed.set($event.name)" />
<output id="files">{{fileNames()}}</output><output id="accepted">{{accepted()}}</output><output id="rejected">{{rejected()}}</output><output id="removed">{{removed()}}</output>
<vq-upload id="no-drop" [dropEnabled]="false" />
<vq-transfer id="transfer" [items]="items" [(targetKeys)]="targetKeys" [(selectedKeys)]="selectedKeys" [disabled]="locked()" [targetDisabled]="targetDisabled()" (moved)="move.set($event)" />
<output id="target">{{targetKeys().join(',')}}</output><output id="selected">{{selectedKeys().join(',')}}</output><output id="moved">{{move()?.direction}}:{{move()?.keys?.join(',')}}</output>
</main>`})
class App{
 dark=signal(false);rtl=signal(false);locked=signal(false);multiple=signal(true);targetDisabled=signal(false);
 files=signal<readonly VqUploadFile[]>([]);accepted=signal(0);rejected=signal('');removed=signal('');
 targetKeys=signal<readonly string[]>(['d']);selectedKeys=signal<readonly string[]>([]);move=signal<VqTransferMove|null>(null);
 items=[{id:'a',label:'Alpha',description:'First project'},{id:'b',label:'Beta'},{id:'c',label:'Blocked',disabled:true},{id:'d',label:'Delta'},{id:'e',label:'Epsilon '+ 'long '.repeat(45)}];
 fileNames(){return this.files().map(f=>f.name+':'+!!f.file).join(',');}
 setRejected(events:readonly VqUploadRejection[]){this.rejected.set(events.map(e=>e.reason).join(','));}
 setProgress(){this.files.update(fs=>fs.map(f=>({...f,status:'uploading',progress:45})));}
 setProtected(){this.files.update(fs=>fs.map(f=>({...f,removable:false,status:'success'})));}
}
bootstrapApplication(App);
