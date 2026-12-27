'use strict';
const staticSite=document.documentElement?.hasAttribute('data-static');

const $ = selector => document.querySelector(selector);
const dialog = $('dialog');
const art = name => 'assets/' + name + '.webp';
const icons = {
  sound:'<path d="M11 4 5 9H2v6h3l6 5zM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>',
  muted:'<path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6"/>',
  menu:'<path d="M3 5.5h18M3 12h18M3 18.5h18"/>',
  chat:'<path d="M4 3h16q2 0 2 2v10q0 2-2 2H10l-6 4v-4q-2 0-2-2V5q0-2 2-2Z"/><path d="M7 8h10M7 12h6"/>',
  retry:'<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>',
  bolt:'<path fill="#ff923d" d="M13.5 2 4 14h7l-1 8 10-13h-7z"/>',
  hint:'<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  close:'<path d="M5 5l14 14m0-14L5 19"/>',
  mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0m-7 7v4m-3 0h6"/>',
  stop:'<rect x="5" y="5" width="14" height="14" fill="currentColor" rx="2"/>',
  play:'<path d="M6 4v16l13-8z"/>',
  book:'<path d="M12 6C9 4 6 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-4-1-7 0-10 2v15"/>',
  check:'<path d="m3 13 6 6L21 5"/>'
};
function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
}
// Review deck, then the original 5.1 prompts in book order.
const review = [
  {text:'Ik wacht _ mijn eerste klant.', en:'I’m waiting for my first customer.', choices:['aan','op','naar'], answer:'op',
   tip:'Think of the Dutch word for “on”. English uses “for” here.',
   rule:'Wachten op iemand betekent “to wait for someone”.', explanation:'Use op after wachten for the person you’re waiting for.'},
  {text:'Hij _ een bos tulpen.', en:'He wants a bunch of tulips.', choices:['wilt','willen','wil'], answer:'wil',
   tip:'Willen is irregular. Think of the form you use with ik.',
   rule:'Bij hij krijgt wil geen t.', explanation:'Use wil with hij, zij or het. This verb breaks the usual -t rule.'},
  {text:'Ik informeer _ de prijs.', en:'I’m asking about the price.', choices:['naar','voor','aan'], answer:'naar',
   tip:'You’re asking for information. Think of the preposition in benieuwd …',
   rule:'Je informeert naar iets.', explanation:'Informeren naar means to ask about something.'}
];
const jobs = [
  ['flowers','iemand die bloemen verkoopt?', 'bloemist','florist','bloemenverkoper|bloemenverkoopster|bloemiste|bloemenhandelaar'],
  ['fruit','iemand die fruit en groente verkoopt?', 'groenteboer','greengrocer','groenteverkoper|groenteman|groentehandelaar|groenteverkoopster|groenteboerin'],
  ['spices','iemand die specerijen verkoopt?', 'kruidenspecialist','spice specialist','kruidenverkoper|specerijenverkoper|kruidenhandelaar|specerijenhandelaar|kruidenverkoopster|specerijenverkoopster'],
  ['donuts','iemand die donuts verkoopt?', 'donutverkoper','doughnut seller','donutverkoopster'],
  ['nuts','iemand die noten verkoopt?', 'notenspecialist','nut specialist','notenverkoper|notenverkoopster|notenhandelaar|notenboer'],
  ['fish','iemand die vis verkoopt?', 'visboer','fishmonger','visverkoper|visverkoopster|vishandelaar|viswinkelier'],
  ['cafe','iemand die gasten aan tafel bedient?', 'ober, serveerster','waiter, waitress','ober|serveerster|kelner|serveerder|bedieningsmedewerker'],
  ['building','de persoon die de Markthal heeft bedacht?', 'architect','architect','architecte|ontwerper']
].map(([image,question,word,en,alternatives]) => ({image,question,word,en,alternatives:alternatives.split('|')}));
const jobNotes = [
  ['Think of a word related to the singular form of bloemen.', 'Bloemen → bloem. The ending -ist can describe a profession.'],
  ['Dutch often combines a product and a job into one word.', 'Groente + boer. Here boer means a seller, even in a city shop.'],
  ['The book uses another word for seasonings as the first part of the job title.', 'Kruiden + specialist. The book uses kruiden here for herbs and spices.'],
  ['You can turn the action in the question into a noun for a person.', 'Donut + verkoper. The verb verkopen becomes verkoper for the person selling.'],
  ['Think of the type of expert you met at the spice stall.', 'Noten + specialist. Keep the plural noten in this compound.'],
  ['Think back to the ending of the job at the fruit stall.', 'Vis + boer. You can also say vishandelaar.'],
  ['Look at what the person is carrying. Who brings your order?', 'Ober and serveerster describe people serving guests.'],
  ['Look at the plans. Who designs a building before construction begins?', 'Use no article when naming a profession after zijn. Hij is architect.']
];
const promptStart = 'Wat is het beroep van ...';
const photos = 'manager / directeur ‒ verpleegkundige / verzorgende ‒ advocaat ‒ leerkracht ‒ brandweerman / brandweervrouw ‒ timmerman / timmervrouw ‒ fotograaf ‒ fysiotherapeut / sportmasseur ‒ piloot ‒ kok';

