// The empty HTML shells of the Home tab and its inside pages.
// Each entry: h = the page's HTML, c = extra class names for the page, i = settings of its graph
// (unit, def = the range that opens first, rk = which ranges it has, ranges = the graph data).
// The numbers are filled in from the workout log by lvSync() before a page draws, so ranges starts empty here.
const N4P = {
  n4dash: {
    c: "",
    i: null,
    h: '<div class="n4-dhead"><h1 class="n4-lt">Dashboard</h1><a class="n4-avatar" data-a="n4acct" aria-label="Profile">NI</a></div><div class="n4-dpad">' +
       '<div class="n4-dg"><!--c:score-->' +
       '<a class="n4-card n4-ring n4-k-score n4-w2" data-a="n4go" data-k="n4score"><b class="n4-ct">Training score</b><span class="n4-chev">' +
       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span>' +
       '<div class="n4-rw"><div class="n4-rd">' +
       '<svg class="dsv n4-k-score" data-f="0.80000" data-off="75.664" data-rot="274.170" width="108" height="108" viewBox="0 0 108 108"><circle cx="54" cy="54" r="43.50" fill="none" stroke="var(--trk)" stroke-width="21"/><circle class="arc" cx="54" cy="54" r="43.50" fill="none" stroke="var(--c)" stroke-width="21" stroke-linecap="round" stroke-dasharray="273.319" stroke-dashoffset="273.319" transform="rotate(-76.1700 54 54)" style="transition:stroke-dashoffset .9s cubic-bezier(.25,.46,.2,1)"/><g class="dbg" style="transform-origin:54px 54px;transition:transform .9s cubic-bezier(.25,.46,.2,1)"><g transform="translate(54 10.50) scale(1.105)"><g class="n4-pop"><path d="M-4.4 0h7.6M0.2 -3.4L3.6 0L0.2 3.4" fill="none" stroke="#000" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></g></g></g></svg></div>' +
       '<div class="n4-rm"><span>This week</span><b class="n4-cc">80<i>/100</i></b></div></div></a><!--/c--><!--c:sets-->' +
       '<a class="n4-card n4-mini n4-k-sets" data-a="n4go" data-k="n4sets"><b class="n4-ct">Sets</b><span class="n4-chev">' +
       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span><span class="n4-cs">This week</span><b class="n4-big n4-cc">119</b>' +
       '<div class="n4-wk">' +
       '<div class="n4-wp"><i><em style="height:64%"></em></i><i><em style="height:73%"></em></i><i><em style="height:82%"></em></i><i><em style="height:91%"></em></i><i><em style="height:68%"></em></i><i><em style="height:86%"></em></i><i><em style="height:77%"></em></i></div>' +
       '<div class="n4-wx"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span class="n4-on">S</span><span>S</span></div></div></a><!--/c-->' +
       '<!--c:ex--><a class="n4-card n4-mini n4-k-ex" data-a="n4go" data-k="n4ex"><b class="n4-ct">Exercises</b><span class="n4-chev">' +
       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span><span class="n4-cs">This week</span><b class="n4-big n4-cc">37</b>' +
       '<div class="n4-wk">' +
       '<div class="n4-wp"><i><em style="height:91%"></em></i><i><em style="height:76%"></em></i><i><em style="height:76%"></em></i><i><em style="height:91%"></em></i><i><em style="height:76%"></em></i><i><em style="height:76%"></em></i><i><em style="height:76%"></em></i></div>' +
       '<div class="n4-wx"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span class="n4-on">S</span><span>S</span></div></div></a><!--/c-->' +
       '<!--c:weigh-->' +
       '<a class="n4-card n4-row n4-wrow n4-k-weigh n4-w2" data-a="n4wlog"><span class="n4-wl"><b class="n4-ct">Morning weigh-in</b><span class="n4-wsub">@WSUB@</span></span><span class="n4-rv">@WRV@</span></a><!--/c-->' +
       '<!--c:work-->' +
       '<div class="n4-card n4-mini n4-ins n4-k-work n4-wkcard" data-a="n4wkcard"><b class="n4-ct">Workouts</b><span class="n4-chev" data-a="n4go" data-k="n4workouts">' +
       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span>@WKCARD@</div><!--/c-->' +
       '<!--c:weighin--><a class="n4-card n4-mini n4-ins n4-k-weigh" data-a="n4go" data-k="n4weighin"><b class="n4-ct">Weigh-in</b><span class="n4-chev">' +
       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span><span class="n4-cs">Last 5 weeks</span>' +
       '<div class="n4-cal35"><i class="n4-y"></i><i class="n4-dn"></i><i class="n4-dn"></i><i class="n4-y"></i><i class="n4-dn"></i><i class="n4-y"></i><i class="n4-y"></i><i class="n4-dn"></i><i class="n4-dn"></i><i class="n4-y"></i><i class="n4-y"></i><i class="n4-y"></i><i class="n4-y"></i><i class="n4-dn"></i><i class=""></i><i class=""></i><i class=""></i><i class="n4-dn"></i><i class="n4-y"></i><i class="n4-y"></i><i class=""></i><i class=""></i><i class="n4-y"></i><i class="n4-dn"></i><i class="n4-y"></i><i class="n4-dn"></i><i class="n4-y"></i><i class="n4-y"></i><i class="n4-dn"></i><i class="n4-dn"></i><i class="n4-y"></i><i class="n4-dn"></i><i class="n4-y"></i><i class="n4-y"></i><i class="n4-dn"></i></div></a><!--/c-->' +
       '<!--c:m-lats--><a class="n4-card n4-mini n4-ins n4-k-body" data-a="n4go" data-k="n4lats"><b class="n4-ct">Lats</b><span class="n4-chev">' +
       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span><span class="n4-cs">Last 7 days</span><img class="n4-bodyc" src="pictures/cards/lats.webp" alt=""><b class="n4-big n4-cc n4-lo">8<small>sets</small></b></a><!--/c-->' +
       '<!--c:m-sidedelts--><a class="n4-card n4-mini n4-ins n4-k-body" data-a="n4go" data-k="n4sdelts"><b class="n4-ct">Side Delts</b><span class="n4-chev">' +
       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span><span class="n4-cs">Last 7 days</span><img class="n4-bodyc" src="pictures/cards/sidedelts.webp" alt=""><b class="n4-big n4-cc n4-lo">9<small>sets</small></b></a><!--/c-->' +
       '<!--c:scale--><a class="n4-card n4-w2 n4-scw n4-k-scale" data-a="n4go" data-k="n4scale"><b class="n4-ct">Scale weight</b><span class="n4-chev">' +
       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span><span class="n4-cs">Last 30 days</span>' +
       '<div class="n4-scs"><div><span><i class="n4-dot"></i>Today</span><b class="n4-cc">65.3<small>kg</small></b></div>' +
       '<div><span><i class="n4-dot n4-g"></i>Average</span><b>64.9<small>kg</small></b></div></div>' +
       '<svg class="n4-scg" viewBox="0 0 318 188" preserveAspectRatio="none" width="100%" height="188"><defs><linearGradient id="n4scf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c)" stop-opacity=".26"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs><path d="M4.0 112.9 C5.8 111.6 11.1 104.7 14.7 104.7 C18.3 104.7 21.8 110.2 25.4 112.9 C28.9 115.7 32.5 121.2 36.1 121.2 C39.6 121.2 43.2 114.3 46.8 112.9 C50.3 111.6 53.9 117.1 57.4 112.9 C61.0 108.8 64.6 93.7 68.1 88.2 C71.7 82.7 75.3 80.0 78.8 80.0 C82.4 80.0 80.6 85.5 89.5 88.2 C98.4 91.0 123.4 96.5 132.3 96.5 C141.2 96.5 139.4 92.4 143.0 88.2 C146.5 84.1 146.5 75.9 153.7 71.8 C160.8 67.6 178.6 63.5 185.7 63.5 C192.9 63.5 192.9 71.8 196.4 71.8 C200.0 71.8 203.5 63.5 207.1 63.5 C210.7 63.5 214.2 70.4 217.8 71.8 C221.4 73.1 224.9 74.5 228.5 71.8 C232.0 69.0 235.6 56.7 239.2 55.3 C242.7 53.9 246.3 60.8 249.9 63.5 C253.4 66.3 257.0 73.1 260.6 71.8 C264.1 70.4 267.7 56.7 271.2 55.3 C274.8 53.9 278.4 63.5 281.9 63.5 C285.5 63.5 289.1 59.4 292.6 55.3 C296.2 51.2 299.7 40.2 303.3 38.8 C306.9 37.5 312.2 45.7 314.0 47.1 L314.0 160 L4.0 160 Z" fill="url(#n4scf)"/><path d="M4.0 112.9 C5.8 112.3 11.1 109.3 14.7 108.8 C18.3 108.4 21.8 109.5 25.4 110.2 C28.9 110.9 32.5 112.5 36.1 112.9 C39.6 113.4 43.2 112.9 46.8 112.9 C50.3 112.9 53.9 113.5 57.4 112.9 C61.0 112.4 64.6 110.8 68.1 109.4 C71.7 108.0 75.3 105.9 78.8 104.7 C82.4 103.5 80.6 103.1 89.5 102.4 C98.4 101.6 123.4 101.2 132.3 100.0 C141.2 98.8 139.4 97.1 143.0 95.3 C146.5 93.5 146.5 91.6 153.7 89.4 C160.8 87.3 178.6 83.9 185.7 82.4 C192.9 80.8 192.9 80.8 196.4 80.0 C200.0 79.2 203.5 78.4 207.1 77.6 C210.7 76.9 214.2 76.3 217.8 75.3 C221.4 74.3 224.9 73.1 228.5 71.8 C232.0 70.4 235.6 68.0 239.2 67.1 C242.7 66.1 246.3 65.9 249.9 65.9 C253.4 65.9 257.0 67.3 260.6 67.1 C264.1 66.9 267.7 65.1 271.2 64.7 C274.8 64.3 278.4 65.1 281.9 64.7 C285.5 64.3 289.1 63.5 292.6 62.4 C296.2 61.2 299.7 58.6 303.3 57.6 C306.9 56.7 312.2 56.7 314.0 56.5" fill="none" stroke="rgba(235,235,245,.42)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.0 112.9 C5.8 111.6 11.1 104.7 14.7 104.7 C18.3 104.7 21.8 110.2 25.4 112.9 C28.9 115.7 32.5 121.2 36.1 121.2 C39.6 121.2 43.2 114.3 46.8 112.9 C50.3 111.6 53.9 117.1 57.4 112.9 C61.0 108.8 64.6 93.7 68.1 88.2 C71.7 82.7 75.3 80.0 78.8 80.0 C82.4 80.0 80.6 85.5 89.5 88.2 C98.4 91.0 123.4 96.5 132.3 96.5 C141.2 96.5 139.4 92.4 143.0 88.2 C146.5 84.1 146.5 75.9 153.7 71.8 C160.8 67.6 178.6 63.5 185.7 63.5 C192.9 63.5 192.9 71.8 196.4 71.8 C200.0 71.8 203.5 63.5 207.1 63.5 C210.7 63.5 214.2 70.4 217.8 71.8 C221.4 73.1 224.9 74.5 228.5 71.8 C232.0 69.0 235.6 56.7 239.2 55.3 C242.7 53.9 246.3 60.8 249.9 63.5 C253.4 66.3 257.0 73.1 260.6 71.8 C264.1 70.4 267.7 56.7 271.2 55.3 C274.8 53.9 278.4 63.5 281.9 63.5 C285.5 63.5 289.1 59.4 292.6 55.3 C296.2 51.2 299.7 40.2 303.3 38.8 C306.9 37.5 312.2 45.7 314.0 47.1" fill="none" stroke="var(--c)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="314.0" cy="56.5" r="3.6" fill="#8E8E93" stroke="#1C1C1E" stroke-width="2"/><circle cx="314.0" cy="47.1" r="4.6" fill="var(--c)" stroke="#1C1C1E" stroke-width="2"/><line x1="4.0" x2="4.0" y1="161.0" y2="169.0" stroke="rgba(235,235,245,.45)" stroke-width="1.6" stroke-linecap="round"/><circle cx="14.7" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="25.4" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="36.1" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="46.8" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="57.4" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="68.1" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="78.8" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="89.5" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="100.2" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="110.9" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="121.6" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="132.3" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="143.0" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="153.7" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><line x1="164.3" x2="164.3" y1="161.0" y2="169.0" stroke="rgba(235,235,245,.45)" stroke-width="1.6" stroke-linecap="round"/><circle cx="175.0" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="185.7" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="196.4" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="207.1" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="217.8" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="228.5" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="239.2" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="249.9" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="260.6" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="271.2" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="281.9" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="292.6" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="303.3" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><line x1="314.0" x2="314.0" y1="161.0" y2="169.0" stroke="rgba(235,235,245,.45)" stroke-width="1.6" stroke-linecap="round"/><text x="3.0" y="183" class="n4-sct">13 Nov</text><text x="164.3" y="183" class="n4-sct" text-anchor="middle">28 Nov</text><text x="315.0" y="183" class="n4-sct" text-anchor="end">12 Dec</text></svg></a><!--/c-->' +
       '<!--end--></div></div>',
  },
  n4score: {
    c: "",
    i: null,
    h: '<div class="n4-snav"><a class="n4-circ" data-a="pageBack" aria-label="Back">' +
       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></a>' +
       '<div class="n4-tt">@TITLE@</div><div class="n4-caps"><i data-a="n4cal" aria-label="Calendar">' +
       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M7.5 13h1M11.5 13h1M15.5 13h1M7.5 16.5h1M11.5 16.5h1" stroke-width="2"/></svg></i><i data-a="n4share" aria-label="Share">' +
       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M6 11H5.5A1.5 1.5 0 0 0 4 12.5v7A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5H18"/></svg></i></div></div>' +
       '<div class="n4-swk n4-k-score">@WEEK@</div><div id="n4day" class="n4-dayb"><div class="n4-sbig">@DIAL@</div><div class="n4-two n4-scw2 n4-k-score">' +
       '<div><span class="n4-bl">Training score</span><b class="n4-bn n4-cc">@SCORE@/100</b></div></div><div class="n4-sg"><div class="n4-g2">' +
       '<a class="n4-card n4-mini n4-k-sets" data-a="n4go" data-k="n4sets"><b class="n4-ct">Sets</b><span class="n4-chev">' +
       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span><span class="n4-cs">@DAYW@</span><b class="n4-big n4-cc">@SETS@</b>@BODY@</a>' +
       '<a class="n4-card n4-mini n4-k-ex" data-a="n4go" data-k="n4ex"><b class="n4-ct">Exercises</b><span class="n4-chev">' +
       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span><span class="n4-cs">@DAYW@</span><b class="n4-big n4-cc">@EXN@</b>@EXD@</a></div></div>' +
       '<div class="n4-blk n4-kopen n4-k-move">@MOVE@</div><div class="n4-two">' +
       '<div class="n4-k-steps"><span class="n4-bl">Steps</span><b class="n4-bn n4-q">@STEPS@</b></div>' +
       '<div class="n4-k-dist"><span class="n4-bl">Distance</span><b class="n4-bn n4-q">@DIST@<i>KM</i></b></div></div><div class="n4-two n4-one n4-k-elev">' +
       '<div><span class="n4-bl">Elevation gain</span><b class="n4-bn n4-q">@ELEV@<i>M</i></b></div></div><div style="height:40px"></div></div>',
  },
  n4sets: {
    c: "",
    i: {"unit":"sets","def_":"W","ranges":{},"avgRanges":["M","6M","Y"],"below":"","def":"W"},
    h: '<div class="n4-pg n4-glow n4-k-sets"><div class="n4-nav"><a class="n4-circ" data-a="pageBack" aria-label="Back">' +
       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></a>' +
       '<h1>Sets</h1><span class="n4-sp"></span></div><div id="app"></div></div>',
  },
  n4ex: {
    c: "",
    i: {"unit":"exercises","ranges":{},"avgRanges":["M","6M","Y"],"below":"","def":"W"},
    h: '<div class="n4-pg n4-glow n4-k-ex"><div class="n4-nav"><a class="n4-circ" data-a="pageBack" aria-label="Back">' +
       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></a>' +
       '<h1>Exercises</h1><span class="n4-sp"></span></div><div id="app"></div></div>',
  },
  n4workouts: {
    c: "",
    i: {"unit":"workouts","ranges":{},"avgRanges":["M","6M","Y"],"below":"","def":"W"},
    h: '<div class="n4-pg n4-glow n4-k-work"><div class="n4-nav"><a class="n4-circ" data-a="pageBack" aria-label="Back">' +
       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></a>' +
       '<h1>Workouts</h1><span class="n4-sp"></span></div><div id="app"></div></div>',
  },
  n4lats: {
    c: "",
    i: {"unit":"sets","ranges":{},"avgRanges":["M","6M","Y"],"below":"","def":"W"},
    h: '<div class="n4-pg n4-glow n4-k-body"><div class="n4-nav"><a class="n4-circ" data-a="pageBack" aria-label="Back">' +
       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></a>' +
       '<h1>Lats</h1><span class="n4-sp"></span></div><div id="app"></div></div>',
  },
  n4sdelts: {
    c: "",
    i: {"unit":"sets","ranges":{},"avgRanges":["M","6M","Y"],"below":"","def":"W"},
    h: '<div class="n4-pg n4-glow n4-k-body"><div class="n4-nav"><a class="n4-circ" data-a="pageBack" aria-label="Back">' +
       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></a>' +
       '<h1>Side Delts</h1><span class="n4-sp"></span></div><div id="app"></div></div>',
  },
  n4scale: {
    c: "",
    i: {"unit":"kg","ranges":{},"avgRanges":["W","M","6M","Y"],"below":"","rk":["W","M","6M","Y"],"def":"W"},
    h: '<div class="n4-pg n4-glow n4-k-scale n4-scalepg"><div class="n4-nav"><a class="n4-circ" data-a="pageBack" aria-label="Back">' +
       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></a>' +
       '<h1>Scale weight</h1><a class="n4-circ" data-a="n4wlog" aria-label="Add weight">' +
       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></a></div>' +
       '<div id="app"></div></div>',
  },
  n4weighin: {
    c: "",
    i: null,
    h: '<div class="n4-pg n4-k-weigh n4-wipg"><div class="n4-snav"><a class="n4-circ" data-a="pageBack" aria-label="Back">' +
       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></a>' +
       '<div class="n4-tt">Weigh-in</div></div><div id="n4wi"></div></div>',
  },
};
