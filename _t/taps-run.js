async function run(one,zero,only){
 var S=function(s){return D.querySelectorAll(s)},wait=function(m){return sleep(m)};
 var close=async function(){eng("openSheetName&&closeSheet()");eng("typeof trumpPage!='undefined'&&trumpPage&&ACT.trumpClose&&ACT.trumpClose()");await wait(350)};
 var log=function(){return eng("!!(PAGE&&PAGE.kind=='log')")};
 var word=function(w,s){return function(){return [].slice.call(S(s||"#sheet button")).filter(function(b){return b.textContent.indexOf(w)>=0&&b.offsetWidth})[0]}};
 out(eng("APP_VERSION"));
 // 1. the bar at the bottom
 var tabs=["workout","dashboard"];
 var o=0;await each("tab",async function(){await wait(500);zero();o=1-o},function(){return q('#tabs .tcap [data-tab="'+tabs[1-o]+'"]')},function(){var t=eng("TAB");return t===tabs[1-o]||("on "+t)});
 // a workout
 eng('ACT.tab(document.querySelector("#tabs [data-tab=workout]"))');await wait(900);
 eng('ACT.start({dataset:{day:"chestA"}})');await wait(1200);eng('ACT.goEx({dataset:{i:"0"}})');await wait(900);
 await each("three lines",async function(){await close();zero()},function(){return q(".iw-mn")},function(){var n=eng("openSheetName");return n==="iwmenu"||("sheet "+n+" "+JSON.stringify(W.__n))});
 var menu=async function(){await close();eng("ACT.iwMenu()");await wait(400);zero()};
 await each("menu, All exercises",menu,word("All exercises"),one("iwList"));
 await each("menu, Add exercises",menu,word("Add exercises"),one("addEx"));
 var p=async function(){await close();if(!log()){eng('ACT.pageBack()');await wait(600)}eng("pauseScreenHtml()");await wait(500);zero()};
 W.__dry.iwDropMenu=W.__dry.removeEx=1;
 await each("pause, End workout",p,word("End workout"),one("finish"));
 await each("pause, Superset",p,word("Superset"),one("ssPick"));
 await each("pause, Remove",p,word("Remove"),one("removeEx"));
 await each("pause, Settings",p,word("Settings"),one("iwSettings"));
 await close();W.__dry.iwDelSet=1;
 await each("delete a set",async function(){await close();eng("askDeleteSet(0,0)");await wait(400);zero()},word("Delete Set"),one("iwDelSet"));
 await each("delete, Cancel",async function(){await close();eng("askDeleteSet(0,0)");await wait(400);zero()},word("Cancel"),one("closeSheet"));
 // he holds a set: the iPhone sends no click after a long hold. Then ONE tap on Delete
 await close();zero();var row=q(".iw-row.tr .iw-n")||q(".iw-row.tr");await finger(row,620,0,0,false);await wait(500);out("     hold a set: sheet "+eng("openSheetName"));var b=word("Delete Set")();if(b){await finger(b,80,0,0,true);await wait(300);out((one("iwDelSet")()===true?"ok   ":"FAIL ")+"hold a set, then one tap on Delete")}
 W.__dry.infoSheet=0;var chips=[].slice.call(S(".iw-chips8 button")).map(function(b){return b.dataset.a});await close();
 for(var c of chips){W.__dry[c]=1;await (async function(c){await each("chip "+c,async function(){zero()},function(){return q('.iw-chips8 [data-a="'+c+'"]')},one(c))})(c)}
 var ck=q('[data-a="kpOpen"]');if(ck){ck.click();await wait(500);var rir=q('.kp-rir [data-a="kpRir"]');if(rir){W.__dry.kpRir=1;await each("RIR",async function(){zero()},function(){return q('.kp-rir [data-a="kpRir"]')},one("kpRir"))}}
}
