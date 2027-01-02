async function full(){try{if(document.fullscreenElement)await document.exitFullscreen();else{await document.documentElement.requestFullscreen();if(touch)await screen.orientation.lock('landscape')}}catch{}}
$('full').onclick=full;$('sound').onclick=()=>{prefs.sound=!prefs.sound;unlock();save();refresh()};
$('light').onclick=()=>{prefs.dusk=!prefs.dusk;save();refresh()};
$('settings').onclick=()=>settings();$('help').onclick=()=>guide();
$('gear').onclick=inspectWeapons;
$('operator').onclick=inspectOperators;
$('viewmode').onclick=toggleView;
$('region').onclick=chooseRegion;
$('choose').onclick=()=>picker('game','MOD SEÇ',types.map(g=>[icon(g.ic),g.name,g.sub]));
$('diff').onclick=()=>picker('diff','ZORLUK SEÇ',diffs.map((name,i)=>['',name,['Daha yavaş tepki, daha düşük hasar.','Dengeli hasar ve tepki süresi.','Hızlı tepki veren, isabetli rakipler.'][i]]));
$('rank').onclick=career;$('start').onclick=begin;
function backAction(){if(editing){endEdit(false);return true}if(panel){$('close').click();return true}if(state==='play'){if(m.largeMap)m.largeMap=false;else pause();return true}if(state==='result'){home();return true}return state==='load'}
window.backAction=backAction;window.gamePause=pause;refresh();
