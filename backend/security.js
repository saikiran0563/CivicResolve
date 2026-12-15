// Production origins are explicit HTTPS origins; local development remains supported.
export function allowedOrigins(extra=''){
 const local=['http://localhost','http://127.0.0.1',...[5173,4200,5174,8080].flatMap(port=>['http://localhost:'+port,'http://127.0.0.1:'+port])];
 const additions=extra.split(',').map(s=>s.trim()).filter(Boolean);
 for(const origin of additions){
  const url=new URL(origin);
  if(url.protocol!=='https:'||url.origin!==origin||url.username||url.password)throw Error('ALLOWED_ORIGINS must contain exact HTTPS origins');
 }
 return [...new Set([...local,...additions])];
}
export function issueSort(){return {createdAt:-1,_id:-1};}
