"use strict";
// Jaunas distances sākuma iestatījumi. Katrai distancei piešķir savu ID un atslēgu.
window.MISIJA_DEFAULT = {
  v:8, autoNumbers:true, course:"free", title:"Mana distance", brief:"", storyIntro:"",
  min:60, pen:1, dq:0, bonus:0, phone:"", abil:true, uses:3,
  map:"osm", sf:null, finishPoint:null, geo:[], check:"gps", radius:30,
  facts:[], end:{full:"",part:"",fail:""}, kp:[], tasks:[]
};

// Older games shared one text field. Only migrate exact built-in introductions.
window.EXPEDITION_INTRO = 'Pazudusī ekspedīcija. Pētnieki devās mežā un vairs neatbild uz zvaniem. Atrodiet četras norādes, lai noskaidrotu, kur un kad viņus satikt, pa kuru ceļu doties un kā pazīt nometni.';
window.splitBrief = g => {
  if(typeof g.storyIntro==="string")return;
  const builtIn=g.brief===window.EXPEDITION_INTRO||g.brief===window.MISIJA_SAMPLE.brief;
  g.storyIntro=builtIn?g.brief:"";
  if(builtIn)g.brief=""
};
