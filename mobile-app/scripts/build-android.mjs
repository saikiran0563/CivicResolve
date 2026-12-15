import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
const raw=process.env.VITE_API_URL;
let url;
try{url=new URL(raw);}catch{console.error('Set VITE_API_URL to the deployed HTTPS API URL ending in /api');process.exit(1);}
if(url.protocol!=='https:'||url.pathname!=='/api'||url.search||url.hash||url.username||url.password||['localhost','127.0.0.1','10.0.2.2'].includes(url.hostname)){
 console.error('Android build requires a reachable HTTPS API URL ending in /api (not localhost).');process.exit(1);
}
function run(command,args){
 const result=spawnSync(process.execPath,[command,...args],{stdio:'inherit',env:process.env});
 if(result.error||result.status!==0)process.exit(result.status||1);
}
run('node_modules/vite/bin/vite.js',['build']);
if(!existsSync('android'))run('node_modules/@capacitor/cli/bin/capacitor',['add','android']);
run('node_modules/@capacitor/cli/bin/capacitor',['sync','android']);
console.log('Android project synchronized. Open Android Studio with npx cap open android.');
