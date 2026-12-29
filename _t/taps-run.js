async function run(one,zero){
 out(eng("APP_VERSION")+" short test");W.__dry={};
 eng('ACT.tab(document.querySelector("#tabs [data-tab=workout]"))');await sleep(900);eng('ACT.start({dataset:{day:"chestA"}})');await sleep(1200);eng('ACT.goEx({dataset:{i:"0"}})');await sleep(900);
 var word=function(w){return function(){return [].slice.call(D.querySelectorAll("#sheet button")).filter(function(b){return b.textContent.indexOf(w)>=0&&b.offsetWidth})[0]}};
 var close=async function(){eng("openSheetName&&closeSheet()");await sleep(700)};
 KIND=[["quick",40,0,0,1],["slow",300,0,0,1],["shaky 10",120,8,6,1]];
 await each("three lines",async function(){await close();zero()},function(){return q(".iw-mn")},function(){return eng("openSheetName")==="iwmenu"||eng("openSheetName")});
 await close();var ck=q('.iw-row.tr .ck');zero();await finger(ck,60,0,0,true);await sleep(500);out((one("tick")()===true?"ok   ":"FAIL ")+"tick a set "+eng("rowsFor(activeSession(),0).logged.filter(Boolean).length"));
 await each("pause, Settings",async function(){await close();eng("pauseScreenHtml()");await sleep(900);zero()},word("Settings"),one("iwSettings"));
 await close();eng("pauseScreenHtml()");await sleep(900);zero();var was=eng("activeSession().id");await finger(word("End workout")(),60,0,0,true);await sleep(2500);
 out("End workout: pressed "+JSON.stringify(W.__n)+", workout still open "+eng("!!activeSession()")+", page "+eng("PAGE&&PAGE.kind")+", sheet "+eng("openSheetName")+", its sets saved "+eng("(S.sessions['"+was+"']?Object.values(S.sets||{}).filter(x=>x.sessionId==='"+was+"').length:'?')"));
}
