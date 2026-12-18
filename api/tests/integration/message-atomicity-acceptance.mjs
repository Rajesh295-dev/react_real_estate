import assert from "node:assert/strict";
assert.match(process.env.DATABASE_URL || "", /^mongodb:\/\/reactestate-002-mongo:27017\/reactestate_002_api_[0-9_]+\?replicaSet=rs0$/);
const {default: prisma} = await import("../../lib/prisma.js");
function response() { return { code: 200, body: null, status(n) { this.code=n; return this; }, json(b) { this.body=b; return this; }, set(){return this;}, setHeader(){return this;}, vary(){return this;} }; }
const {addMessage} = await import("../../controllers/message.controller.js");
const {default: jwt} = await import("jsonwebtoken");
process.env.SOCKET_SIGNING_SECRET = "synthetic-test-only-secret-0123456789";
try {
 assert.equal(await prisma.user.count(),0);
 const users=[];
 for (const n of ["a","b","c"]) users.push(await prisma.user.create({data:{username:n,email:n+"@example.invalid",password:"synthetic"}}));
 const [a,b,c]=users;
 const chat=await prisma.chat.create({data:{userIDs:[a.id,b.id]}});
 async function send(user,text) { const res=response(); await addMessage({userId:user.id,params:{chatId:chat.id},body:{text}},res); return res; }
 const denied=await send(c,"denied"); assert.equal(denied.code,404); assert.equal(await prisma.message.count(),0); assert.equal(denied.body.deliveryTicket,undefined);
 console.log("PASS: unauthorized member rejected");
 const first=await send(a,"first"); assert.equal(first.code,200);
 const ticket=jwt.verify(first.body.deliveryTicket,process.env.SOCKET_SIGNING_SECRET,{algorithms:["HS256"],audience:"reactestate-socket",issuer:"reactestate-api"});
 assert.equal(ticket.purpose,"message-delivery"); assert.equal(ticket.sub,a.id); assert.deepEqual(ticket.recipientIds,[b.id]); assert.equal(ticket.message.id,first.body.id);
 assert.equal(await prisma.message.count(),1); assert.equal((await prisma.chat.findUnique({where:{id:chat.id}})).lastMessage,"first");
 console.log("PASS: committed message and scoped ticket");
 // Inject a failure at the metadata update within the real transaction.
 const original=prisma.$transaction;
 let injected=false;
 prisma.$transaction=async function(operation,...args){return original.call(prisma,async tx=>operation(new Proxy(tx,{get(target,key){if(key==="chat") return new Proxy(target.chat,{get(model,method){if(method==="update") return async()=>{injected=true; throw new Error("synthetic metadata failure");}; return Reflect.get(model,method);}});return Reflect.get(target,key);}})),...args);};
 try { const failed=await send(a,"rollback"); assert.equal(failed.code,500); assert.equal(failed.body.deliveryTicket,undefined); assert.equal(injected,true); } finally {prisma.$transaction=original;}
 assert.equal(await prisma.message.count(),1); assert.equal((await prisma.chat.findUnique({where:{id:chat.id}})).lastMessage,"first");
 console.log("PASS: actual controller rollback");
 for(let i=0;i<5;i++){const texts=[`a-${i}`,`b-${i}`]; const results=await Promise.all([send(a,texts[0]),send(b,texts[1])]); for(const r of results) assert.equal(r.code,200); const current=await prisma.chat.findUnique({where:{id:chat.id}}); assert.ok(texts.includes(current.lastMessage)); const winner=results.find(r=>r.body.text===current.lastMessage); assert.deepEqual(current.seenBy,[winner.body.userId]);}
 assert.equal(await prisma.message.count(),11);
 console.log("MESSAGE ATOMICITY: PASS");
} finally {await prisma.$disconnect();}
