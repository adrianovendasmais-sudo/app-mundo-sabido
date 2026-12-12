/* ========== início ========== */
applyPrefs();
recInit();
if(S.cur&&!S.shared)setProfile(S.cur);
if(!P&&S.profiles.length===1&&!S.shared)setProfile(S.profiles[0].id);
if(S.shared&&S.cur){S.cur=null;save();}
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}
if(!P)view={name:'who'};
else if(S.privOk&&pendingSess()&&(!licOn()||(licensed()&&proOk())))view={name:'avresume'};
hist=[{name:view.name,arg:view.arg}];hpos=0;
try{history.replaceState({i:0},'');}catch(e){}
applySkin();
render();
licBoot();
