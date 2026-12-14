// Node 22.23.5. Run npm ci, then node run.cjs in a clean directory.
const fs=require('node:fs'), crypto=require('node:crypto');
const qr=require('qrcode'), sharp=require('sharp'), jsqr=require('jsqr');
const {QRCodeReader,BinaryBitmap,HybridBinarizer,RGBLuminanceSource,NotFoundException,ChecksumException,FormatException}=require('@zxing/library');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const classify=(v,original)=>v==null?'miss':v===original?'exact':'mismatch';
async function run(){
 fs.mkdirSync('samples',{recursive:true});
 const out=['length,id,payload,modules,px,render,format,bytes,sha256,jsQR,ZXing'];
 for(const length of [44,100])for(let id=1;id<=20;id++){
  const payload=('goblixo-demo-'+hash('a'+id)+hash('b'+id)).slice(0,length);
  const opts={margin:4,scale:12,errorCorrectionLevel:'M'};
  const input=[{data:payload,mode:'byte'}];
  const modules=qr.create(input,opts).modules.size;
  const original=await qr.toBuffer(input,opts);
  for(const px of [44,56,64,80,96,128,256,4*(modules+8)])for(const format of ['PNG','JPEG']){
   const direct=px===4*(modules+8);
   const base=direct?sharp(await qr.toBuffer(input,{...opts,scale:4})):sharp(original).resize(px,px,{kernel:'lanczos3'});
   const img=await (format==='PNG'?base.png():base.jpeg({quality:55})).toBuffer();
   const rgba=await sharp(img).ensureAlpha().raw().toBuffer();
   if(rgba.length!==px*px*4)throw Error('Unexpected dimensions');
   for(let i=0;i<rgba.length;i+=4){
    if(rgba[i]!==rgba[i+1]||rgba[i]!==rgba[i+2]||rgba[i+3]!==255)throw Error('Expected opaque grayscale');
   }
   const lum=Uint8ClampedArray.from({length:px*px},(_,i)=>rgba[4*i]);
   const a=jsqr(new Uint8ClampedArray(rgba),px,px,{inversionAttempts:'dontInvert'})?.data;
   let b;
   try{b=new QRCodeReader().decode(new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(lum,px,px)))).getText()}
   catch(e){if(![NotFoundException,ChecksumException,FormatException].some(c=>e instanceof c))throw e}
   out.push([length,id,payload,modules,px,direct?"direct":"resized",format,img.length,hash(img),classify(a,payload),classify(b,payload)].join(','));
   if(id===1)fs.writeFileSync('samples/'+length+'-'+px+(format==='PNG'?'.png':'.jpg'),img);
  }
 }
 fs.writeFileSync('results.csv',out.join('\n')+'\n');
 console.log(process.version,sharp.versions.vips,process.platform,process.arch,out.length-1,hash(fs.readFileSync('results.csv')));
}
run().catch(e=>{console.error(e);process.exitCode=1});
