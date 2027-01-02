const fs=require('fs'),esbuild=require('esbuild'),cp=require('child_process');
const read=p=>fs.readFileSync(p,'utf8');
const files=['arena','soldiers','weapon','evac','effects','footsteps','music','sound','ui','control','software','engine','districts','outer','veyra','royale','combat','mode','hud','lobby','traversal','shoulder','gyro','packets','transport','room','report','party','online','init'];
const entry="import {Peer,util as peerOptions} from 'peerjs';import * as lib from 'three';import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';const THREE={...lib,BufferGeometryUtils:{mergeGeometries}},T=THREE;\n";
const code=entry+files.map(k=>read(k+'.js')).join('\n');
const out=esbuild.buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true,target:'es2020',legalComments:'none',format:'iife'}).outputFiles[0].text;
let fonts='',licenses=read('THIRD_PARTY.txt');
for(let [name,alias,wt] of [['barlow','Barlow',600],['barlow-condensed','BC',700],['barlow-condensed','BC',800]]){
 const dir='node_modules/@fontsource/'+name+'/';
 for(let set of ['latin-ext','latin']){
 let css=read(dir+set+'-'+wt+'.css').replace(/font-family: [^;]+;/,'font-family:'+alias+';').replace(/url\(\.\/(.+?woff2)\)/g,(_,file)=>'url(data:font/woff2;base64,'+fs.readFileSync(dir+file).toString('base64')+')');
 fonts+=css+'\n';
 }}
const html=read('index.tpl').replace('/*THEME*/',()=>['theme','room','report','royale'].map(k=>read(k+'.css')).join('\n')).replace('/*FONTS*/',()=>fonts).replace('<!--LICENSES-->',()=>'<!--\n'+licenses.replace(/--/g,'- -')+'\n-->');
fs.mkdirSync('dist',{recursive:true});
for(const file of ['dossier.jpg','weave.jpg','veyra.jpg','frontier.jpg','watch-1.mp3','watch-2.mp3'])fs.copyFileSync(file,'dist/'+file);
fs.copyFileSync('expansion.jpg','dist/expansion.jpg');
fs.copyFileSync('maps.jpg','dist/maps.jpg');
fs.copyFileSync('cover.jpg','dist/cover.jpg');
fs.writeFileSync('dist/play.js',out);
fs.writeFileSync('dist/index.html',html);
fs.writeFileSync('dist/Strikebound.html',html.replace(/watch-[12]\.mp3\?v=092/g,file=>'data:audio/mpeg;base64,'+fs.readFileSync(file.split('?')[0]).toString('base64')).replace('url("veyra.jpg?v=0140")',()=> 'url("data:image/jpeg;base64,'+fs.readFileSync('veyra.jpg').toString('base64')+'")').replace('url("frontier.jpg?v=080")',()=> 'url("data:image/jpeg;base64,'+fs.readFileSync('frontier.jpg').toString('base64')+'")').replace(/src="(weave|dossier)\.jpg\?v=060"/g,(_,file)=>'src="data:image/jpeg;base64,'+fs.readFileSync(file+'.jpg').toString('base64')+'"').replace('src="cover.jpg?v=050"','src="data:image/jpeg;base64,'+fs.readFileSync('cover.jpg').toString('base64')+'"').replace('url("expansion.jpg?v=050")',()=> 'url("data:image/jpeg;base64,'+fs.readFileSync('expansion.jpg').toString('base64')+'")').replace('url("maps.jpg?v=050")',()=> 'url("data:image/jpeg;base64,'+fs.readFileSync('maps.jpg').toString('base64')+'")').replace('<script src="play.js?v=0150"></script>',()=>'<script>'+out.replace(/<\/script/gi,'<\\/script')+'</script>'));
cp.execFileSync('zip',['-9q','Strikebound.zip','Strikebound.html'],{cwd:'dist'});fs.unlinkSync('dist/Strikebound.html');
