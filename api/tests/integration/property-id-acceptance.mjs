import assert from "node:assert/strict";
assert.match(process.env.DATABASE_URL || "", /^mongodb:\/\/reactestate-002-mongo:27017\/reactestate_002_api_[0-9_]+\?replicaSet=rs0$/);
const {default: prisma} = await import("../../lib/prisma.js");
function response() { return { code: 200, body: null, status(n) { this.code=n; return this; }, json(b) { this.body=b; return this; }, set(){return this;}, setHeader(){return this;}, vary(){return this;} }; }
const {getPost}=await import("../../controllers/post.controller.js");
try {
 assert.equal(await prisma.post.count(),0);
 const user=await prisma.user.create({data:{username:"property",email:"property@example.invalid",password:"synthetic"}});
 const post=await prisma.post.create({data:{title:"Synthetic",price:1000,images:[],address:"Synthetic",city:"Synthetic",bedroom:2,bathroom:1,latitude:"0",longitude:"0",type:"rent",property:"apartment",userId:user.id}});
 async function get(id){const res=response();await getPost({params:{id},cookies:{}},res);return res;}
 for(const id of ["12345678","z".repeat(24),"507f1f77bcf86cd799439011"]){const r=await get(id);assert.equal(r.code,404);assert.deepEqual(r.body,{message:"Post not found"});}
 const r=await get(post.id);assert.equal(r.code,200);assert.equal(r.body.id,post.id);assert.equal(r.body.isSaved,false);assert.equal(Object.hasOwn(r.body,"revision"),false);
 console.log("PROPERTY ID ACCEPTANCE: PASS");
} finally {await prisma.$disconnect();}