let toastTimer;
function notify(msg) {
  const box = dialog.open && $('#voiceNotice') ? $('#voiceNotice') : $('#toast');
  box.textContent = msg;
  box.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>box.hidden = true, 3800);
}
function normalize(answer) {
  return answer.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu,' ').trim().replace(/\s+/g,' ')
    .replace(/^(?:(?:hij|zij|ze|ik|dat|dit|het|die persoon) (?:is|ben) )?(?:(?:een|de|het) )?/,'').trim();
}
const storageKey = 'taaltocht.5.1.board';
function fresh() {
  return {results:[], answers:[], drafts:[], chats:[], tiles:[], video:null, photos:null,
    photoText:'', saved:false, mode:'names'};
}
let state = fresh(), effects = true, saving = false;
try {
  effects = localStorage.getItem('taaltocht.sound') !== 'off';
  const stored = JSON.parse(localStorage.getItem(storageKey));
  const old = JSON.parse(localStorage.getItem('taaltocht.5.1.v1'));
  if (stored) state = stored;
  else if (old && Array.isArray(old.results)) {
    // Migrate the original sequence without counting the active question as tried.
    state.results = old.results;
    state.answers = old.results.slice();
    state.drafts = old.results.map(r=>r?.value || '');
    if (old.draft) state.drafts[old.index] = old.draft;
    state.chats = old.chats || [];
    state.video = old.video;
    state.photos = old.photos;
    state.photoText = old.photoText;
    state.saved = old.saved;
  }
} catch { notify('Browser storage is unavailable. Leave this tab open to keep your place.'); }
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    localStorage.setItem('taaltocht.sound', effects ? 'on' : 'off');
  } catch { notify('Couldn’t save your place in this browser.'); }
}
const missed = () => state.results.flatMap((r,i) => r && !r.ok ? [i] : []);
const solved = (start,end) => state.answers.slice(start,end).filter(r=>r?.ok).length;
const score = () => state.results.filter(r=>r?.ok).length * 10
  + (state.photos === 'done' ? 10 : 0) + state.chats.length * 5;

