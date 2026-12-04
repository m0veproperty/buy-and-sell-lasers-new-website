import {readdirSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join,resolve,relative} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import sharp from 'sharp';

// ExifTool is an optional audit-only tool. It is never shipped to the application.
const exifModule=process.env.EXIFTOOL_MODULE_PATH;
const {exiftool}=exifModule?await import(pathToFileURL(resolve(exifModule)).href):await import('exiftool-vendored');
const root=resolve('public'),output=process.env.AUDIT_OUTPUT||'../audit/media';
const walk=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]);
const files=walk(root).filter(f=>/\.(webp|jpe?g|png|gif|avif|svg|tiff?)$/i.test(f));
const records=[];
try{
 for(let i=0;i<files.length;i+=3)await Promise.all(files.slice(i,i+3).map(async file=>{
  const bytes=readFileSync(file),tags=await exiftool.read(file),keys=Object.keys(tags);
  const metadata=await sharp(file).metadata().catch(()=>null);
  records.push({path:relative(root,file).replaceAll('\\','/'),sha256:createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length,format:metadata?.format??tags.FileType,width:metadata?.width??tags.ImageWidth,height:metadata?.height??tags.ImageHeight,
   gpsTags:keys.filter(k=>/^GPS/.test(k)),deviceTags:keys.filter(k=>/SerialNumber|MakerNote|CameraOwner|^Make$|^Model$|LensModel/.test(k)),
   rightsTags:keys.filter(k=>/Copyright|Rights|Licens|Creator|Artist|Credit|Owner/.test(k)),
   historyTags:keys.filter(k=>/History|Software|DateTimeOriginal|CreateDate|ModifyDate/.test(k)&&!/^File/.test(k)),
   credentialTags:keys.filter(k=>/C2PA|JUMBF|Manifest|Assertion|Signature|Certificate|DigitalSourceType|Prompt|Seed|Workflow|Parameters/i.test(k)),
   metadataBlocks:{exif:!!metadata?.exif,iptc:!!metadata?.iptc,xmp:!!metadata?.xmp,icc:!!metadata?.icc},
   warnings:tags.errors??[]});
 }));
}finally{await exiftool.end();}
records.sort((a,b)=>a.path.localeCompare(b.path));mkdirSync(output,{recursive:true});
const report={checkedAt:new Date().toISOString(),files:records.length,method:'Read-only ExifTool and Sharp inspection; tag names and asset hashes recorded, sensitive values omitted. No source asset was modified.',limitations:'Embedded metadata cannot establish usage rights or rule out every invisible watermark. Existing provenance and attribution are preserved.',records};
writeFileSync(output+'/image-metadata-audit.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({files:records.length,gps:records.filter(r=>r.gpsTags.length).map(r=>r.path),device:records.filter(r=>r.deviceTags.length).map(r=>r.path),rights:records.filter(r=>r.rightsTags.length).length,credentials:records.filter(r=>r.credentialTags.length).map(r=>({path:r.path,tags:r.credentialTags})),warnings:records.filter(r=>r.warnings.length).length},null,2));
