'use strict';
const staticSite=document.documentElement?.hasAttribute('data-static');
const $ = s => document.querySelector(s);
const app = $('#app'), dialog = $('dialog');
const icons = {
  home:'M3 11 12 3l9 8v9h-6v-6H9v6H3Z',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  dumbbell:'M3 10l-2 2 3 3 2-2m12-2 2-2 3 3-2 2M8 3l-5 5 4 4 5-5zM16 21l5-5-4-4-5 5zM10 10l4 4',
  sound:'M11 4 5 9H2v6h3l6 5zM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14',
  mute:'M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6',
  star:'m12 2 3.2 6.5 7.1 1-5.2 5 1.3 7.1-6.4-3.4-6.4 3.4 1.3-7.1-5.2-5 7.1-1z',
  check:'m4 12 5 5 11-11', close:'M5 5l14 14m0-14L5 19',
  arrow:'M4 12h16m-7-7 7 7-7 7', back:'M20 12H4m7-7-7 7 7 7',
  chat:'M4 3h16q2 0 2 2v10q0 2-2 2H10l-6 4v-4q-2 0-2-2V5q0-2 2-2ZM7 8h10M7 12h6',
  pen:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
  mic:'M9 5a3 3 0 1 1 6 0v6a3 3 0 1 1-6 0zM5 11a7 7 0 0 0 14 0m-7 7v4m-3 0h6',
  clock:'M12 2a10 10 0 1 0 .01 0M12 6v6l4 2',
  flag:'M5 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0',
  cup:'M7 3h10v5c0 11-10 11-10 0zM7 5H2q0 7 6 7m9-7h5q0 7-6 7m-4 5v4m-5 0h10',
  cards:'M9 6h11q2 0 2 2v12H9zM5 17 2 5l11-3M13 11h5m-5 4h3',
  path:'M4 18h4m-4 0a2 2 0 1 1-.01 0M8 18h9a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8m3-2a2 2 0 1 0 .01 0',
  refresh:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
  stop:'M5 5h14v14H5Z'
};
const ico = name=>`<svg class="icon ${name}" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
const escapeText = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fox = '<img class="fox" src="assets/fox.webp" alt="">';
const flame = '<svg width="26" height="30" viewBox="0 0 26 30" aria-hidden="true"><path fill="#ff782d" d="M9 1Q21 5 20 14l3-4C32 31 2 37 1 19 0 11 11 10 9 1Z"/><path fill="#ffcb37" d="M13 14C13 18 7 19 8 24s11 5 10-2q0-4-5-8"/></svg>';
const bolt = '<svg width="24" height="28" viewBox="0 0 24 28" aria-hidden="true"><path d="M11 2h10l-7 9h6L5 26l4-11H3Z" fill="#ffcc21" stroke="#ffa615" stroke-width="2.8" stroke-linejoin="round"/></svg>';
const target = `<svg viewBox="0 0 90 90" width="70" height="70" aria-hidden="true"><circle cx="40" cy="50" r="34" fill="#e24f42"/><circle cx="40" cy="47" r="34" fill="#ff7560"/><circle cx="40" cy="47" r="25" fill="white"/><circle cx="40" cy="47" r="17" fill="#ff6353"/><circle cx="40" cy="47" r="8" fill="white"/><path d="M41 47 71 17" stroke="#254b70" stroke-linecap="round" stroke-width="6"/><path fill="#09ad91" d="M62 25V13L75 1v11h12L74 25Z"/></svg>`;
const lessons = [
  ['Workplace idioms','star',5,'Idioms 1–4'],
  ['Decisions & feelings','chat',4,'Idioms 5–8'],
  ['Women in tech','book',7,'Tekst 1'],
  ['Breaking stereotypes','book',8,'Tekst 2'],
  ['Changing careers','book',8,'Tekst 3'],
  ['Retell the first story','pen',6,'Sentence building'],
  ['Compare careers','pen',7,'Sentence building'],
  ['Talk about your job','mic',7,'Conversation'],
  ['Words in context','cards',5,'Vocabulary'],
  ['Chapter checkpoint','cup',4,'Mixed practice']
];
// The six review targets recorded after 5.1. New items come from attempts on this path.
const bank = course.bank;
const storage = 'taaltocht.path.5.2.v1';
function day(offset=0) {
  const d=new Date(); d.setDate(d.getDate()+offset);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
let state={extraDone:[],readPages:[],grammarDone:[],done:[],manual:[],undoable:[],runs:{},history:{},goal:20,sound:true,words:{},notes:{},missed:[],logged:0};
for(let i=0;i<6;i++) state.words[i]={due:'2026-12-28',level:0};
try { Object.assign(state,JSON.parse(localStorage.getItem(storage))); } catch {}
let timeout;
function toast(message) {
  const el=dialog.open?$('#modal-status'):$('#toast');
  el.hidden=false; el.textContent=message;
  clearTimeout(timeout); timeout=setTimeout(()=>el.hidden=true,3500);
}
function save(){
  try {localStorage.setItem(storage,JSON.stringify(state));}
  catch {toast('Browser storage unavailable. Keep this tab open.');}
}
function streak(){
  let n=0, start=state.history[day()]?0:1;
  while(state.history[day(-start-n)]) n++;
  return n;
}

const known = ()=>Object.keys(state.words).map(Number);

const shuffle = list=>{
  const arr=[...list];
  for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}
  return arr;
};
const ordered = ()=>known().sort((a,b)=>state.words[a].due.localeCompare(state.words[b].due)
  || state.words[a].level-state.words[b].level
  || (state.words[a].last||'').localeCompare(state.words[b].last||''));
const dataButton = (action,html,cls='',label='')=>`<button data-action="${action}" class="${cls}" ${label?'aria-label="'+label+'" title="'+label+'"':''}>${html}</button>`;
function popup(title,body){
  dialog.innerHTML=`<div class="row"><h2 id="modal-heading">${title}</h2>${dataButton('close',ico('close'),'round','Close')}</div>${body}<p id="modal-status" role="status"></p>`;
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
}
dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
dialog.onclose=()=>{
  if(dialog.open)return;
  if(dialog.querySelector('.reader'))silence();
  dialog.replaceChildren();
};
let audio, audioCtx, recorder, mic, clip, audioURL, recordingTimer;
function silence(){
  audio?.pause();
  window.speechSynthesis?.cancel();
}
function sound(text,id){
  silence();
  if(id>=6 && id<14){
    audio=new Audio('assets/phrase-'+(id-6)+'.mp3');
    audio.play().catch(()=>toast('Audio unavailable.'));
    return;
  }
  const synth=window.speechSynthesis;
  const fail=()=>toast('Install a Dutch voice on your device for read-aloud.');
  if(!synth)return fail();
  const voice=synth.getVoices().find(v=>/^nl/i.test(v.lang));
  if(!voice && synth.getVoices().length)return fail();
  const u=new SpeechSynthesisUtterance(text);
  if(voice)u.voice=voice;
  u.lang='nl-NL';u.rate=.88;
  u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))fail();};
  synth.speak(u);
}
window.speechSynthesis?.getVoices();
function chime(good){
  if(!state.sound || !window.AudioContext)return;
  audioCtx ||= new AudioContext();
  const tone=audioCtx.createOscillator(),gain=audioCtx.createGain(),t=audioCtx.currentTime;
  tone.frequency.setValueAtTime(good?600:300,t);
  tone.frequency.exponentialRampToValueAtTime(good?960:150,t+.14);
  gain.gain.setValueAtTime(.055,t);
  gain.gain.exponentialRampToValueAtTime(.0001,t+.24);
  tone.connect(gain).connect(audioCtx.destination);tone.start();tone.stop(t+.24);
}
// The original IDs are also browser save keys and study-log IDs. Keep them stable.
const units=[
  ['Meet Jacinta',[0,1,2,'g0',5]],
  ['Changing careers',[3,'g1',4,'g2',6]],
  ['Talk to your team',[7,'stress','reply',8]],
  ['Bring it together',['g3','past','g4',9]]
];
const extras={
  stress:['Say it differently','sound',4,'Sentence stress'],
  reply:['React to a plan','chat',4,'Conversation'],
  past:['What happened?','cards',7,'Past tense']
};
const pathKeys=units.flatMap(([,keys])=>keys);
const objectives={
  0:'Understand four everyday expressions on your first day at work.',
  1:'Tell a colleague how you feel about a decision.',
  2:'Find out why Jacinta turned down a promotion.',
  3:'Explain what people assume about Vincent’s job.',
  4:'Follow Marleen’s move from law to yoga.',
  5:'Retell Jacinta’s story and give reasons with omdat.',
  6:'Compare Vincent’s advice with Marleen’s choices.',
  7:'Talk about what you value in a job and what you would like to try.',
  8:'Discuss your role, your team and a change of plans.',
  9:'Use the words, expressions and grammar from all three stories.',
  g0:'Find the person or thing that die or dat describes.',
  g1:'Find the verb in a clause beginning with die or dat.',
  g2:'Choose die or dat for people, things and plurals.',
  g3:'Link two short sentences and put the verb in the right place.',
  g4:'Describe colleagues and places using longer clauses.',
  stress:'Use emphasis to show which part of a question you want to check.',
  reply:'Accept a suggestion, keep your options open or say no.',
  past:'Tell a story using simple past forms and past participles.',
  review:'Recall the words and grammar due for practice.'
};
function lessonInfo(key){
  if(key==='review')return ['Quick review','refresh',3,'Review'];
  if(grammarKey(key)){
    const [name,,minutes]=grammarLessons[key[1]];
    return [name,'pen',minutes,['Die & dat','Word order','Grammar','Sentence building','Sentence building'][key[1]]];
  }
  return extras[key]||lessons[key];
}
const completionList=key=>grammarKey(key)?state.grammarDone:extras[key]?state.extraDone:state.done;
const complete=key=>completionList(key).includes(key);
function current(){
  const pending=pathKeys.filter(key=>!complete(key));
  // An existing attempt (including a pre-redesign save) comes first.
  if(state.runs[state.lastLesson] && pending.includes(state.lastLesson))return state.lastLesson;
  return pending.find(key=>state.runs[key])??pending[0]??'review';
}
function nav(){
  return `<header><div class="nav wrap">
    <a class="brand" href="#learn" aria-label="Taaltocht · Learn"><img src="assets/bloom.svg" alt="">Taaltocht</a>
    <span class="learn-label">${ico('home')} Learn</span>
    <div class="stats">
      ${dataButton('streak',flame+streak(),'stat fire','Study streak')}
      ${dataButton('xp',bolt+Object.values(state.history).reduce((a,b)=>a+b,0)+' XP','stat xp','Path XP')}
      ${soundSwitch()}</div></div></header>`;
}
const soundSwitch=()=>dataButton('sound',ico(state.sound?'sound':'mute'),'round',state.sound?'Mute effects':'Enable effects');
function trail(keys,next){
  const xs=[41,30,44,59,46];
  const px=i=>xs[i]*6;
  let d='M'+px(0)+' 56';
  let progress='';
  const rows=keys.map((key,i)=>{
    const [title,ic,min,type]=lessonInfo(key),done=complete(key),active=key===next;
    const number=pathKeys.indexOf(key)+1;
    const caption=number?'Lesson '+number:type;
    const status=state.manual.includes(key)?'Marked complete':min+' min';
    const label=state.runs[key]?'Resume':done?'Replay':'Start';
    const y=i*112+56;
    if(i){
      const segment=` C${px(i-1)} ${y-56},${px(i)} ${y-56},${px(i)} ${y}`;
      d+=segment;
      if(complete(keys[i-1])&&(done||active))progress+=`M${px(i-1)} ${y-112}`+segment;
    }
    const unlocked=active||done||state.runs[key];
    const control=unlocked?`data-action="start-${key}"`:'disabled';
    return `<div class="step ${active?'active':done?'done':'later'} ${xs[i]>50?'left':''}" style="--pos:${xs[i]}%" data-step="${key}">
      <button class="node" ${control} tabindex="-1" aria-hidden="true">
        ${ico(active?'star':done?'check':ic)}
      </button>
      <button class="step-label" ${control} ${active?'aria-current="step"':''} aria-label="${unlocked?label:'Coming up'} ${title} · ${caption} · ${min} min">
        <strong>${title}</strong>
        <small>${caption} · ${status}</small>
        ${active?'<b>'+label+ico('arrow')+'</b>':''}
      </button></div>`;
  }).join('');
  return `<div class="trail"><svg aria-hidden="true" class="track" viewBox="0 0 600 ${keys.length*112}" preserveAspectRatio="none"><path d="${d}"/><path class="passed" d="${progress}"/></svg>
    ${keys.includes(next)&&keys.length>2?fox:''}${rows}</div>`;
}
function home(){
  const next=current(),daily=state.history[day()]||0;
  const completed=pathKeys.filter(complete).length;
  const index=units.findIndex(([,keys])=>keys.includes(next));
  const previous=pathKeys.filter(key=>complete(key)&&key!==next);

  app.innerHTML=nav()+`<main class="wrap layout">
  <section class="path">
    <div class="banner">
      <span>Chapter 5 ${index>=0?' &nbsp;·&nbsp; Part '+(index+1)+' of '+units.length:''}</span>
      <h1 lang="nl">Werk en beroepen</h1>
      <div class="bar"><i style="width:${completed/pathKeys.length*100}%"></i></div>
      ${dataButton('manage',completed+' of '+pathKeys.length+' lessons complete '+ico('arrow'),'manage','Manage lesson progress')}
    </div>
    <div class="daily">
      ${target}
      <div><div class="row"><strong>${daily>=state.goal?'Daily goal reached!':'Daily goal'}</strong>
        ${dataButton('goal',daily+' / '+state.goal+' XP','link','Edit daily goal')}</div>
        <div class="bar"><i style="width:${Math.min(100,daily/state.goal*100)}%"></i></div></div>
    </div>
    ${units.map(([name,keys],i)=>`
      <h2 class="separator ${i===index?'current-part':''}">Part ${i+1} · ${name}</h2>
      ${trail(keys,next)}`).join('')}
    ${completed===pathKeys.length||state.runs.review?
      '<h2 class="separator">Keep it fresh</h2>'+trail(['review'],next):''}
    <details class="archive"><summary>Lesson history & notes</summary>
      ${previous.map(key=>dataButton('start-'+key,ico('check')+lessonInfo(key)[0]+ico('refresh'),'replay-row')).join('')}
      <a class="replay-row" href="market.html">${ico('check')} De Markthal ${ico('refresh')}</a>
      ${readButton('notes',ico('book')+' Course material','replay-row')}
      ${dataButton('deck',ico('cards')+' My words & grammar','replay-row')}
    </details>
    ${!staticSite&&completed&&(state.logged!==completed||state.missed.length)?dataButton('log','Save to study log','link'):''}
  </section></main>`;
}
// Manual completion advances the path without grading unseen activities.
// Keep any unfinished attempt so the learner can resume it for full credit.
function markLesson(key){
  if(!pathKeys.includes(key)||complete(key))return false;
  completionList(key).push(key);
  state.manual.push(key);
  state.undoable.push(key);
  save();
  return true;
}
function clearManual(key){
  state.manual=state.manual.filter(k=>k!==key);
  state.undoable=state.undoable.filter(k=>k!==key);
}
function undoMark(key){
  if(!state.undoable.includes(key)||savingLog)return false;
  const list=completionList(key);
  list.splice(list.indexOf(key),1);
  clearManual(key);
  save();
  return true;
}
function lessonOptions(key,inSession=false){
  const number=pathKeys.indexOf(key),attempt=state.runs[key];
  const count=attempt?attempt.at+Number(!!attempt.feedback):0;
  const selector=inSession?'':`<select aria-label="Lesson" id="lesson-picker">${pathKeys.map((k,i)=>
    `<option value="${i}" ${key===k?'selected':''}>${i+1}. ${lessonInfo(k)[0]}${complete(k)?' ✓':''}</option>`).join('')}</select>`;
  const controls=inSession?dataButton('close','Keep learning','primary')+dataButton('leave','Save and exit','outline'):'';
  let action='';
  if(number>=0&&!complete(key)){
    action='<p>Marking complete saves your place and updates the map. Only practice earns XP and counts toward your streak.</p>'+
      dataButton('markdone-'+number,ico('check')+' Mark as complete',inSession?'manual-action link':'primary');
  }else if(state.undoable.includes(key)&&!savingLog){
    action='<p>Marked complete. Your practice is still available.</p>'+dataButton('undo-'+number,'Undo manual completion','outline');
  }else if(number>=0){
    action='<p>'+(state.manual.includes(key)?'Marked complete and saved to the study log.':'Lesson completed.')+'</p>';
  }
  popup(inSession?lessonInfo(key)[0]:'Lesson progress',`<div class="lesson-options">${selector}
    <p class="objective">${objectives[key]}</p>
    ${attempt?'<p>'+count+' of '+attempt.items.length+' activities finished.</p>':''}
    ${controls}${action}${inSession?'':dataButton('close','Back to map','manual-action link')}</div>`);
  if(!inSession)$('#lesson-picker').onchange=e=>lessonOptions(pathKeys[Number(e.target.value)]);
}
function collection(){
  popup('My words & grammar',`<div class="words">${ordered().map(id=>`<div class="word">
  ${dataButton('say-'+id,ico('sound'),'round','Listen in Dutch')}
  <div><strong lang="nl">${bank[id][0]}</strong><p>${meaning(id)}</p></div>
  <small>${state.words[id].due<=day()?'Due now':state.words[id].due===day(1)?'Tomorrow':state.words[id].due}</small>
  </div>`).join('')}</div>`);
}


const questions=[
  'Wat vind je belangrijk in een leidinggevende?',
  'Kun je zonder ervaring in de IT beginnen?',
  'Hoe help je een nieuwe collega?',
  'Wat vind je het belangrijkst in een baan?',
  'Wat wilde je vroeger worden?',
  'Welk beroep lijkt je interessant?',
  'Zou je van baan willen veranderen?',
  'Welk beroep zou je één dag willen proberen?'
];
const partner=[
  ['Ja, dan durf ik ook vragen te stellen.', 'Precies, dan weet je wat je moet doen.', 'Dat geeft mij ook meer zelfvertrouwen.'],
  ['Ja, zo heb ik het ook geleerd.', 'Klopt, met goede begeleiding leer je snel.', 'Misschien kun je eerst stage lopen.'],
  ['Goed idee. Dan weet je meteen waar alles is.', 'Fijn, dan durft die collega ook vragen te stellen.', 'Ja, zo leer je elkaar beter kennen.'],
  ['Ik werk ook graag in een leuk team.', 'Ik snap het. De huur is hoog.', 'Dan kun je je dag zelf indelen.'],
  ['Wat leuk! Ik wilde ook graag vliegen.', 'Ik wilde ook mensen helpen.', 'En nu? Geef je weleens les?'],
  ['Kook je thuis ook graag?', 'Hou je van moderne gebouwen?', 'Wat fotografeer je het liefst?'],
  ['Heb je al iets op het oog?', 'Welke opleiding zou je willen volgen?', 'Fijn dat je goed in je vel zit.'],
  ['Dan moet je wel vroeg opstaan!', 'Zou je ook een portret willen maken?', 'Welke planten vind je mooi?']
];
const voiceExamples=[
  'Ik vind het belangrijk dat mijn leidinggevende luistert.',
  'Volgens mij kun je veel op het werk leren.',
  'Ik stel mijn nieuwe collega aan het team voor.',
  'Ik wil graag met leuke mensen werken.',
  'Vroeger wilde ik muzikant worden.',
  'Het werk van een journalist lijkt me interessant.',
  'Misschien wil ik later in de zorg werken.',
  'Ik zou graag een dag kok zijn.'
];
const partnerLine=()=>run.voiceAnswer?voiceExamples[task.n]:partner[task.n][run.selected[0]];
const normal=s=>s.toLowerCase().replace(/[^\p{L}\p{N}-]+/gu,' ').trim();

const buildTips=[
  'Houd comes after ik. In stand goes after the thing you keep going.',
  'Start with Hoe, then the verb zit and the subject het. In elkaar finishes the question.',
  'Hem is the person receiving the ticket. Put in handen at the end.',
  'Uitmaken splits into maakt and uit. Mij tells us whose preference we mean.',
  'Doorhakken splits into hak and door around de knoop.',
  'Helemaal strengthens the expression. Zitten finishes the sentence.',
  'Tegen and aan surround the limit you are approaching.',
  'Use mijn with ik. Goed in mijn vel describes how I feel.'
];
function build(id){
  const words=bank[id][2].replace(/[.?]$/,'').split(' ');
  const order=mixedOrder(words);
  if(id===9&&normal(order.join(' '))==='mij maakt het niet uit')order.reverse();
  return {kind:'build',id,order};
}
// Keep choices with their own scenario. Only their display order changes.
const practice=course.practice;
const contextualTask=(kind,id)=>({kind,id,options:shuffle([0,1,2])});
const play=id=>contextualTask('audio',id);
function mixedOrder(values){
  const order=shuffle(values);
  if(order.every((x,i)=>x===values[i]))order.push(order.shift());
  return order;
}
const pairs=ids=>({kind:'pairs',ids,order:mixedOrder(ids)});
const connections=[
  ['Ik voel me fantastisch.','Dat lijkt me een goed idee.','Beide dagen zijn prima.','Ik neem nu een besluit.'],
  ['Ik hak de knoop door.','Ik zit goed in mijn vel.','Het maakt mij niet uit.','Ik zie het helemaal zitten.']
];
const connectionKeys=[1,3,2,0];
const meaning=id=>id===7?'how something is put together or works':bank[id][1];
function cardFor({kind,id}){
  if(id<6){
    const [scene,...options]=practice.recall[id-1];
    return {scene,ask:'Which job do I do?',options,why:bank[id][2]+' '+bank[id][3]};
  }
  if(id<14){
    const q=practice.expressions[id-6];
    if(kind==='idiom')return q;
    if(kind==='audio')return {...q,options:q.audioOptions||q.options,line:q.audioLine||q.line,
      why:q.audioWhy||q.why};
    const [line,...options]=q.cloze;
    return {ask:'Complete the expression',line,options,why:q.recallWhy||q.why};
  }
  const [scene,line,...rest]=id<24?practice.work[id-14]:practice.storyWords[id-24];
  return {scene,ask:'How would you say it?',line,options:rest.slice(0,3),why:rest[3]};
}
function exampleLine(line){
  return escapeText(line).replace(/\*\*(.+?)\*\*/g,'<mark>$1</mark>').replace('___','<span class="gap">___</span>');
}
function contextView(retry){
  const {kind,id,options}=task,q=cardFor(task);
  const label=kind==='audio'?'Listening':kind==='idiom'?'Everyday expressions':id<6?'At the market':id<14?'Recall':'At work';
  const choices=options.map((k,i)=>option(q.options[k],i)).join('');
  if(kind==='audio')return heading(retry+label,q.audioLine?'What does the speaker mean?':q.ask,q.audioLine?'Your team is discussing a possible delay.':q.scene)+
    '<div class="speech">'+fox+dataButton('listen',ico('sound')+' Play audio','listen big')+'</div>'+
    '<details><summary>Show transcript</summary><p lang="nl">'+exampleLine(q.line)+'</p></details>'+choices;
  const audioBtn=kind==='idiom'&&!q.audioLine?listenButton():'';
  return heading(retry+label,q.ask,q.scene)+
    (q.line?'<div class="example"><div lang="nl">'+exampleLine(q.line)+'</div>'+audioBtn+'</div>':'')+
    '<div lang="'+(kind==='idiom'?'en':'nl')+'">'+choices+'</div>';
}
function contextExplanation(item){
  const q=cardFor(item),gap=q.line?.includes('___');
  const answer=gap?q.line.replace('___',q.options[0]):q.options[0];
  const transcript=item.kind==='audio'?'<p lang="nl">'+exampleLine(q.line)+'</p>':'';
  return transcript+'<b>'+answer+'</b><p>'+q.why+'</p>';
}
function checkContext(pick){
  feedback(task.options[pick]===0,contextExplanation(task));
}
const sequence=(count,make)=>Array.from({length:count},(_,i)=>make(i));
function makeRun(key){
  let items=[];
  if(extras[key])items=extraRun(key);
  else if(grammarKey(key)){
    items=grammarRun(key);
    if(key==='g3')items.splice(3,0,{kind:'join',n:1});
    if(key==='g4')items.splice(3,0,{kind:'spot',n:1,id:41});
  }else if(key==='review'){
    const ids=ordered().slice(0,6);
    items=ids.map((id,i)=>i%3===0 && bank[id][2]?build(id):i%3===1 && id>=6 && id<14?play(id):recallTask(id));
    // Review related words as a set instead of six consecutive gap fills.
    for(const [low,high] of [[1,5],[6,13],[14,23],[24,32]]){
      const related=ids.filter(id=>id>=low&&id<=high);
      if(related.length>=4){
        items.splice(3,0,pairs(related.slice(0,3)));
        break;
      }
    }
  } else if(key===0){
    items=[build(0),contextualTask('idiom',7),contextualTask('idiom',8),build(7),
      contextualTask('idiom',6),contextualTask('idiom',9),play(6),build(9)];
  } else if(key===1){
    items=[state.words[6]?build(6):play(6),contextualTask('idiom',10),contextualTask('idiom',11),build(10),
      contextualTask('idiom',12),contextualTask('idiom',13),play(11),pairs([10,11,12,13])];
  } else if(key<=4){
    const text=key-2, base=24+3*text;
    items=[episodeTask(text,0),episodeTask(text,1),recallTask(base+1),
      episodeTask(text,2),pairs([base,base+1,base+2]),play([9,7,10][text])];

  } else if(key<=6){
    items=sequence(key===5?5:6,i=>{
      const n=i+(key===5?0:5);
      return {kind:'write',n,text:n<5?0:n<8?1:2};
    });
    if(key===5)items.splice(3,0,ruleTask(44));
  } else if(key===7){
    items=sequence(8,n=>({kind:'speak',n}));
    items.splice(3,0,play(11));
  } else if(key===8){
    items=[18,20,17,14,15,19,21,16,22,23].map(id=>contextualTask('situation',id));
    items.splice(7,0,pairs([14,15,17,18]));
  } else {
    items=[{kind:'connect'},build(11),play(13),recallTask(16),pairs([15,17,21,23]),
      {kind:'blank',n:2,id:36},build(10),{kind:'speak',n:6}];
  }
  // Teach the grammar just before the learner needs it in the story or retell.
  if(Number.isInteger(key)){
    const position=[0,3,3,3,3,0,3,7,3,3][key];
    items.splice(position,0,ruleTask(pathRules[key]));
  }
  if(key!=='review'){
    const due=ordered().filter(id=>state.words[id].due<=day() && !items.some(t=>t.id===id || t.ids?.includes(id)));
    const warmup=due.slice(0,items.length>8?1:2).map(id=>({...recallTask(id),warmup:true}));
    items.unshift(...warmup);
  }
  return {edition:2,items,at:0,misses:[],retries:0,draft:'',selected:[],matched:[],feedback:null};
}

let active,run,task,recorded=false;
function upgradeRun(saved){
  if(saved.edition===2)return;
  // Retain the learner’s place and score. Only discard input tied to replaced choices.
  saved.items=saved.items.map((old,i)=>{
    if(i<saved.at)return old;
    let item;
    switch(old.kind){
      case 'choice':case 'type':item=recallTask(old.id);break;
      case 'audio':case 'idiom':case 'situation':item=contextualTask(old.kind,old.id);break;
      case 'past':item=pastTask(old.n);break;
      case 'rule':item=ruleTask(old.id);break;
      case 'write':case 'speak':case 'connect':case 'join':case 'discover':item={...old,order:undefined};break;
      default:return old;
    }
    if(i===saved.at){
      saved.selected=[];saved.matched=[];
      if(saved.feedback&&old.kind==='speak')saved.voiceAnswer=true;
      if(saved.feedback&&['idiom','situation','audio','choice'].includes(item.kind)){
        saved.feedback.html=contextExplanation(item);
      }
    }
    return {...item,warmup:old.warmup,retry:old.retry};
  });
  saved.edition=2;
}
function start(key){
  active=state.lastLesson=key;
  run=state.runs[key] ||= makeRun(key);
  upgradeRun(run);
  // Remove the old vocabulary screen without shifting an in-progress answer.
  for(let i=run.items.length-1;i>=0;i--){
    if(run.items[i].kind!=='glossary')continue;
    run.items.splice(i,1);
    if(i<run.at)run.at--;
  }
  if(run.at>=run.items.length)return finish();
  if(Number.isInteger(key)&&!run.items.some(t=>t.kind==='rule'&&t.id===pathRules[key])){
    run.items.push(ruleTask(pathRules[key]));
  }
  save();
  showTask();
}
function resetAudio(){
  silence();
  clearTimeout(recordingTimer);
  if(recorder?.state==='recording')recorder.stop();
  mic?.getTracks().forEach(t=>t.stop());
  clip?.pause();
  if(audioURL)URL.revokeObjectURL(audioURL);
  clip=mic=recorder=audioURL=null;
  recorded=false;
}
const currentTitle=()=>lessonInfo(active)[0];
const heading=(label,title,detail='')=>`<div class="eyebrow">${label}</div><h1>${title}</h1>${detail?'<p class="detail">'+detail+'</p>':''}`;
const option=(text,n)=>`<button class="option" data-action="pick-${n}" aria-pressed="false"><kbd>${n+1}</kbd><span>${text}</span></button>`;
const listenButton=()=>dataButton('listen',ico('sound'),'listen','Listen');
function passage(n,selectable){
  const story=course.readings[n];
  let idx=0;
  return `<div class="story" lang="nl"><h3>${story.title}</h3>`+story.paragraphs.map(p=>{
    if(!selectable)return '<p>'+p+'</p>';
    return '<p>'+p.replace(/[\p{L}]+(?:[-'’][\p{L}]+)*/gu,w=>{
      const k=idx++;
      return `<button class="mark" data-action="mark-${k}" aria-pressed="${run.selected.includes(k)}">${w}</button>`;
    })+'</p>';
  }).join('')+'</div>';
}
function glossary(n){
  const r=course.readings[n];
  return `<details><summary>Vocabulaire · ${r.glossary.length} words</summary>
    <dl>${r.glossary.map(([nl,en])=>`<dt lang="nl">${nl}</dt><dd>${en}</dd>`).join('')}</dl></details>`+
    (r.tricky.length?`<details><summary>Struikelwoorden</summary>${r.tricky.slice(1).map(l=>l.startsWith('## ')?'<h3>'+l.slice(3)+'</h3>':'<p lang="nl">'+l+'</p>').join('')}</details>`:'');
}
function pairView(){
  const columns = task.kind==='join' ? joinColumns(task) : task.kind==='connect' ? connections :
    [task.ids.map(id=>bank[id][0]),task.order.map(meaning)];
  return '<div class="pairs">'+columns.map((col,side)=>'<div>'+col.map((word,n)=>
    dataButton('pair-'+side+'-'+n,word,'pair')).join('')+'</div>').join('')+'</div>';
}
function challenge(){
  const {kind,id,n,text}=task, word=bank[id], story=course.readings[text];
  const retry=task.retry?'Review · ':task.warmup?'Warm-up · ':'';
  switch(kind){
    case 'episode':case 'stress':case 'contrast':case 'reply':case 'pastBuild':case 'past':return guidedChallenge();
    case 'choice':case 'audio':case 'idiom':case 'situation':return contextView(retry);
    case 'build':return heading(retry+'Sentence builder','Make the Dutch sentence')+
      `<div class="speech">${fox}<b>${word[3]}</b></div><div class="tiles selected"></div><div class="tiles pool"></div>`;
    case 'predict':return heading('5.2 · Teksten en vocabulaire','Before you read')+
      '<p class="quote" lang="nl">'+course.intro+'</p><p>Choose one prediction per row.</p>'+phraseView();
    case 'preview':return heading('Tekst '+(text+1),course.international,'Tap unfamiliar words to flag them for the glossary.')+
      '<div class="tiles international">'+story.international.map((w,k)=>dataButton('mark-'+k,w,'mark')).join('')+'</div>';
    case 'read':return heading('Opdracht 1 · Tekst '+(text+1),course.underline,'Tap each profession once. Open the reading panel for word meanings and audio.')+
      readButton('ref:5.2-t'+(text+1),ico('book')+' Read & listen','material-open')+passage(text,true)+glossary(text);
    case 'reflect':return heading('Opdracht 1 · C',course.reflect,'Compare your predictions and tap the professions you found.')+
      (state.notes.predict?'<p class="quote">'+escapeText(state.notes.predict)+'</p>':'')+course.readings.map((r,k)=>`<details><summary>${r.title}</summary>${passage(k,false)}</details>`).join('')+
      phraseView()+'<div class="tiles international">'+task.options.map((w,k)=>dataButton('job-'+k,w,'mark')).join('')+'</div>';
    case 'write':return heading('Retell the story',retell[n][0],'Tap the phrases in order to complete the sentence.')+
      readButton('excerpt',ico('book')+' Read again','material-open')+
      support(teachingTip(retell[n][4]),'Grammar hint')+
      '<p class="retell" lang="nl"></p><div class="tiles pool"></div>';
    case 'speak':return heading('Conversation','Your turn','Pick a reply or record your own answer.')+
      `<div class="speech">${fox}<b lang="nl">${questions[n]}</b>${listenButton()}</div>
      ${support(talkEnglish[n].join('<br>'))}
      ${phraseView()}<div class="recorder">${dataButton('record',ico('mic')+' Record','outline')}<span id="mic-status">Up to 30 seconds · local playback</span></div>`;
    case 'pairs':return heading(retry+'Vocabulary','Match the pairs')+pairView();
    case 'connect':return heading('Checkpoint','Match the same meaning')+pairView();
    default:return grammarChallenge();
  }
}
function showTask(){
  resetAudio(); window.scrollTo(0,0);
  $('#toast').hidden=true;
  task=run.items[run.at];
  prepareInteraction();
  if(task.kind==='reflect'){
    task.options ||= shuffle([...new Set(course.readings.flatMap(r=>r.jobs)), 'tandarts','brandweerman','piloot']);
    run.jobs ||= [];
  }
  save();
  const length=run.items.length;
  const count=run.at+Number(!!run.feedback);
  const matching=['connect','pairs','join'].includes(task.kind);
  const checkLabel=({preview:'Read',predict:'Save prediction',reflect:'Compare',speak:'Partner reply'})[task.kind]||'Check';
  app.innerHTML=`<main class="session">
    <div class="session-head">${dataButton('exit',ico('close'),'round','Save and exit')}
    <div class="bar" role="progressbar" aria-label="Lesson progress" aria-valuenow="${count}" aria-valuemin="0" aria-valuemax="${length}"><i style="width:${100*count/length}%"></i></div>
    ${dataButton('overview',(run.at+1)+' / '+length,'steps','Lesson overview and progress')}
    <button class="material-open" data-reader="material" aria-label="Lesson notes" title="Lesson notes">${ico('book')} Notes</button>${soundSwitch()}</div>
    <div class="task ${task.kind}">${challenge()}</div>
    <div class="bottom"><div class="tray"><small>${currentTitle()}</small>${matching?'<div id="pair-tip" role="status">Pick one from each column.</div>':dataButton('check',checkLabel,'primary')}</div></div></main>`;
  if(['build','write','combine','pastBuild'].includes(task.kind))drawTiles();
  if($('.phrases'))drawPhrase();
  drawMarks();
  if($('.pairs'))drawPairs();
  document.querySelectorAll('.option').forEach((b,k)=>b.setAttribute('aria-pressed',task.kind==='combine'?run.link===k:run.selected.includes(k)));
  if(run.feedback)showFeedback();
  else{
    ready();
    if(task.kind==='episode'&&!run.selected.length)readingPanel();
  }
}
function drawMarks(){
  document.querySelectorAll('.mark,.stress .tile').forEach(el=>{
    const [action,i]=el.dataset.action.split('-');
    el.setAttribute('aria-pressed',(action==='job'?run.jobs:run.selected).includes(Number(i)));
  });
  if(task.kind==='refer'){
    const word=$('.interactive-line .mark[aria-pressed=true]');
    $('.referent').textContent=word?word.textContent.replace(/[,.?]$/,''):'____';
  }
}
function ready(){
  const check=$('[data-action="check"]');
  if(!check)return;
  switch(task.kind){
    case 'combine':check.disabled=run.link==null||run.selected.length!==task.order.length;break;
    case 'write':case 'build':case 'pastBuild':check.disabled=run.selected.length!==task.order.length;break;
    case 'predict':case 'reflect':case 'speak':
      check.disabled=recorder?.state==='recording'||(!recorded&&!groups().every((_,i)=>run.selected[i]!=null))||(task.kind==='reflect'&&!run.jobs.length);
      break;
    case 'spot':check.disabled=run.selected.length!==2;break;
    case 'preview':check.disabled=false;break;
    default:check.disabled=!run.selected.length;
  }
}
function drawTiles(){
  const tile=k=>dataButton('tile-'+k,task.order[k],'tile');
  if(task.kind==='write')$('.retell').innerHTML=fillSummary(tile);
  else $('.selected').innerHTML=run.selected.map(tile).join('')||'<span>Tap the words below</span>';
  $('.pool').innerHTML=task.order.map((w,k)=>run.selected.includes(k)?'<span aria-hidden="true" class="tile used">'+w+'</span>':tile(k)).join('');
}
function drawPairs(){
  document.querySelectorAll('.pair').forEach(el=>{
    const [,side,k]=el.dataset.action.split('-').map(Number);
    const matched=run.matched.some(p=>p[side]===k);
    el.disabled=matched;
    el.setAttribute('aria-pressed',run.selected[side]===k);
  });
}
function pickPair(side,n){
  run.selected[side]=run.selected[side]===n?null:n;
  const [a,b]=run.selected;
  if(a!=null && b!=null){
    const ok=task.kind==='join'?joinKey(task,a)===b:task.kind==='connect'?connectionKeys[a]===b:task.ids[a]===task.order[b];
    if(ok)run.matched.push([a,b]);
    else if(task.kind==='pairs')miss(task.ids[a]);
    else miss(task.kind==='join'?41:[13,11,9,10][a]);
    const hint=task.kind==='join'?joinHint(task,a):task.kind==='connect'?
      ['How do I feel?','Am I enthusiastic?','Does the day matter?','Have I made a choice?'][a]:
      cardFor({id:task.ids[a]}).line||practice.recall[task.ids[a]-1][0];
    const match=task.kind==='join'?joinColumns(task).map((col,i)=>col[i?b:a]).join(' '):
      task.kind==='connect'?connections[0][a]+' '+connections[1][b]:bank[task.ids[a]][0]+' · '+meaning(task.ids[a]);
    $('#pair-tip').textContent=ok?'✓ '+match:'Try again · '+hint;
    $('#pair-tip').className=ok?'matched':'retry';
    chime(ok);run.selected=[];
  }
  drawPairs();save();
  if(run.matched.length===(task.kind==='join'?joinColumns(task)[0].length:task.ids?.length||4))feedback(true,'All pairs matched.');
}
function miss(id){
  if(!run.misses.includes(id))run.misses.push(id);
  if(!state.missed.includes(id)) state.missed.push(id);
  state.words[id]={level:0,due:day(1),last:day()};
}
function learn(id){
  const old=state.words[id];
  if(old && (old.last===day() || old.due>day()))return;
  const level=Math.min(4,old?.level===undefined?0:old.level+1);
  state.words[id]={level,due:day([1,3,7,16,35][level]),last:day()};
}
function feedback(ok,html,self=false){
  const {id,kind}=task;
  if(id!=null){
    if(ok)learn(id);else miss(id);
  }
  if(kind==='pairs')task.ids.forEach(learn);
  // A missed item gets another retrieval after two intervening challenges, at most once per run.
  if(!ok && !task.retry){
    const retry={...task,retry:true};
    if(task.options && kind!=='reflect')retry.options=mixedOrder(task.options);
    run.items.splice(run.at+3,0,retry);
    run.retries++;
  }
  run.feedback={ok,html,self};
  save();chime(ok);showFeedback();
}
function showFeedback(){
  const {ok,html,self}=run.feedback;
  $('.task').classList.add('answered');
  document.querySelectorAll('.task button:not(.listen),input,textarea').forEach(el=>el.disabled=true);
  const last=run.at+1===run.items.length;
  if(!self&&task.kind!=='combine'){
    const selected=$('.task .option[aria-pressed=true]');
    selected?.classList.add(ok?'right':'wrong');
    if(!ok&&selected){
      const {kind,n,options,id}=task;
      const correct=kind==='rule'?options.indexOf(rules[id][3]):
        kind==='blank'?pronouns.indexOf(g.pronouns[n]):
        kind==='discover'?discoverKeys[n]:options.indexOf(kind==='reply'?task.tone:0);
      $('.task [data-action="pick-'+correct+'"]')?.classList.add('right');
    }
  }
  const bottom=$('.bottom');
  bottom.className='bottom '+(self?'neutral':ok?'yes':'no');
  const label=self?'Compare':ok?'Goed zo!':task.retry?'Check the correction':'You’ll try this again';
  bottom.innerHTML=`<div class="tray"><div class="message" role="status"><h2>${ico(self?'book':ok?'check':'refresh')}${label}</h2>${html}</div>
    ${dataButton('continue',last?'Finish':'Continue','primary')}</div>`;
  const bar=$('.session-head .bar');
  bar.firstChild.style.width=(100*(run.at+1)/run.items.length)+'%';
  bar.setAttribute('aria-valuenow',run.at+1);bar.setAttribute('aria-valuemax',run.items.length);
  $('.steps').textContent=(run.at+1)+' / '+run.items.length;
  $('.session').style.paddingBottom=(bottom.offsetHeight+36)+'px';
  if(document.activeElement?.matches('input,textarea'))document.activeElement.blur();
}
function check(){
  if(run.feedback || !$('[data-action="check"]:enabled'))return;
  const {kind,id,n,text}=task, word=bank[id], pick=run.selected[0];
  const audioExample=id>=6 && id<14 ? dataButton('say-'+id,ico('sound')+' Hear example','link'):'';
  switch(kind){
    case 'episode':case 'stress':case 'contrast':case 'reply':case 'pastBuild':case 'past':checkGuided();break;
    case 'choice':case 'audio':case 'idiom':case 'situation':checkContext(pick);break;
    case 'build':{
      const reply=run.selected.map(k=>task.order[k]).join(' ');
      const ok=normal(reply)===normal(word[2]) || (id===9&&normal(reply)==='mij maakt het niet uit');
      const note=id>=6?buildTips[id-6]:id===0?'Hij takes wil. The person comes first, then the verb, then the thing he wants.':'After ik ben, a profession usually has no article.';
      feedback(ok,'<b lang="nl">'+(ok&&id===9&&reply.startsWith('mij')?'Mij maakt het niet uit.':word[2])+'</b><p>'+note+'</p>'+audioExample);break;
    }
    case 'write':checkSummary();break;
    case 'predict':case 'reflect':case 'speak':{
      state.notes[kind+(n??'')]=recorded?'Recorded locally':$('.reply').textContent;
      if(kind==='predict')nextTask();
      else if(kind==='reflect'){
        const jobs=new Set(course.readings.flatMap(r=>r.jobs));
        const ok=run.jobs.length===jobs.size&&run.jobs.every(i=>jobs.has(task.options[i]));
        feedback(ok,course.readings.map(r=>'<p>'+r.jobs.join(', ')+'</p>').join(''));
      }else{
        run.voiceAnswer=recorded;
        feedback(true,'<b>'+(recorded?'One possible answer':'Your partner')+'</b><p lang="nl">'+partnerLine()+'</p>'+dataButton('partner',ico('sound')+' Listen','link'),true);
        if(window.speechSynthesis?.getVoices().some(v=>/^nl/i.test(v.lang)))sound(partnerLine());
      }
      break;
    }
    case 'preview':
      state.notes['flag'+text]=run.selected.map(k=>course.readings[text].international[k]);
      nextTask();break;
    case 'read':{
      const words=[...document.querySelectorAll('.story .mark')];
      const jobIndex=w=>course.readings[text].jobs.findIndex(job=>{
        const base=job.toLowerCase().replace('’',"'");
        return [base,base+'s',base+'en'].includes(w.toLowerCase());
      });
      const selected=run.selected.map(k=>jobIndex(words[k].textContent));
      const key=course.readings[text].jobs;
      const ok=key.every((_,j)=>selected.includes(j)) && !selected.includes(-1);
      feedback(ok,'<p>Book answers · '+key.join(', ')+'</p>');break;
    }
    default:checkGrammar();
  }
}
function nextTask(){
  run.at++;run.voiceAnswer=false;run.selected=[];run.link=null;run.jobs=[];run.matched=[];run.draft='';run.feedback=null;
  save();
  if(run.at>=run.items.length)return finish();
  showTask();
}
function finish(){
  resetAudio();window.scrollTo(0,0);
  const completed=completionList(active);
  const first=active!=='review'&&(!completed.includes(active)||state.manual.includes(active));
  const xp=first?20:10;
  if(first&&!completed.includes(active))completed.push(active);
  clearManual(active);
  state.history[day()]=(state.history[day()]||0)+xp;
  delete state.runs[active];save();
  const next=current();
  app.innerHTML=`<section class="finish wrap">${fox}<h1>Goed gedaan!</h1>
    <p>${currentTitle()} complete</p>
    <div class="rewards"><strong>${bolt}+${xp} XP</strong><strong>${flame}${streak()} day${streak()===1?'':'s'}</strong></div>
    <p>${run.misses.length?run.misses.length+' items scheduled for tomorrow.':'You’re all caught up for this lesson.'}</p>
    ${run.misses.length?'<p class="missed">'+run.misses.map(id=>bank[id][0]).join(' · ')+'</p>':''}
    ${next==='review'?'<h2>Chapter complete!</h2>':'<p class="next-name">Up next · '+lessonInfo(next)[0]+'</p>'}
    <div class="finish-actions">${next==='review'?dataButton('exit','Back to Learn','primary'):
      dataButton('start-'+next,'Continue '+ico('arrow'),'primary')+dataButton('exit','Back to Learn','link')}</div>
    ${staticSite?'<small>Progress saved in this browser.</small>':pathKeys.some(complete)?dataButton('log','Save to study log','link'):''}
    <p id="log-status" role="status"></p></section>`;
}
let savingLog=false;
async function logProgress(btn){
  if(staticSite||savingLog)return;
  savingLog=true;
  btn.disabled=true;
  const done=state.done.slice(),extra=[...state.grammarDone,...state.extraDone],missed=state.missed.slice();
  try{
    const res=await fetch('/study-log',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({section:'5.2',done,extra,missed})});
    if(!res.ok || !(await res.json()).ok)throw Error();
    state.logged=done.length+extra.length;
    state.undoable=state.undoable.filter(key=>!done.includes(key)&&!extra.includes(key));
    state.missed=state.missed.filter(id=>!missed.includes(id));
    save();btn.textContent='Saved to study log ✓';
  }catch{btn.disabled=false;toast('Couldn’t update the study files. Your browser still has the lesson.');}
  finally{savingLog=false;}
}
async function record(btn){
  if(recorder?.state==='recording'){recorder.stop();return;}
  resetAudio(); btn.disabled=true;
  const status=$('#mic-status');
  try {
    const input=await navigator.mediaDevices.getUserMedia({audio:true});
    if(!btn.isConnected||run.feedback){input.getTracks().forEach(t=>t.stop());return;}
    mic=input;
    const take=new MediaRecorder(input),chunks=[];
    recorder=take;
    take.ondataavailable=e=>chunks.push(e.data);
    take.onstop=()=>{
      input.getTracks().forEach(t=>t.stop());
      if(recorder!==take || !btn.isConnected)return;
      clearTimeout(recordingTimer);
      audioURL=URL.createObjectURL(new Blob(chunks,{type:take.mimeType}));
      clip=new Audio(audioURL);recorded=true;
      btn.innerHTML=ico('mic')+' Redo';
      status.innerHTML=dataButton('replay',ico('sound')+' Play back','link');
      ready();
    };
    take.start();ready();btn.disabled=false;btn.innerHTML=ico('stop')+' Stop';status.textContent='Recording…';
    recordingTimer=setTimeout(()=>{if(take.state==='recording')take.stop();},30000);
  }catch{resetAudio();btn.disabled=false;status.textContent='Mic unavailable. Pick a reply.';}
}
function route(){
  resetAudio();run=task=null;
  if(dialog.open)dialog.close();
  const old=location.hash.slice(1);
  home();
  // Keep the chapter header visible early on, then reveal the learner's place
  // with the preceding completed steps still in view.
  const step=$('.step.active');
  if(step.getBoundingClientRect().bottom+window.scrollY>window.innerHeight-16){
    step.scrollIntoView({block:'center'});
  }else window.scrollTo(0,0);
  // Keep old reading bookmarks useful without reintroducing a second screen.
  if(old&&old!=='learn'){
    history.replaceState(null,'','#learn');
    const page=old.split('/')[1];
    if(pageByKey.has(page))materialPanel(page,true);
  }
}
function exitLesson(){route();}
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-action]');
  if(!btn||btn.disabled)return;
  const [action,arg,other]=btn.dataset.action.split('-'),n=Number(arg);
  switch(action){
    case 'start':start(arg==='review'||grammarKey(arg)||extras[arg]?arg:n);break;
    case 'deck':collection();break;
    case 'exit':exitLesson();break;
    case 'close':dialog.close();break;
    case 'xp':popup('Path XP','<p>Earn 20 XP the first time you finish a lesson. Replays and quick reviews earn 10 XP. Your market board keeps its own score.</p>');break;
    case 'streak':popup('Study streak','<p>Complete a lesson or practice session each day to keep your streak. Your streak uses your device’s local date.</p>');break;
    case 'goal':popup('Daily goal','<p>How much time do you want to spend each day?</p>'+[10,20,40].map((goal,i)=>dataButton('set-'+goal,['One quick review','One new lesson','Two new lessons'][i]+' · '+goal+' XP',state.goal===goal?'primary':'outline')).join(''));break;
    case 'set':state.goal=n;save();dialog.close();home();break;
    case 'sound':
      state.sound=!state.sound;save();btn.outerHTML=soundSwitch();
      if(state.sound)chime(true);else silence();break;
    case 'say':sound(bank[n][0],n);break;
    case 'listen':sound(task.kind==='speak'?questions[task.n]:bank[task.id][0],task.id);break;
    case 'partner':sound(partnerLine());break;
    case 'record':record(btn);break;
    case 'replay':clip.currentTime=0;clip.play().catch(()=>toast('Playback failed. Record again.'));break;
    case 'pick':
      if(task.kind==='combine')run.link=n;else run.selected=[n];
      document.querySelectorAll('.option').forEach(b=>b.setAttribute('aria-pressed',b===btn));save();ready();break;
    case 'pair':pickPair(n,Number(other));break;
    case 'phrase':run.selected[n]=Number(other);drawPhrase();save();ready();break;
    case 'job':
      if(run.jobs.includes(n))run.jobs.splice(run.jobs.indexOf(n),1);else run.jobs.push(n);
      btn.setAttribute('aria-pressed',run.jobs.includes(n));save();ready();break;
    case 'mark':case 'tile':
      if(run.selected.includes(n))run.selected.splice(run.selected.indexOf(n),1);
      else{
        if(['refer','stress'].includes(task.kind))run.selected=[];
        if(task.kind==='spot'&&run.selected.length===2)run.selected.shift();
        run.selected.push(n);
      }
      if(action==='mark')drawMarks();else drawTiles();
      save();ready();break;
    case 'check':check();break;
    case 'continue':nextTask();break;
    case 'overview':lessonOptions(active,true);break;
    case 'manage':lessonOptions(current()==='review'?pathKeys.at(-1):current());break;
    case 'markdone':case 'undo':{
      const marked=action==='markdone';
      if(marked?markLesson(pathKeys[n]):undoMark(pathKeys[n])){
        exitLesson();
        toast('Lesson '+(n+1)+(marked?' marked complete.':' restored.'));
      }
      break;
    }
    case 'leave':dialog.close();exitLesson();break;
    case 'log':logProgress(btn);break;
  }
});
document.addEventListener('keydown',e=>{
  if(!$('.session') || dialog.open || e.isComposing || e.repeat || e.altKey || e.ctrlKey || e.metaKey)return;
  if(e.key==='Escape'){exitLesson();return;}
  if(e.target.matches('textarea'))return;
  if(/^[1234]$/.test(e.key) && !e.target.matches('input'))document.querySelectorAll('.option')[Number(e.key)-1]?.click();
  if(e.key==='Enter'&&(!e.target.matches('button')||e.target.matches('.option'))){
    e.preventDefault();$('[data-action="continue"],[data-action="check"]')?.click();
  }
});
window.addEventListener('hashchange',route);
window.addEventListener('pagehide',resetAudio);
route();