function soundIcon() {
  $('#sound').innerHTML = icon(effects?'sound':'muted');
  $('#sound').title = effects ? 'Mute sound effects' : 'Enable sound effects';
  $('#sound').setAttribute('aria-pressed', effects);
}
let context;
function blip(good) {
  if (!effects || !window.AudioContext) return;
  context ||= new AudioContext();
  const t = context.currentTime, tone = context.createOscillator(), volume = context.createGain();
  tone.frequency.setValueAtTime(good ? 540 : 300, t);
  tone.frequency.exponentialRampToValueAtTime(good ? 1040 : 155, t + .12);
  volume.gain.setValueAtTime(.055,t);
  volume.gain.exponentialRampToValueAtTime(.0001,t+.22);
  tone.connect(volume).connect(context.destination);
  tone.start(t);
  tone.stop(t+.22);
}
soundIcon();
$('#sound').onclick = () => {
  effects = !effects;
  soundIcon();
  save();
  if (effects) blip(true);
  else window.speechSynthesis?.cancel();
};

const speaker = '<button class="listen" aria-label="Listen in Dutch" title="Listen in Dutch">'+icon('sound')+'</button>';
const recorder = '<button class="record" aria-label="Record yourself" title="Record yourself">'+icon('mic')+'<span>Speak</span></button>';
function modal(title,body) {
  stopAudio();
  $('#modal').innerHTML = '<div class="modal-head"><h2 id="modal-title">'+title+'</h2><button class="close" aria-label="Close">'+icon('close')+'</button></div>'+body;
  $('.close').onclick = () => dialog.close();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function collection() {
  const unlocked = jobs.filter((_,i)=>state.results[i+3]);
  modal('Word collection', '<p class="copy">'+unlocked.length+' / 8 · '+(unlocked.length?'Listen again to the book answers.':'Answer market questions to collect new words here.')+'</p>'+
    unlocked.map(j=>'<div class="row"><img alt="" src="'+art(j.image)+'"><div><strong lang="nl">'+j.word+'</strong><p>'+j.en+'</p></div><span>'+speaker+'</span></div>').join('')+
    '<p class="notice" role="status" id="voiceNotice"></p>');
  dialog.querySelectorAll('.listen').forEach((el,i)=>el.onclick = () => speak(unlocked[i].word,el));
}
let recording, playback, stream, recordingURL, timer, audioSession=0;
function stopAudio() {
  audioSession++;
  $('#toast').hidden = true;
  window.speechSynthesis?.cancel();
  document.querySelectorAll('.playing').forEach(el=>el.classList.remove('playing'));
  clearTimeout(timer);
  if (recording?.state==='recording') recording.stop();
  stream?.getTracks().forEach(t=>t.stop());
  playback?.pause();
  if (recordingURL) URL.revokeObjectURL(recordingURL);
  $('.replay')?.remove();
  if (dialog.querySelector('.record')) resetMic(dialog.querySelector('.record'));
  recording = playback = stream = recordingURL = null;
}
function speak(text,button=$('.listen')) {
  if (recording?.state==='recording') return notify('Stop your recording first.');
  const synth = window.speechSynthesis;
  const fail = () => {
    const msg = 'No Dutch voice available. Install a Dutch voice on your device or try another browser.';
    if (dialog.open && $('#voiceNotice')) { $('#voiceNotice').hidden=false; $('#voiceNotice').textContent = msg; }
    else notify(msg);
  };
  if (!synth) return fail();
  synth.cancel();
  playback?.pause();
  const voices = synth.getVoices();
  const voice = voices.find(v=>/^nl[-_]NL$/i.test(v.lang)) || voices.find(v=>/^nl\b/i.test(v.lang));
  if (voices.length && !voice) return fail();
  const line = new SpeechSynthesisUtterance(text);
  line.lang='nl-NL';
  if (voice) line.voice=voice;
  line.rate=.88;
  line.onstart = () => button.classList.add('playing');
  line.onend = () => button.classList.remove('playing');
  line.onerror = e => {
    button.classList.remove('playing');
    if (!['canceled','interrupted'].includes(e.error)) fail();
  };
  synth.speak(line);
}
window.speechSynthesis?.getVoices();
function resetMic(btn) {
  btn.innerHTML = icon('mic')+'<span>Speak</span>';
  btn.classList.remove('live');
  btn.setAttribute('aria-label','Record yourself');
  btn.title = 'Record yourself';
  btn.disabled=false;
}
function bindRecord() {
  const btn = dialog.querySelector('.record');
  btn.onclick = async () => {
    if (recording?.state==='recording') { recording.stop(); return; }
    stopAudio();
    const session = audioSession;
    btn.disabled = true;
    try {
      const mic = await navigator.mediaDevices.getUserMedia({audio:true});
      if (session!==audioSession) { mic.getTracks().forEach(t=>t.stop()); return; }
      stream = mic;
      recording = new MediaRecorder(mic);
      const chunks = [];
      recording.ondataavailable = e=>chunks.push(e.data);
      recording.onstop = () => {
        mic.getTracks().forEach(t=>t.stop());
        if (session!==audioSession) return;
        clearTimeout(timer);
        $('#toast').hidden = true;
        resetMic(btn);
        recordingURL = URL.createObjectURL(new Blob(chunks,{type:recording.mimeType}));
        playback = new Audio(recordingURL);
        const replay = document.createElement('button');
        replay.className = 'record replay';
        replay.innerHTML = icon('play');
        replay.title='Play your recording';
        replay.setAttribute('aria-label',replay.title);
        replay.onclick = () => {
          window.speechSynthesis?.cancel();
          playback.currentTime = 0;
          playback.play().catch(()=>notify('Unable to play the recording.'));
        };
        btn.after(replay);
      };
      recording.start();
      btn.disabled=false;
      btn.classList.add('live');
      btn.innerHTML = icon('stop')+'<span>Stop</span>';
      btn.title = 'Stop recording';
      btn.setAttribute('aria-label',btn.title);
      timer = setTimeout(()=>{if(recording?.state==='recording') recording.stop();},12000);
      notify('Recording for up to 12 seconds. Tap stop to listen back.');
    } catch {
      if (session!==audioSession) return;
      stopAudio();
      notify('Microphone unavailable. Allow microphone access for this site or practise aloud.');
    }
  };
}
window.addEventListener('pagehide',stopAudio);

const smallButton = (cls, glyph, label) =>
  `<button type="button" class="${cls}" title="${label}" aria-label="${label}">${icon(glyph)}</button>`;
const detailsButton = smallButton('help','hint','Show hint');
const micButton = smallButton('practice','mic','Record yourself');
const badge = i => `<div class="art"><img src="${art(jobs[i].image)}" alt="">
  <span class="number">${i+1}</span>${speaker}</div>`;
const setLabel = (el,label) => {
  el.title = label;
  el.setAttribute('aria-label',label);
};
function practice(text) {
  modal('Speak aloud',`<p class="copy" lang="nl">${speaker} ${text}</p>
    <p class="notice">Record up to 12 seconds. Play it back and compare. Your recording stays on this device until you close this window.</p>
    <div class="recordings">${recorder}</div><p id="voiceNotice" role="status"></p>`);
  dialog.querySelector('.listen').onclick = e=>speak(text,e.currentTarget);
  bindRecord();
}
function updateBoard() {
  const tried = state.results.filter(Boolean).length;
  const total = tried + Number(state.photos==='done');
  const chat = state.mode==='chats';
  $('#xp').textContent = score()+' XP';
  $('#count').textContent = total+' / 12';
  $('#progress').setAttribute('aria-valuenow',total);
  $('#progress').setAttribute('aria-valuetext', total+' of 12 answered');
  $('#progress').innerHTML = Array.from({length:12},(_,i)=>
    '<span class="'+(i<total?'lit':'')+'"></span>').join('');
  $('#stall-count').textContent = (chat ? state.chats.length : solved(3,11))+' / 8';
  $('#review-count').textContent = solved(0,3)+' / 3';
  $('#summary').textContent = tried<11 ? (11-tried)+' of 11 practice questions left' :
    (tried-missed().length)+' / 11 correct on the first try';
  const pending = [state.video!=='done' && 'video',state.photos!=='done' && 'ten job clues'].filter(Boolean);
  $('#notice').textContent = staticSite || tried<11 ? 'Your work is saved in this browser.' :
    pending.length ? 'You can save now. The '+pending.join(' and ')+' will stay open in your study log.' :
    'All activities complete. Save to finish section 5.1.';
  $('#log').hidden = staticSite;
  $('#log').disabled = saving || state.saved || tried<11;
  $('#log').textContent = saving?'Saving…':state.saved?'Saved ✓':'Save to study log';
  save();
}
function attempt(i, result) {
  // Retrying changes current feedback, never the first-try score or review list.
  state.results[i] ||= result;
  state.answers[i] = result;
  updateBoard();
  blip(result.ok);
}
function jobMatch(job,value) {
  const normalized = normalize(value);
  const model = job.word.split(', ').includes(normalized) || normalized === normalize(job.word);
  return {value,ok:model || job.alternatives.includes(normalized),model};
}
function feedback(card,result,text) {
  card.classList.toggle('good',!!result?.ok);
  card.classList.toggle('miss',!!result && !result.ok);
  const status = card.querySelector('.feedback');
  status.textContent = text;
  status.hidden = !text;
}
function toggleNote(card,text) {
  const note = card.querySelector('.note');
  note.textContent = text;
  note.hidden = !note.hidden;
  card.querySelector('.help').setAttribute('aria-expanded',!note.hidden);
}
function jobCard(job,index) {
  const i = index+3;
  const card = document.createElement('article');
  card.className = 'stall';
  card.innerHTML = badge(index)+`
    <div class="body">
      <div class="question"><label lang="nl" for="job${index}">${job.question}</label>${detailsButton}</div>
      <select class="job-choice" lang="nl" aria-label="Kies een beroep · ${job.question}">
        <option value="" disabled>Kies een beroep…</option>
        ${jobs.map(j=>j.word).sort().map(w=>'<option>'+w+'</option>').join('')}
        <option value="custom">Zelf invullen…</option>
      </select>
      <form class="answer" hidden>
        <input id="job${index}" lang="nl" placeholder="Beroep…" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="100" enterkeyhint="done">
        <button class="send" title="Check answer" aria-label="Check answer">${icon('arrow')}</button>
      </form>
      <div class="result"><p class="feedback" role="status" hidden></p>${micButton}</div>
      <p class="note" hidden></p>
    </div>`;
  const input = card.querySelector('input'), help = card.querySelector('.help');
  const listen = card.querySelector('.listen'), send = card.querySelector('.send');
  const prompt = promptStart+' '+job.question;
  input.value = state.drafts[i] || '';
  const chooser=card.querySelector('.job-choice');
  chooser.value=input.value && !jobs.some(j=>j.word===input.value)?'custom':input.value;
  input.form.hidden=chooser.value!=='custom';
  chooser.onchange=()=>{
    input.form.hidden=chooser.value!=='custom';
    if(!input.form.hidden){input.focus();return;}
    state.drafts[i]=input.value=chooser.value;
    submit(jobMatch(job,input.value));
  };
  function paint() {
    const result = state.answers[i];
    const word = result?.model && index!==6 ? 'Goed!' : (result?.ok?'Goed!':'Book')+' · '+job.word;
    feedback(card,result,result ? word+' · '+job.en : '');
    card.querySelector('.note').hidden = true;
    help.setAttribute('aria-expanded',false);
    setLabel(help,result?'Explain this word':'Show hint');
    setLabel(listen,result?'Hear the book answer':'Listen in Dutch');
    card.querySelector('.practice').hidden = !result;
    send.innerHTML = icon(result?.ok?'check':result?'retry':'arrow');
    send.disabled = !!result?.ok;
    setLabel(send,result?.ok?'Correct':result?'Try again':'Check answer');
    input.setAttribute('aria-invalid',!!result && !result.ok);
  }
  function submit(result) {
    attempt(i,result);
    paint();
  }
  input.oninput = event => {
    state.drafts[i] = input.value;
    const match = jobMatch(job,input.value);
    const previous = state.answers[i];
    if (match.ok && !event.isComposing && !previous?.ok) submit(match);
    else {
      state.answers[i] = match.ok && !event.isComposing ? match : null;
      if (previous) { paint(); updateBoard(); }
      else save();
      if (!match.ok && input.value.trim()) {
        // A live spelling cue never spends an attempt on a half-typed word.
        const prefix = normalize(input.value);
        const possible = [...job.word.split(', '),...job.alternatives].some(w=>w.startsWith(prefix));
        feedback(card,null,!possible && prefix.length>2 ? 'No match yet · Enter to compare' : '');
      } else if (!match.ok) feedback(card,null,'');
    }
  };
  card.querySelector('form').onsubmit = e => {
    e.preventDefault();
    if (state.answers[i]) {
      if (!state.answers[i].ok) input.select();
    } else if (normalize(input.value)) submit(jobMatch(job,input.value.trim()));
    else input.focus();
  };
  help.onclick = () => toggleNote(card,jobNotes[index][state.answers[i]?1:0]);
  listen.onclick = () => speak(state.answers[i]?job.word:prompt,listen);
  card.querySelector('.practice').onclick = () => practice(job.word);
  paint();
  return card;
}
function reviewCard(q,i) {
  const card = document.createElement('article');
  card.className = 'warm-card';
  card.innerHTML = `<div class="question">${speaker}<h3 lang="nl">${q.text.replace('_','<span class="blank">___</span>')}</h3>${detailsButton}</div>
    <p class="gloss">${q.en}</p><div class="choices">${q.choices.map(w=>'<button class="choice" lang="nl">'+w+'</button>').join('')}</div>
    <p class="feedback" role="status" hidden></p><p class="note" hidden></p>`;
  const buttons = card.querySelectorAll('.choice');
  function paint() {
    const r = state.answers[i];
    setLabel(card.querySelector('.help'),r?'Show Dutch explanation':'Show hint');
    buttons.forEach(el=>{
      const chosen = r?.value===el.textContent;
      el.classList.toggle('correct',chosen && r.ok);
      el.classList.toggle('wrong',chosen && !r.ok);
      el.setAttribute('aria-pressed',chosen);
    });
    card.querySelector('.blank').textContent = r?.ok?q.answer:'___';
    feedback(card,r,r ? (r.ok?'Goed! ':'Try again · ')+q.explanation : '');
    card.querySelector('.note').hidden = true;
    card.querySelector('.help').setAttribute('aria-expanded',false);
  }
  buttons.forEach(el=>el.onclick = () => {
    const value = el.textContent;
    attempt(i,{value,ok:value===q.answer});
    paint();
  });
  card.querySelector('.listen').onclick = e=>speak(q.text.replace('_',state.answers[i]?q.answer:'…'),e.currentTarget);
  card.querySelector('.help').onclick = () => toggleNote(card,state.answers[i]?q.rule:q.tip);
  paint();
  return card;
}

function chatCard(item,i) {
  const card = document.createElement('article');
  card.className = 'stall conversation';
  card.innerHTML = badge(i)+`<div class="body">
    <h3 lang="nl">${item.line}</h3><p class="gloss">${item.gloss}</p>
    <p class="goal">You · ${item.goal}</p>
    <div class="sentence" lang="nl"></div><div class="tiles" lang="nl"></div>
    <p class="feedback" role="status" hidden></p></div>`;
  const sentence = card.querySelector('.sentence'), tiles = card.querySelector('.tiles');
  const listen = card.querySelector('.listen');
  const selected = state.tiles[i] ||= [];
  const order = item.reply.map((_,n)=>n);
  for (let n=order.length-1;n>0;n--) {
    const k = Math.floor(Math.random()*(n+1));
    [order[k],order[n]] = [order[n],order[k]];
  }
  if (order.every((n,k)=>n===k)) order.reverse();
  function tile(n) {
    const button = document.createElement('button');
    button.className = 'tile';
    button.textContent = item.reply[n];
    button.onclick = () => {
      if (selected.includes(n)) selected.splice(selected.indexOf(n),1);
      else selected.push(n);
      draw(true);
      save();
    };
    return button;
  }
  function draw(interactive) {
    const full = selected.length === order.length;
    const correct = full && (selected.every((n,k)=>k===n) || item.also?.includes(selected.join('')));
    const sentenceText = selected.map(n=>item.reply[n]).join(' ').replace(/^./,c=>c.toUpperCase()).replace(' Ik ',' ik ')+item.goal.slice(-1);
    listen.onclick = () => speak(correct?item.reaction:item.line,listen);
    if (full && interactive) blip(correct);
    if (correct) {
      if (!state.chats.includes(i)) { state.chats.push(i); updateBoard(); }
      sentence.textContent = sentenceText;
      tiles.innerHTML = speaker+micButton+smallButton('again','retry','Build again');
      tiles.querySelector('.listen').onclick = e=>speak(sentenceText,e.currentTarget);
      tiles.querySelector('.practice').onclick = () => practice(sentenceText);
      tiles.querySelector('.again').onclick = () => { selected.length=0; draw(); save(); };
      feedback(card,{ok:true},item.reaction+' · '+item.meaning);
    } else {
      sentence.replaceChildren(...selected.map(tile));
      if (!selected.length) sentence.textContent='Tap words below';
      tiles.replaceChildren(...order.filter(n=>!selected.includes(n)).map(tile));
      feedback(card,full?{ok:false}:null,full?item.tip+' Tap a word to remove it.':'');
    }
  }
  draw();
  return card;
}
function market(mode) {
  state.mode = mode;
  const chat = mode==='chats';
  $('#names').setAttribute('aria-pressed',!chat);
  $('#chats').setAttribute('aria-pressed',chat);
  $('#intro').hidden = chat;
  $('#prompt').textContent = chat?'Market chats':promptStart;
  $('#prompt').lang = chat?'en':'nl';
  $('#guide').textContent = chat?'Build a reply at any stall. Tap a word again to undo.':'Pick a job at any stall for instant feedback.';
  $('#stalls').replaceChildren(...(chat?exchanges.map(chatCard):jobs.map(jobCard)));
  updateBoard();
}

const photo = $('.photo-entry input');
const photoChoices=document.createElement('div');
photoChoices.className='photo-choices';
photoChoices.lang='nl';
photo.form.before(photoChoices);
for(const job of [...photos.split(' ‒ '),'kapper','rechter','bakker','monteur'].sort()){
  const button=document.createElement('button');
  button.textContent=job;
  button.onclick=()=>{
    const list=photo.value.split(', ').filter(Boolean);
    photo.value=(list.includes(job)?list.filter(x=>x!==job):[...list,job]).join(', ');
    photo.oninput();
  };
  photoChoices.append(button);
}
function photoResult() {
  for(const btn of photoChoices.children)btn.setAttribute('aria-pressed',photo.value.split(', ').includes(btn.textContent));
  const compared = state.photos==='done';
  $('#photo-result').hidden = !compared;
  $('#photo-result').textContent = compared?'All ten matched · '+photos:'';
  $('#compare').textContent = compared?'Record yourself':'Check ten jobs';
}
function mediaChanged() {
  state.saved = false;
  $('#status').textContent = '';
  updateBoard();
}
photo.oninput = () => {
  state.drafts[11]=photo.value;
  state.photoText='';
  state.photos=null;
  photoResult();
  mediaChanged();
};
$('.photo-entry').onsubmit = e => {
  e.preventDefault();
  if (state.photos==='done') return practice(photos);
  if (!normalize(photo.value)) { photo.focus(); return; }
  state.photoText = photo.value;
  const chosen=photo.value.split(', ').map(normalize);
  const titles=photos.split(' ‒ ');
  const matches=title=>[title,...title.split(' / ')].map(normalize);
  const count=titles.filter(title=>matches(title).some(w=>chosen.includes(w))).length;
  const extra=chosen.filter(w=>!titles.some(title=>matches(title).includes(w)));
  if(count!==titles.length || extra.length || chosen.length!==10){
    $('#photo-result').hidden=false;
    $('#photo-result').textContent=count+' of 10 matched. '+(extra.length?'Check these choices · '+extra.join(', '):chosen.length>10?'Choose one title per clue.':'Keep looking for the other professions.');
    return;
  }
  state.photos='done';
  blip(true);
  photoResult();
  mediaChanged();
};
$('#watched').onchange = e => {
  state.video=e.target.checked?'done':null;
  mediaChanged();
};
$('#log').onclick = async () => {
  if(staticSite)return;
  const finished = state;
  const data = {missed:missed(),video:state.video==='done',photos:state.photos==='done'};
  saving = true;
  updateBoard();
  try {
    const response = await fetch('/study-log', {method:'POST', headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    if (!response.ok || !(await response.json()).ok) throw Error();
    if (finished===state && data.video===(state.video==='done') && data.photos===(state.photos==='done')) {
      state.saved = true;
      $('#status').textContent = 'Study files updated. First-try misses are due tomorrow.';
    }
  } catch {
    $('#status').textContent = 'Couldn’t update your study files. Your work is still in this browser.';
  } finally { saving=false; updateBoard(); }
};

function render() {
  $('#watched').checked = state.video==='done';
  photo.value = state.photoText || state.drafts[11] || '';
  photoResult();
  $('#status').textContent='';
  $('#reviews').replaceChildren(...review.map(reviewCard));
  market(state.mode);
}
function resetDialog() {
  modal('Restart lesson?', '<p class="copy">This clears your answers and XP for this run.</p><div class="modal-menu"><button class="primary" id="restart">Restart</button><button class="quiet" id="cancel">Cancel</button></div>');
  $('#restart').onclick = () => {
    state = fresh(); dialog.close(); render();
  };
  $('#cancel').onclick = () => dialog.close();
}
$('#names').innerHTML = icon('book')+'Job titles';
$('#chats').innerHTML = icon('chat')+'Market chats';
$('#names').onclick = () => market('names');
$('#chats').onclick = () => market('chats');
$('#warm-title').innerHTML = icon('bolt')+'Warm-up';
$('#words').onclick = collection;
$('#menu').innerHTML = icon('menu');
$('#menu').onclick = () => {
  modal('Lesson 5.1',`<p class="copy">Nederlands in actie · Werk en beroepen</p>
    <div class="row">Warm-up<span>${solved(0,3)} / 3</span></div>
    <div class="row">Beroepen<span>${solved(3,11)} / 8</span></div>
    <div class="row">Bonus chats<span>${state.chats.length} / 8</span></div>
    <p class="notice">Pick any question. The top bar counts first attempts and the ten-job challenge. Each correct first answer earns 10 XP. A chat earns 5 XP once. Revising an answer keeps your original score.</p>
    <div class="modal-menu"><button class="secondary" id="collection">Word collection</button>
    <button class="secondary" id="speak">Practise speaking</button>
    <button class="quiet" id="reset">Restart lesson</button></div>`);
  $('#collection').onclick = collection;
  $('#speak').onclick = () => practice('Wat vindt u van de Markthal?');
  $('#reset').onclick = resetDialog;
};
dialog.onclose = stopAudio;
dialog.onclick = e => { if (e.target===dialog) dialog.close(); };
render();
