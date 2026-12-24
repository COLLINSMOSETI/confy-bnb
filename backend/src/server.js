require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const sharp = require('sharp');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const db = require('./db');
require('./seed');

const app = express();
const PORT = process.env.PORT || 3000;
const SECRET = process.env.JWT_SECRET || 'dev-only-change-this-secret';
const ROOT = path.join(__dirname, '..', '..');
const FRONT = path.join(ROOT, 'frontend');
const UPLOADS = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOADS,{recursive:true});
app.use(helmet({contentSecurityPolicy:false}));
app.use(express.json({limit:'2mb'}));
app.use('/uploads', express.static(UPLOADS));
app.use(express.static(FRONT));
app.use('/api/login', rateLimit({windowMs:15*60*1000,max:10}));

const adminUser = process.env.ADMIN_USERNAME || 'admin';
const adminPass = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
if (!db.prepare('SELECT id FROM admins WHERE username=?').get(adminUser)) {
 db.prepare('INSERT INTO admins(username,password_hash) VALUES(?,?)').run(adminUser,bcrypt.hashSync(adminPass,12));
}
function auth(req,res,next) {
 const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');
 try { req.admin=jwt.verify(token,SECRET); next(); }
 catch { res.status(401).json({error:'Please log in again'}); }
}
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:12*1024*1024,files:10},fileFilter:(req,file,cb)=>cb(null,/^image\/(jpeg|png|webp|avif)$/i.test(file.mimetype))});
const parse=(b)=>({...b,amenities:JSON.parse(b.amenities||'[]'),images:JSON.parse(b.images||'[]')});
const list=()=>db.prepare('SELECT * FROM bnbs ORDER BY createdAt DESC').all().map(parse);
app.get('/api/bnbs',(req,res)=>res.json(list()));
app.get('/api/counties',(req,res)=>{
 const rows=db.prepare('SELECT county,COUNT(*) count FROM bnbs GROUP BY county ORDER BY county').all();
 const all=['Baringo','Bomet','Bungoma','Busia','Elgeyo-Marakwet','Embu','Garissa','Homa Bay','Isiolo','Kajiado','Kakamega','Kericho','Kiambu','Kilifi','Kirinyaga','Kisii','Kisumu','Kitui','Kwale','Laikipia','Lamu','Machakos','Makueni','Mandera','Marsabit','Meru','Migori','Mombasa','Murang’a','Nairobi','Nakuru','Nandi','Narok','Nyamira','Nyandarua','Nyeri','Samburu','Siaya','Taita-Taveta','Tana River','Tharaka-Nithi','Trans Nzoia','Turkana','Uasin Gishu','Vihiga','Wajir','West Pokot'];
 res.json(all.map(name=>({name,count:rows.find(r=>r.county===name)?.count||0})));
});
app.post('/api/login',(req,res)=>{
 const {username,password}=req.body||{};
 const admin=db.prepare('SELECT * FROM admins WHERE username=?').get(username||'');
 if(!admin||!bcrypt.compareSync(password||'',admin.password_hash)) return res.status(401).json({error:'Incorrect username or password'});
 res.json({token:jwt.sign({id:admin.id,username:admin.username},SECRET,{expiresIn:'8h'})});
});
app.get('/api/meta',auth,(req,res)=>res.json({counties:['Baringo','Bomet','Bungoma','Busia','Elgeyo-Marakwet','Embu','Garissa','Homa Bay','Isiolo','Kajiado','Kakamega','Kericho','Kiambu','Kilifi','Kirinyaga','Kisii','Kisumu','Kitui','Kwale','Laikipia','Lamu','Machakos','Makueni','Mandera','Marsabit','Meru','Migori','Mombasa','Murang’a','Nairobi','Nakuru','Nandi','Narok','Nyamira','Nyandarua','Nyeri','Samburu','Siaya','Taita-Taveta','Tana River','Tharaka-Nithi','Trans Nzoia','Turkana','Uasin Gishu','Vihiga','Wajir','West Pokot']}));
function normalize(body,old={}) {
 const get=k=>body[k]!==undefined?body[k]:old[k];
 return {
 name:String(get('name')||'').trim(),county:String(get('county')||'').trim(),area:String(get('area')||'').trim(),
 priceKES:get('priceKES')===''||get('priceKES')==null?null:Number(get('priceKES')),
 description:String(get('description')||''),website:String(get('website')||''),mapsUrl:String(get('mapsUrl')||''),
 phone:String(get('phone')||''),whatsapp:String(get('whatsapp')||''),sourceUrl:String(get('sourceUrl')||''),
 amenities:Array.isArray(body.amenities)?body.amenities:String(get('amenities')||'').split(',').map(s=>s.trim()).filter(Boolean)
 };
}
async function saveImages(files,existing=[]) {
 const names=[...existing];
 for(const f of files||[]) {
  const name=crypto.randomUUID()+'.webp';
  await sharp(f.buffer).rotate().resize({width:1400,height:1000,fit:'inside',withoutEnlargement:true}).webp({quality:84}).toFile(path.join(UPLOADS,name));
  names.push('/uploads/'+name);
 }
 return names;
}
function valid(v){return v.name&&v.county&&v.area&&(!v.priceKES||Number.isFinite(v.priceKES));}
app.post('/api/bnbs',auth,upload.array('photos',10),async(req,res)=>{
 try{
  const v=normalize(req.body); if(!valid(v))return res.status(400).json({error:'Name, county and area are required'});
  const images=await saveImages(req.files);
  const r=db.prepare(`INSERT INTO bnbs(name,county,area,priceKES,description,website,mapsUrl,phone,whatsapp,amenities,images,sourceUrl)
  VALUES(@name,@county,@area,@priceKES,@description,@website,@mapsUrl,@phone,@whatsapp,@amenities,@images,@sourceUrl)`).run({...v,amenities:JSON.stringify(v.amenities),images:JSON.stringify(images)});
  res.json(parse(db.prepare('SELECT * FROM bnbs WHERE id=?').get(r.lastInsertRowid)));
 }catch(e){res.status(500).json({error:e.message});}
});
app.put('/api/bnbs/:id',auth,upload.array('photos',10),async(req,res)=>{
 try{
  const old=db.prepare('SELECT * FROM bnbs WHERE id=?').get(req.params.id); if(!old)return res.status(404).json({error:'Listing not found'});
  const v=normalize(req.body,parse(old)); if(!valid(v))return res.status(400).json({error:'Name, county and area are required'});
  let images=parse(old).images;
  const remove=JSON.parse(req.body.removeImages||'[]');
  for(const url of remove){images=images.filter(x=>x!==url); if(url.startsWith('/uploads/'))fs.rmSync(path.join(UPLOADS,path.basename(url)),{force:true});}
  images=await saveImages(req.files,images);
  db.prepare(`UPDATE bnbs SET name=@name,county=@county,area=@area,priceKES=@priceKES,description=@description,website=@website,mapsUrl=@mapsUrl,phone=@phone,whatsapp=@whatsapp,amenities=@amenities,images=@images,sourceUrl=@sourceUrl,updatedAt=CURRENT_TIMESTAMP WHERE id=@id`)
  .run({...v,amenities:JSON.stringify(v.amenities),images:JSON.stringify(images),id:req.params.id});
  res.json(parse(db.prepare('SELECT * FROM bnbs WHERE id=?').get(req.params.id)));
 }catch(e){res.status(500).json({error:e.message});}
});
app.delete('/api/bnbs/:id',auth,(req,res)=>{
 const b=db.prepare('SELECT * FROM bnbs WHERE id=?').get(req.params.id); if(!b)return res.status(404).json({error:'Listing not found'});
 parse(b).images.forEach(url=>{if(url.startsWith('/uploads/'))fs.rmSync(path.join(UPLOADS,path.basename(url)),{force:true});});
 db.prepare('DELETE FROM bnbs WHERE id=?').run(req.params.id);res.json({ok:true});
});
app.get('/admin',(req,res)=>res.sendFile(path.join(FRONT,'admin.html')));
app.get('*',(req,res)=>res.sendFile(path.join(FRONT,'index.html')));
app.listen(PORT,()=>console.log(`ConfyBNB running at http://localhost:${PORT}`));
