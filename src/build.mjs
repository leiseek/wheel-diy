import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const read = file => readFileSync(file, 'utf8').trim();
const models = runInNewContext(read('models.js')+';MODELS');
const target = '../wp/refitial-preview/assets/';
mkdirSync(target,{recursive:true});
const components=['models.js','parts.js','switches.js','wheel.js'];
let html = read('shell.html');
for (const file of ['config.js', 'style.css', 'controls.js', ...components, 'app.js']) {
  html = html.replace('<!-- '+file+' -->', () => read(file));
}
const encode=async (asset,name,quality)=>{
  const file=target+name+'.webp';
  if(!existsSync(file)||process.argv.includes('--images')) {
    await sharp('../assets/'+asset+'.png').webp({quality,effort:5}).toFile(file);
  }
  return 'data:image/webp;base64,'+readFileSync(file).toString('base64');
};
for (const asset of ['nappa', 'suede', 'materials']) {
  const url=await encode(asset,asset,88);
  html=html.replace('@'+asset+'@',()=>url);
}
const plates=await Promise.all(models.map(async m=>{
  const url=await encode('models/'+m.id,m.id,93);
  return '<img id="rc-photo-'+m.id+'" alt="" src="'+url+'">';
}));
html=html.replace('<!-- plates -->',()=>plates.join('\n'));
writeFileSync('../refitial-customizer-standalone/index.html', html+'\n');
const runtime=['(function(){','"use strict";',...components.map(read),read('photo-match.js'),read('photo-fit.js'),read('wp-mount.js'), '})();'];
writeFileSync(target+'runtime.js',runtime.join('\n'));

// Self-contained merchant checker. No upload endpoint or external scripts.
const embedded=file=>'data:image/webp;base64,'+readFileSync(file).toString('base64');
const labAssets=Object.fromEntries(['nappa','materials',...models.map(m=>m.id)].map(k=>[k,embedded(target+k+'.webp')]));
const lab=read('photo-lab.html')
  .replace('/* runtime */',()=>runtime.join('\n'))
  .replace('/* assets */',()=>JSON.stringify(labAssets))
  .replace('@known@',()=>embedded('examples/155.webp'))
  .replace('@front@',()=>labAssets[196])
  .replace('@bare@',()=>embedded('examples/168.webp'));
writeFileSync('../refitial-customizer-standalone/photo-check.html',lab+'\n');
