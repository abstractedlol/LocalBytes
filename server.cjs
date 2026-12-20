const http=require('node:http'), fs=require('node:fs'),path=require('node:path');
const env=process.env, recipient='support@localbytes.eu';
const port=Number(env.SMTP_PORT||587);
const mail=env.SMTP_HOST&&env.SMTP_USER&&env.SMTP_PASS?require('nodemailer').createTransport({
 host:env.SMTP_HOST,port,secure:port===465,requireTLS:true,
 auth:{user:env.SMTP_USER,pass:env.SMTP_PASS},connectionTimeout:8000,greetingTimeout:6000,socketTimeout:12000
}):null;
const intervals=new Map();
setInterval(()=>{for(const [ip,b] of intervals)if(b.until<=Date.now())intervals.delete(ip)},60000).unref();
function message(d){
 const ok=(v,n)=>typeof v==='string'&&v.trim().length>0&&v.length<=n;
 const link=v=>ok(v,500)&&URL.canParse(v)&&['https:','http:'].includes(new URL(v).protocol);
 if(!d||!ok(d.email,254)||!/^[^\s<>,;:"@]+@[^\s<>,;:"@]+\.[^\s<>,;:"@]+$/.test(d.email)||typeof d.message!=='string'||d.message.length>1800)return;
 const ad=d.kind==='advertise',n=Number(d.months);
 if(ad){
  if(!ok(d.fullName,100)||!link(d.video)||(d.destination&&!link(d.destination))||!Number.isSafeInteger(n)||n<1||!Number.isSafeInteger(n*15)||!['Yes','Not yet'].includes(d.budget)||!['Google Pay','Crypto'].includes(d.payment))return;
 }else if(d.kind!=='question'||!ok(d.message,1800))return;
 return {to:recipient,from:env.SMTP_FROM||recipient,replyTo:{address:d.email},subject:ad?'LocalBytes ad request':'LocalBytes question',
 text:['Reply to: '+d.email,...(ad?['Name: '+d.fullName,'Showcase: '+d.video,'Destination: '+(d.destination||'Not supplied'),'Months: '+n,'Total: $'+15*n,'Budget ready: '+d.budget,'Preferred payment: '+d.payment]:[]),'',d.message].join('\n')};
}
function app(transport=mail,root=__dirname){
 return http.createServer(async(req,res)=>{
 const send=(code,obj={})=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(obj))};
 const uri=req.url.split('?')[0];
 if(uri!=='/api/contact'){
   const file=new Map([['/','index.html'],['/index.html','index.html']]).get(uri);
   if(!file||!['GET','HEAD'].includes(req.method))return send(404);
   const stream=fs.createReadStream(path.join(root,file));
   stream.on('error',()=>res.headersSent?res.destroy():send(404));
   res.setHeader('Content-Type',file.endsWith('exe')?'application/octet-stream':'text/html; charset=utf-8');
   return stream.pipe(res);
 }
 if(req.method==='GET')return send(200,{ready:!!transport});
 if(req.method!=='POST'||req.headers['content-type']?.split(';')[0]!=='application/json')return send(400);
 if(!transport)return send(503);
 const ip=req.socket.remoteAddress,now=Date.now();
 if(!intervals.has(ip)||intervals.get(ip).until<=now)intervals.set(ip,{count:0,until:now+60000});
 if(++intervals.get(ip).count>10)return send(429);
 let text='',msg;
 try{
  req.setEncoding('utf8');
  for await(const part of req){text+=part;if(text.length>10000)return send(413)}
  msg=message(JSON.parse(text));
 }catch{return send(400)}
 if(!msg)return send(400);
 try{const result=await transport.sendMail(msg);if(!result.accepted?.length)return send(502);send(200,{sent:true})}catch{send(502)}
 });
}
module.exports={app};
if(require.main===module)app().listen(Number(env.PORT||3000));

