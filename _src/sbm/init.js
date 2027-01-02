// One shared portrait atlas supplies the selector and the three-dimensional
// head meshes. The white margin in the copy is reserved for untextured UVs.
function loadWardrobe(){
 const face=$('faces'),grain=$('weave');
 if(!face?.src)return;
 document.documentElement.style.setProperty('--dossier','url("'+face.src+'")');
 const changed=()=>window.dispatchEvent(new Event('sbm-material'));
 function loaded(img,apply){
  if(img.complete){if(img.naturalWidth)apply(img)}
  else {img.addEventListener('load',()=>apply(img),{once:true});img.addEventListener('error',changed,{once:true})}
 }
 loaded(face,img=>{
  const cv=document.createElement('canvas');cv.width=img.naturalWidth;cv.height=img.naturalHeight;
  const ctx=cv.getContext('2d');ctx.drawImage(img,0,0);ctx.fillStyle='#fff';ctx.fillRect(0,cv.height-32,32,32);
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
  makeSoldier.faceAtlas=tex;
  for(const mat of makeSoldier.materials||[]){mat.map=tex;mat.needsUpdate=true}
  changed()
 });
 loaded(grain,img=>{
  const tex=new T.Texture(img);tex.needsUpdate=true;
  (makeSoldier.gearTile||(makeSoldier.gearTile={})).value=tex;changed()
 })
}
loadWardrobe();
async function full(){try{if(document.fullscreenElement)await document.exitFullscreen();else{await document.documentElement.requestFullscreen();if(touch)await screen.orientation.lock('landscape')}}catch{}}
$('full').onclick=full;$('sound').onclick=()=>{prefs.sound=!prefs.sound;unlock();save();refresh()};
$('light').onclick=()=>{prefs.dusk=!prefs.dusk;save();refresh()};
$('settings').onclick=()=>settings();$('help').onclick=()=>guide();
$('gear').onclick=inspectWeapons;
$('operator').onclick=inspectOperators;
$('viewmode').onclick=toggleView;
$('region').onclick=chooseRegion;$('royale').onclick=royaleMenu;
$('choose').onclick=()=>picker('game','MOD SEÇ',types.map(g=>[icon(g.ic),g.name,g.sub]));
$('diff').onclick=()=>picker('diff','ZORLUK SEÇ',diffs.map((name,i)=>['',name,['Daha yavaş tepki, daha düşük hasar.','Dengeli hasar ve tepki süresi.','Hızlı tepki veren, isabetli rakipler.'][i]]));
$('rank').onclick=career;$('start').onclick=begin;$('joinRoom').onclick=openRoom;
function backAction(){if(editing){endEdit(false);return true}if(panel){$('close').click();return true}if(state==='play'){if(m.largeMap)m.largeMap=false;else pause();return true}if(state==='result'){home();return true}return state==='load'}
window.backAction=backAction;window.gamePause=pause;refresh();

// An invitation pre-fills the dialog. Connecting always requires a tap.
function invitation(){
 const m=window.location?.hash.match(/^#oda=(\d{8})$/);
 if(!m||state!=='home'||panel)return;
 openRoom(m[1]);
 try{history.replaceState(null,'',location.pathname+location.search)}catch{}
}
window.addEventListener('hashchange',invitation);
invitation();
