// Builds the Quest app (APK) on GitHub's computers. It only wraps the live game: the game itself is the website.
const fs=require('fs'),path=require('path'),cp=require('child_process');
const sh=c=>{console.log('$ '+c);cp.execSync(c,{stdio:'inherit'})};
const site=process.env.SITE, vc=+process.env.VC||1;
function find(d,want,depth=0){if(depth>7)return null;let l;try{l=fs.readdirSync(d,{withFileTypes:true})}catch(e){return null}
 for(const e of l){const p=path.join(d,e.name);if(e.isFile()&&p.endsWith(want))return p}
 for(const e of l)if(e.isDirectory()&&e.name!=='.bin'){const r=find(path.join(d,e.name),want,depth+1);if(r)return r}return null}
(async()=>{
 const root=cp.execSync('npm root -g').toString().trim(),tmf=find(path.join(root,'@meta-quest'),path.join('lib','TwaManifest.js'))||find(root,path.join('lib','TwaManifest.js'));
 console.log('core:',tmf);const src=fs.readFileSync(tmf,'utf8');
 console.log('quest fields:',[...new Set(src.match(/\b(isMetaQuest|metaQuest\w*|horizon\w*|questConfig\w*)\b/g)||[])].join(', '));
 const{TwaManifest}=require(tmf);
 const tm=await TwaManifest.fromWebManifest(site+'manifest.webmanifest');
 const j=Object.assign(tm.toJson?tm.toJson():JSON.parse(JSON.stringify(tm)),{
  packageId:'com.mauledvr.game',name:'Mauled VR',launcherName:'Mauled VR',appVersionName:'1.'+vc,appVersionCode:vc,
  signingKey:{path:path.resolve('android.keystore'),alias:'mauled'},fallbackType:'customtabs',enableNotifications:false,
  display:'standalone',orientation:'landscape',minSdkVersion:Math.max(29,tm.minSdkVersion||0),
  isMetaQuest:true,horizonOSAppMode:'immersive'});
 fs.writeFileSync('twa-manifest.json',JSON.stringify(j,null,2));console.log(fs.readFileSync('twa-manifest.json','utf8'));
 sh('bubblewrap update --skipVersionUpgrade');
 for(const f of['app/build.gradle','build.gradle'])if(fs.existsSync(f)){let s=fs.readFileSync(f,'utf8');s=s.replace(/jcenter\(\)/g,'mavenCentral()').replace(/targetSdkVersion\s+\d+/g,'targetSdkVersion 34').replace(/targetSdk\s*=\s*\d+/g,'targetSdk = 34');fs.writeFileSync(f,s)}
 sh('bubblewrap build --skipPwaValidation');
})().catch(e=>{console.error(e);process.exit(1)});
