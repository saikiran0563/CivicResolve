import express from 'express';
import {allowedOrigins,issueSort} from './security.js';
import {createServer} from 'node:http';
import {Server} from 'socket.io';
import {userRoom,ADMIN_ROOM,emitIssueChanged,notificationPipeline} from './realtime.js';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cors from 'cors';
import helmet from 'helmet';
import {rateLimit} from 'express-rate-limit';
import {credentials,reportInput,updateInput,allowedTransition,isObjectId} from './domain.js';

const {MONGO_URI,MONGO_USER,MONGO_PASSWORD,JWT_SECRET,ADMIN_EMAIL,ADMIN_PASSWORD,WORKER_EMAIL,WORKER_PASSWORD,INTELLIGENCE_URL='http://localhost:8000'}=process.env;
if(!MONGO_URI||!MONGO_USER||!MONGO_PASSWORD||!JWT_SECRET||JWT_SECRET.length<32||JWT_SECRET.startsWith('replace-'))throw Error('Set Mongo connection credentials and a unique JWT secret of at least 32 characters');
const app=express();
// Enabled only for the isolated deployment behind one trusted gateway.
if(process.env.TRUST_PROXY==='1')app.set('trust proxy',1);
app.use(helmet());
const origins=allowedOrigins(process.env.ALLOWED_ORIGINS);
app.disable('x-powered-by');
app.use('/api',(req,res,next)=>{res.set('Cache-Control','no-store');next();});
app.use(cors({origin:origins}));
const server=createServer(app);
const io=new Server(server,{cors:{origin:origins},allowRequest:(req,cb)=>cb(null,!req.headers.origin||origins.includes(req.headers.origin)),maxHttpBufferSize:16384,serveClient:false});
app.use(express.json({limit:'2mb'}));
const authLimit=rateLimit({windowMs:15*60*1000,limit:60,standardHeaders:true,legacyHeaders:false});
const User=mongoose.model('User',new mongoose.Schema({email:{type:String,required:true,unique:true},passwordHash:{type:String,required:true,select:false},role:{type:String,enum:['citizen','admin','worker'],required:true},notificationsReadAt:{type:Date,default:()=>new Date(0)}},{timestamps:true}));
io.use(async(socket,next)=>{
 try{
  const raw=socket.handshake.auth?.token;
  if(typeof raw!=='string'||raw.length>4096)throw Error('Invalid token');
  const payload=jwt.verify(raw,JWT_SECRET,{algorithms:['HS256'],issuer:'civicresolve'});
  const user=await User.findById(payload.sub).select('role');
  if(!user||!Number.isFinite(payload.exp))throw Error('Invalid account');
  socket.data.userId=String(user._id);socket.data.role=user.role;socket.data.exp=payload.exp;
  next();
 }catch{next(new Error('Unauthorized'));}
});
io.on('connection',socket=>{
 socket.join(userRoom(socket.data.userId));
 if(socket.data.role==='admin')socket.join(ADMIN_ROOM);
 const expires=setTimeout(()=>socket.disconnect(true),Math.max(0,socket.data.exp*1000-Date.now()));
 socket.on('disconnect',()=>clearTimeout(expires));
});
const issueSchema=new mongoose.Schema({
 owner:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},
 worker:{type:mongoose.Schema.Types.ObjectId,ref:'User',default:null,index:true},
 title:String,description:String,photo:String,
 location:{type:{type:String,enum:['Point'],default:'Point'},coordinates:{type:[Number],required:true}},
 category:String,priority:Number,classificationSource:{type:String,enum:['ml','rules']},modelCategory:String,modelScore:{type:Number,min:0,max:1},modelVersion:String,duplicateIds:[mongoose.Schema.Types.ObjectId],
 status:{type:String,enum:['reported','assigned','in_progress','resolved'],default:'reported',index:true},
 history:[{status:String,note:String,photo:String,at:Date}]
},{timestamps:true});
issueSchema.index({location:'2dsphere'});
issueSchema.index({createdAt:-1,_id:-1});
issueSchema.index({owner:1,createdAt:-1,_id:-1});
issueSchema.index({worker:1,createdAt:-1,_id:-1});
const Issue=mongoose.model('Issue',issueSchema);
const err=(res,status,error)=>res.status(status).json({error});
function validate(schema,body,res){const result=schema.safeParse(body);if(!result.success){err(res,400,result.error.issues.map(x=>x.message).join('; '));return null;}return result.data;}
function token(user){return jwt.sign({sub:String(user._id)},JWT_SECRET,{algorithm:'HS256',expiresIn:'2h',issuer:'civicresolve'});}
async function authenticate(req,res,next){try{const raw=req.get('authorization')||'';if(raw.length>4103||!raw.startsWith('Bearer '))return err(res,401,'Sign in required');const payload=jwt.verify(raw.slice(7),JWT_SECRET,{algorithms:['HS256'],issuer:'civicresolve'});req.user=await User.findById(payload.sub);if(!req.user)return err(res,401,'Account unavailable');next();}catch{return err(res,401,'Invalid or expired session');}}
const roles=(...allowed)=>(req,res,next)=>allowed.includes(req.user.role)?next():err(res,403,'Access denied');
const passwordOK=p=>Buffer.byteLength(p,'utf8')<=72;
app.get('/health',(req,res)=>res.status(mongoose.connection.readyState===1?200:503).json({status:mongoose.connection.readyState===1?'ok':'unavailable'}));
app.post('/api/auth/register',authLimit,async(req,res)=>{
 const data=validate(credentials,req.body,res);if(!data)return;if(!passwordOK(data.password))return err(res,400,'Password exceeds 72 UTF-8 bytes');
 const user=await User.create({email:data.email,passwordHash:await bcrypt.hash(data.password,12),role:'citizen'});
 res.status(201).json({token:token(user),role:user.role});
});
app.post('/api/auth/login',authLimit,async(req,res)=>{
 const data=validate(credentials,req.body,res);if(!data)return;if(!passwordOK(data.password))return err(res,400,'Password exceeds 72 UTF-8 bytes');
 const user=await User.findOne({email:data.email}).select('+passwordHash');
 if(!user||!await bcrypt.compare(data.password,user.passwordHash))return err(res,401,'Invalid credentials');
 res.json({token:token(user),role:user.role});
});
app.use('/api',authenticate);
const writeLimit=rateLimit({windowMs:60*1000,limit:30,keyGenerator:req=>String(req.user._id),standardHeaders:true,legacyHeaders:false});
app.use('/api',(req,res,next)=>['POST','PATCH','PUT','DELETE'].includes(req.method)?writeLimit(req,res,next):next());
app.get('/api/notifications',async(req,res)=>{
 const items=await Issue.aggregate(notificationPipeline(req.user));
 const readAt=req.user.notificationsReadAt||new Date(0);
 const notifications=items.map(i=>({...i,read:i.at<=readAt}));
 res.json({items:notifications,unread:notifications.filter(i=>!i.read).length,readThrough:items[0]?.at||null});
});
app.patch('/api/notifications/read',async(req,res)=>{
 const raw=req.body?.through;
 if(typeof raw!=='string'||raw.length>40)return err(res,400,'Invalid read timestamp');
 const through=new Date(raw);
 if(!Number.isFinite(through.getTime())||through.getTime()>Date.now())return err(res,400,'Invalid read timestamp');
 await User.updateOne({_id:req.user._id},{$max:{notificationsReadAt:through}});
 io.to(userRoom(req.user._id)).emit('notifications:changed');
 res.json({ok:true});
});
app.get('/api/workers',roles('admin'),async(req,res)=>res.json(await User.find({role:'worker'}).select('email').lean()));
app.get('/api/hotspots',roles('admin'),async(req,res)=>{
 const issues=await Issue.find({status:{$ne:'resolved'}}).sort(issueSort()).limit(100).select('location category priority').lean();
 const points=issues.map(i=>({id:String(i._id),latitude:i.location.coordinates[1],longitude:i.location.coordinates[0],category:i.category,priority:i.priority}));
 try{
  const response=await fetch(INTELLIGENCE_URL+'/hotspots',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({points}),signal:AbortSignal.timeout(5000)});
  if(!response.ok)throw Error('Hotspot service unavailable');
  res.json(await response.json());
 }catch{return err(res,503,'Hotspot analysis unavailable');}
});
app.get('/api/issues',async(req,res)=>{
 const filter=req.user.role==='admin'?{}:req.user.role==='worker'?{worker:req.user._id}:{owner:req.user._id};
 const issues=await Issue.find(filter).sort(issueSort()).limit(100).lean();
 res.json(issues.map(issue=>{if(req.user.role!=='admin'){const {duplicateIds,owner,...rest}=issue;return {...rest,duplicateCount:duplicateIds?.length||0};}return issue;}));
});
app.post('/api/issues',roles('citizen'),async(req,res)=>{
 const data=validate(reportInput,req.body,res);if(!data)return;
 const {latitude,longitude,...rest}=data;
 const nearby=await Issue.find({status:{$ne:'resolved'},location:{$near:{$geometry:{type:'Point',coordinates:[longitude,latitude]},$maxDistance:150}}}).select('title description location category').limit(50).lean();
 let analysis;
 try{
 const response=await fetch(INTELLIGENCE_URL+'/analyze',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({title:data.title,description:data.description,latitude,longitude,candidates:nearby.map(i=>({id:String(i._id),title:i.title,description:i.description,latitude:i.location.coordinates[1],longitude:i.location.coordinates[0],category:i.category}))}),signal:AbortSignal.timeout(5000)});
 if(!response.ok)throw Error('analysis unavailable');analysis=await response.json();
 }catch{return err(res,503,'Analysis service unavailable; please retry. No report was saved.');}
 const issue=await Issue.create({...rest,owner:req.user._id,location:{type:'Point',coordinates:[longitude,latitude]},category:analysis.category,priority:analysis.priority,classificationSource:analysis.classification_source,modelCategory:analysis.model_category,modelScore:analysis.model_score,modelVersion:analysis.model_version,duplicateIds:analysis.duplicate_ids,history:[{status:'reported',note:'Report submitted',at:new Date()}]});
 emitIssueChanged(io,issue);
 res.status(201).json({id:issue._id,category:issue.category,priority:issue.priority,classificationSource:issue.classificationSource,modelCategory:issue.modelCategory,modelScore:issue.modelScore,modelVersion:issue.modelVersion,duplicateCount:issue.duplicateIds.length});
});
app.patch('/api/issues/:id/assign',roles('admin'),async(req,res)=>{
 if(!isObjectId(req.params.id)||!isObjectId(req.body?.workerId))return err(res,400,'Invalid ID');
 const worker=await User.findOne({_id:req.body.workerId,role:'worker'});if(!worker)return err(res,400,'Worker not found');
 const issue=await Issue.findOneAndUpdate({_id:req.params.id,status:'reported'},{$set:{worker:worker._id,status:'assigned'},$push:{history:{status:'assigned',note:'Assigned to maintenance worker',at:new Date()}}},{new:true});
 if(!issue)return err(res,409,'Issue missing or already assigned');
 emitIssueChanged(io,issue);
 res.json({id:issue._id,status:issue.status});
});
app.patch('/api/issues/:id/status',roles('worker'),async(req,res)=>{
 if(!isObjectId(req.params.id))return err(res,400,'Invalid ID');
 const data=validate(updateInput,req.body,res);if(!data)return;
 const issue=await Issue.findOne({_id:req.params.id,worker:req.user._id});
 if(!issue)return err(res,404,'Issue not found');
 if(!allowedTransition(issue.status,data.status))return err(res,409,'Invalid status transition');
 const updated=await Issue.findOneAndUpdate({_id:issue._id,worker:req.user._id,status:issue.status},{$set:{status:data.status},$push:{history:{...data,at:new Date()}}},{new:true});
 if(!updated)return err(res,409,'Issue changed; reload and try again');
 emitIssueChanged(io,updated);
 res.json({id:updated._id,status:updated.status});
});
app.use((req,res)=>err(res,404,'Not found'));
app.use((e,req,res,next)=>{if(e.code===11000)return err(res,409,'Account already exists');if(e.type==='entity.too.large')return err(res,413,'Request too large');if(e.type==='entity.parse.failed')return err(res,400,'Invalid JSON');console.error('Request failed:',e.name||'Error');return err(res,500,'Unexpected server error');});
async function bootstrap(email,password,role){
 const parsed=credentials.safeParse({email,password});
 if(!parsed.success||!passwordOK(password)||password.startsWith('replaceWith'))throw Error('Set unique bootstrap credentials for '+role);
 const existing=await User.findOne({email:parsed.data.email});
 if(existing){if(existing.role!==role)throw Error('Bootstrap email already used by another role');return;}
 await User.create({email:parsed.data.email,passwordHash:await bcrypt.hash(password,12),role});
}
async function start(){
 for(let attempt=0;attempt<30;attempt++){try{await mongoose.connect(MONGO_URI,{user:MONGO_USER,pass:MONGO_PASSWORD,serverSelectionTimeoutMS:3000});break;}catch(e){if(attempt===29)throw e;await new Promise(r=>setTimeout(r,2000));}}
 await User.init();await Issue.init();
 await bootstrap(ADMIN_EMAIL,ADMIN_PASSWORD,'admin');await bootstrap(WORKER_EMAIL,WORKER_PASSWORD,'worker');
 server.listen(3000,'0.0.0.0',()=>console.log('CivicResolve API listening on 3000'));
}
start().catch(e=>{console.error(e.message);process.exit(1);});
