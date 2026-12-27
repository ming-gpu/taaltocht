'use strict';
// A page is a reading, dialogue, exercise, or the teaching material for a section.
// Reference panels use the same pages without navigating away from an active answer.
const chapters=readerData.chapters;
const pages=chapters.flatMap((c,chapter)=>c.pages.map(page=>({...page,chapter})));
const pageByKey=new Map(pages.map(page=>[page.key,page]));
const isStory=p=>['Reading','Dialogue'].includes(p.kind);
const readButton=(cmd,label,cls='')=>`<button type="button" class="${cls}" data-reader="${cmd}">${label}</button>`;
const shortTitle=p=>p.title.split(' | ')[0];
function lessonMaterial(){
  if(grammarKey(active))return '5.5';
  if(active==='stress')return '5.3';
  if(active==='reply')return '5.4';
  if(active==='past')return '5.6-o21';
  if(task.text!=null)return '5.2-t'+(task.text+1);
  if(task.kind==='rule'&&[34,35,36,41].includes(task.id))return '5.5';
  if(active==='review'||task.kind==='pairs'||task.kind==='choice')return '5.v';
  return ['5.2-o1','5.2-o1','5.2-t1','5.2-t2','5.2-t3','5.2-o2','5.2-o2','5.2-o3','5.2-o4','5.2-o5'][active]||'5.2';
}
function materialPanel(key,browse=false){
  const page=pageByKey.get(key);
  if(!page)return;
  silence();
  const i=pages.indexOf(page),previous=pages[i-1],next=pages[i+1];
  const selectors=`<div class="shelf-title">
    <select id="chapter" aria-label="Chapter">${chapters.map((c,i)=>
      `<option value="${i}" ${page.chapter===i?'selected':''}>${i?i+' · ':''}${escapeText(c.name)}</option>`).join('')}</select>
    <select class="page-picker" aria-label="Material">${chapters[page.chapter].pages.map(p=>
      `<option value="${p.key}" ${p.key===key?'selected':''}>${escapeText(p.title)}</option>`).join('')}</select>
    </div>`;
  const footer=browse?`<div class="read-footer">
    ${previous?readButton('page:'+previous.key,ico('back')+' Previous','outline'):''}
    ${readButton('done',state.readPages.includes(key)?'Read ✓':'Mark as read','link')}
    ${next?readButton('page:'+next.key,'Next '+ico('arrow'),'primary'):''}</div>`:
    closeReading('Back to lesson');
  if(browse){state.lastRead=key;save();}
  popup(browse?'Course material':'Lesson notes',`<div class="reader">
    ${browse?selectors:''}${pageBody(page)}${footer}</div>`);
  if(browse){
    $('#chapter').onchange=e=>materialPanel(chapters[Number(e.target.value)].pages[0].key,true);
    $('.page-picker').onchange=e=>materialPanel(e.target.value,true);
  }
}
function closeReading(label){
  return '<div class="read-action">'+dataButton('close',label,'primary return-task')+'</div>';
}
// Use the same paragraph boundaries for the short story and the original.
function storyLines(text,n){
  const [start,end]=episodes[text][n];
  return (course.adapted?.[text]||course.readings[text].paragraphs).slice(start-2,end-1);
}
// Match the form in the story, teach the dictionary form and its use here.
const readingWords=new Map([
  ['minderheid','de minderheid','minority','Women make up less than half of the team.'],
  ['leiden','leiden','to lead','Het team leiden means to be in charge of the team.'],
  ['geen zin in','geen zin hebben in','to have no desire for','Ik had geen zin in gedoe means I didn’t want any hassle.'],
  ['gedoe','het gedoe','hassle or fuss','Jacinta wants to avoid trouble with her colleague.'],
  ['achteraf','achteraf','in hindsight','She looks back on a decision she already made.'],
  ['zelfvertrouwen','het zelfvertrouwen','self-confidence','Vertrouwen in jezelf means believing in yourself.'],
  ['ondersteuning','de ondersteuning','support','Ondersteuning bieden means to offer help.'],
  ['techniek','de techniek','technology','Here it means technical knowledge.'],
  ['er niet bij horen','erbij horen','to belong','With niet, the women feel left out.'],
  ['serieus genomen worden','serieus nemen','to take seriously','Worden makes this passive. They want to be taken seriously.'],
  ['advies','het advies','advice','Advies geven means to suggest what someone should do.'],
  ['trots','trots op','proud of','Wees trots op jezelf means be proud of yourself.'],
  ['klanten','de klant','customer','Klanten is plural. These are the people who use the software.'],
  ['schoonheidsspecialist','de schoonheidsspecialist','beautician','Someone who gives beauty treatments.'],
  ['vakbeurs','de vakbeurs','trade fair','An event where people discover products for their profession.'],
  ['folder','de folder','leaflet','Here it means a small printed brochure.'],
  ['vertegenwoordiger','de vertegenwoordiger','sales representative','Someone who sells products for a company.'],
  ['beeld','het beeld','idea or impression','Here it means how we imagine a profession.'],
  ['onderzoeker','de onderzoeker','researcher','Someone who studies a subject.'],
  ['beroepen','het beroep','profession','Beroepen is the plural form.'],
  ['in stand','in stand houden','to keep something going','Houden and in stand go together. The old idea continues.'],
  ['onzin','de onzin','nonsense','Ik vind het onzin means I think it makes no sense.'],
  ['in hokjes duwen','iemand in hokjes duwen','to pigeonhole someone','Literally, to put people into little boxes.'],
  ['ambacht','het ambacht','craft or skilled trade','A skill you learn by working with your hands.'],
  ['bedrijfsjurist','de bedrijfsjurist','company lawyer','A lawyer who works for a business.'],
  ['tegenzin','met tegenzin','reluctantly','Marleen dreads going back to work.'],
  ['houd ik niet vol','volhouden','to keep going','Dit houd ik niet vol means I can’t keep this up.'],
  ['zit tegen een burn-out aan','tegen iets aan zitten','to be on the verge of something','She feels close to burning out.'],
  ['hakte de knoop door','de knoop doorhakken','to make a decision','Hakte is the past tense of hakken. She finally decides.'],
  ['ontslag','ontslag nemen','to resign','She chooses to leave her job.'],
  ['opleiding','de opleiding','training programme','Een opleiding tot yogadocent prepares you to teach yoga.'],
  ['salaris','het salaris','salary','The pay you receive from your employer.'],
  ['leenden','lenen','to lend or borrow','Her parents lend her money. Geld lenen van iemand means to borrow from someone.'],
  ['huur','de huur','rent','The amount paid each month for a home.'],
  ['inmiddels','inmiddels','by now','This signals a change since she left her old job.'],
  ['kosten','de kosten','expenses','The money she needs for everyday life.'],
  ['zit ze goed in haar vel','goed in je vel zitten','to feel good about yourself','With ze, je vel becomes haar vel.'],
  ['zin in','zin hebben in','to feel like doing something','She looks forward to teaching each week.']
].map(([form,...entry])=>[form,entry]));
const storyPattern=new RegExp('\\b('+[...readingWords.keys()].join('|')+')\\b','giu');
function highlightStory(line){
  return line.split(storyPattern).map((part,i)=>i%2?
    `<button data-reader="lookup" class="gloss-word story-term" aria-expanded="false">${escapeText(part)}</button>`:
    escapeText(part)).join('');
}
function lookup(btn){
  const open=btn.getAttribute('aria-expanded')==='true';
  dialog.querySelector('.word-help')?.remove();
  dialog.querySelector('.story-term[aria-expanded=true]')?.setAttribute('aria-expanded','false');
  if(open)return;
  const [term,en,why]=readingWords.get(btn.textContent.toLowerCase());
  const note=document.createElement('div');
  note.className='word-help';
  note.lang='en';
  note.setAttribute('role','status');
  note.innerHTML=`<strong lang="nl">${escapeText(term)}</strong> · ${escapeText(en)}
    <div>${escapeText(why)}</div>${readButton('hearword',ico('sound')+' Listen','link')}`;
  btn.setAttribute('aria-expanded','true');
  btn.closest('.read-line').after(note);
  if(note.getBoundingClientRect().bottom>dialog.querySelector('.read-action').getBoundingClientRect().top)
    note.scrollIntoView({block:'center'});
}
function readingPanel(){
  const {text}=task,writing=task.kind==='write';
  const n=writing?retell[task.n][2]:task.n,ep=episodes[text][n];
  const page=pageByKey.get('5.2-t'+(text+1));
  const lines=storyLines(text,n).map((line,i)=>
    `<div class="read-line"><p>${highlightStory(line)}</p>${readButton('story:'+i,ico('sound')+'<span class="sr">Read aloud</span>','round')}</div>`).join('');
  silence();
  popup(ep[2],`<div class="reader"><article class="reader-page" data-page="${page.key}">
    <div class="eyebrow">${lessons[text+2][0]} · ${n+1} of 3</div>
    <p class="reader-tip">${writing?retell[task.n][0]:storyQuestions[text][n]}</p>
    <small>Tap a highlighted word or phrase for its meaning.</small>
    <div class="reading-text" lang="nl">${lines}</div>
    ${course.adapted?`<details><summary>Original passage</summary><div class="reading-text" lang="nl">${content(page,ep[0],ep[1])}</div></details>`:''}
    </article>${closeReading((writing?'Back to sentence':'Answer')+' '+ico('arrow'))}</div>`);
}
function openLessonNotes(){
  if(['episode','write'].includes(task.kind))return readingPanel();
  const {kind,id}=task;
  function note(title,body){popup(title,'<div class="reader">'+body+closeReading('Back to lesson')+'</div>');}
  if(kind==='build')return note('Word order','<p>'+(id===0?'Hij uses the same form of willen as ik.':buildTips[id-6]||'Put the subject first, then the verb. With ik ben, leave out the article before a job.')+'</p>');
  if(kind==='idiom'||kind==='audio'||(kind==='choice'&&id>=6&&id<14)){
    const q=cardFor(task);
    const hints=['Does the tradition already exist?','Hoe asks about how something works. Wie asks who.','Hij does the action. Haar tells you who receives it.','Niet changes the meaning. Is there a difference between the two days?',
      'Think about what happens after a long period of doubt.','Helemaal strengthens how the speaker feels.','Think of getting close to a limit.','Here vel means skin. The expression describes a feeling.'];
    return note('Listen for the expression','<p class="quote" lang="nl">'+exampleLine(q.line)+'</p><p>'+hints[id-6]+'</p>');
  }
  if(kind==='situation'||kind==='choice')return note('Use the context','<p>'+cardFor(task).scene+'</p><p>Say the whole sentence with each choice. Which one preserves the meaning?</p>');
  if(kind==='connect'||kind==='pairs')return note('Matching','<p>Pick a pair with the same meaning. Start on either side. A wrong pair gives you a clue.</p>');
  if(kind==='speak')return note('Your turn','<p>'+talkEnglish[task.n][0]+'</p><p>Choose your own view. Recordings are for local playback and comparison.</p>');
  if(kind==='stress'||kind==='contrast')return note('Sentence stress',stressTip);
  if(kind==='reply')return note('Respond to a suggestion',toneTip);
  if(kind==='past'||kind==='pastBuild')return note('Past tense',pastTip+'<p lang="nl">Ik ging naar huis. · We gingen naar huis. · Ik ben naar huis gegaan.</p>');
  if(task.kind==='rule')return popup('Grammar',ruleTip(task.id)+dataButton('close','Back to lesson','primary'));
  return materialPanel(lessonMaterial());
}

function dictionary(page){
  const words=new Map();
  function add(nl,en){
    // A phrase like "van … afzien" must never label every instance of "van".
    const base=nl.toLowerCase().replaceAll('*','').replace(/^(de|het|een) /,'').split(/[,(]/)[0].trim();
    if(!/^[\p{L}’'-]{3,}$/u.test(base)||!en)return;
    const entry=words.get(base);
    if(entry?.[0]===nl&&entry[1]!==en)entry[1]+=' / '+en;
    else words.set(base,[nl,en]);
  }
  for(const [nl,en] of chapters[page.chapter].words)add(nl,en);
  for(const [type,rows] of page.blocks){
    if(type==='table')for(const row of rows)if(row.length===2)add(...row);
  }
  return words;
}
function highlight(line,dict){
  return escapeText(line).replace(/[\p{L}]+(?:[-’][\p{L}]+)*/gu,token=>{
    const found=dict.get(token.toLowerCase());
    return found?`<button data-reader="gloss" aria-expanded="false" class="gloss-word">${token}</button><span class="meaning" hidden>${escapeText(found.join(' · '))}</span>`:token;
  });
}
function displayTable(rows){
  const columns=Math.max(...rows.map(row=>row.length));
  return `<div class="scroll-table"><table lang="nl">${rows.map(row=>
    '<tr>'+row.map(cell=>`<td colspan="${row.length===1?columns:1}">${escapeText(cell)}</td>`).join('')+'</tr>').join('')}</table></div>`;
}
function wordList(page){
  const words=chapters[page.chapter].words;
  return `<div class="word-index">
    <div class="row"><h3>${words.length} words & phrases</h3>${readButton('quiz','Practise 5','outline')}</div>
    <input type="search" aria-label="Find a word" placeholder="Find a Dutch or English word…">
    <p class="empty-search" hidden>No matches in this chapter.</p>
    <section>${words.map(([nl,en,example],i)=>
      `<div class="dictionary-entry">${readButton('voice:'+i,ico('sound')+'<span class="sr">Listen</span>','round')}
        <div><b lang="nl">${escapeText(nl)}</b> · ${escapeText(en)}
        ${example?'<p lang="nl">'+escapeText(example)+'</p>':''}</div></div>`).join('')}</section>
    </div>`;
}
function paragraphControl(page,line,i){
  const key=page.key;
  if(key==='5.3'){
    const k=[1,2,3,4,13,14,15,16].indexOf(i);
    const focus=['onderwijs','Alex','folders','vakbeurzen','Utrecht','Werkt','vriend','jouw'][k]||
      ({7:'Zij',8:'vandaag',9:'Ik',10:'fulltime'})[i];
    if(focus){
      const marked=escapeText(line).replace(focus,'<mark>'+focus+'</mark>');
      return `<div class="contrast"><p>${marked}</p>${k>=0?readButton('compare:'+k,'I answered aloud · Compare','link'):''}</div>`;
    }
  }
  if(key==='5.4-o7'&&i>0){
    return `<div class="contrast"><p>${escapeText(cleanLine(line))}</p>
      <select aria-label="Choose a reply" class="response"><option value="">Kies een reactie…</option>${pageByKey.get('5.4').blocks.map(([type,s],k)=>
        type==='p'?`<option value="${k}">${escapeText(s.replace(/^[+–\/ -]+/,""))}</option>`:'').join('')}</select><p class="reaction" role="status"></p></div>`;
  }
  if(key==='5.6-o21'&&i>=3&&line.includes('____')){
    const choices=shuffle([...readerData.verbs[i-3],...verbs[i-3].slice(2,4)]);
    return `<div class="contrast"><p>${escapeText(cleanLine(line))}</p><small>${verbs[i-3].slice(0,2).join(' · ')}</small>
      <select data-verb="${i-3}" aria-label="Choose a verb form"><option value="">Kies een vorm…</option>${choices.map(v=>'<option>'+v+'</option>').join('')}</select>
      <p class="reaction" role="status"></p></div>`;
  }
  return '';
}
function content(page,start=0,end=page.blocks.length-1){
  const story=isStory(page),dict=story?dictionary(page):null;
  let article=story;
  return page.blocks.map(([type,value],i)=>{
    if(i<start||i>end)return '';
    if(type==='table'){article=false;return displayTable(value)}
    if(value==='Vocabulaire'||value==='Struikelwoorden')article=false;
    if(type==='h')return '<h3>'+escapeText(value)+'</h3>';
    const activity=paragraphControl(page,value,i);
    if(activity)return activity;
    if(value.includes(' | ')&&article)return '<div class="word-strip">'+value.split(' | ').map(w=>'<span>'+escapeText(w)+'</span>').join('')+'</div>';
    const line=article?highlight(value,dict):escapeText(value);
    return article?`<div class="read-line"><p>${line}</p>${readButton('line:'+i,ico('sound')+'<span class="sr">Read aloud</span>','round')}</div>`:'<p>'+line+'</p>';
  }).join('');
}
function pageBody(page){
  const key=page.key;
  const refs=page.kind==='Exercise'?pages.filter(p=>isStory(p)&&page.section===p.section&&pages.indexOf(p)<pages.indexOf(page)):[];
  const notice=key==='5.3'?'Zinsaccent geeft contrast aan. Stress the highlighted word to show what changes. These visual cues replace the missing recording for practice.':
    key==='5.4-o7'?'Pick a response to each proposal. See how direct it sounds.':
    key==='5.6-o21'?'Choose a past tense or participle. Check each answer as you go.':
    isStory(page)?'Tap underlined words for the English meaning. Use the speaker to hear a paragraph.':'';
  const external=page.blocks.some(([type,s])=>type==='p'&&/website|beeldfragment|videofragment|luister naar|filmpje/i.test(s));
  return `<article class="reader-page" data-page="${key}">
    <div class="eyebrow">${page.kind} · ${page.section.replace('.v','')}</div>
    <h1 lang="nl">${escapeText(page.title)}</h1>
    ${notice?'<p class="reader-tip">'+notice+'</p>':''}
    ${key==='5.5'?relativeTip():''}
    ${external&&key!=='5.3'?'<p class="resource-note">Publisher media and online extras are separate. All available text is below.</p>':''}
    ${key==='5.1'?'<a class="outline" href="market.html">Open the illustrated market</a>':''}
    ${refs.length?'<div class="reader-jumps">'+refs.map(p=>readButton('ref:'+p.key,ico('book')+shortTitle(p),'link')).join('')+'</div>':''}
    ${page.kind==='Vocabulary'?wordList(page):''}
    <div class="reading-text" lang="nl">${content(page)}</div>
    </article>`;
}

let drill;
function presentWord(root){
  if(drill.at===drill.ids.length){
    root.innerHTML=`<h3>Five words reviewed</h3><p>${drill.score} recalled on the first pass.</p><div class="reader-jumps">${readButton('quiz','Another five','outline')}${readButton('list','Back to words','link')}</div>`;
    return;
  }
  const id=drill.ids[drill.at],[nl,en,example]=chapters[drill.chapter].words[id];
  root.innerHTML=`<div class="row"><small>${drill.at<5?(drill.at+1)+' / 5':'Review · '+(drill.ids.length-drill.at)+' left'}</small>${readButton('list','Back to words','link')}</div>
    <p>Say the meaning aloud, then check.</p>
    <div class="row"><h2 lang="nl">${escapeText(nl)}</h2>${readButton('voice:'+id,ico('sound')+'<span class="sr">Listen</span>','round')}</div>
    ${example?'<p lang="nl" class="quote">'+escapeText(example)+'</p>':''}
    ${readButton('reveal','Show meaning','primary')}
    <div hidden class="quiz-feedback"><p>${escapeText(en)}</p>
      <div class="reader-jumps">${readButton('again','Repeat','outline')}${readButton('known','Got it','primary')}</div></div>`;
}
function pronounceWord([nl,,example,voice]){
  const phrase=nl.replace(/^(.+), (de|het)$/,'$2 $1');
  if(voice==null||(!staticSite&&location.protocol==='file:'))return sound(phrase+'. '+example);
  silence();audio=new Audio('voice/'+voice+'.mp3');
  audio.play().catch(()=>toast('Audio unavailable.'));
}
function readerClick(btn){
  const [cmd,arg]=btn.dataset.reader.split(':');
  const root=btn.closest('.reader-page');
  const page=pageByKey.get(root?.dataset.page);
  const index=root?.querySelector('.word-index');
  switch(cmd){
    case 'material':openLessonNotes();break;
    case 'lookup':lookup(btn);break;
    case 'hearword':sound(btn.parentElement.querySelector('strong').textContent);break;
    case 'notes':materialPanel(state.lastRead||'5.2',true);break;
    case 'page':materialPanel(arg,true);break;
    case 'excerpt':readingPanel();break;
    case 'ref':materialPanel(arg,!!$('#chapter'));break;
    case 'done':{
      const key=$('.reader-page').dataset.page;
      if(state.readPages.includes(key))state.readPages=state.readPages.filter(x=>x!==key);
      else state.readPages.push(key);
      btn.textContent=state.readPages.includes(key)?'Read ✓':'Mark as read';save();break;
    }
    case 'gloss':{
      const note=btn.nextElementSibling;
      note.hidden=!note.hidden;btn.setAttribute('aria-expanded',!note.hidden);break;
    }
    case 'story':sound(storyLines(task.text,task.kind==='write'?retell[task.n][2]:task.n)[Number(arg)]);break;
    case 'line':sound(page.blocks[Number(arg)][1].replaceAll('*',''));break;
    case 'voice':pronounceWord(chapters[page.chapter].words[Number(arg)]);break;
    case 'compare':{
      const reply=document.createElement('p');
      reply.className='reaction';reply.textContent='Mogelijk antwoord · '+contrasts[Number(arg)][1]+' '+contrasts[Number(arg)][2];
      btn.replaceWith(reply);break;
    }
    case 'quiz':
      drill={chapter:page.chapter,at:0,score:0,ids:shuffle(chapters[page.chapter].words.map((_,k)=>k)).slice(0,5)};
      presentWord(index);break;
    case 'reveal':
      btn.hidden=true;index.querySelector('.quiz-feedback').hidden=false;break;
    case 'again':case 'known':
      if(cmd==='again')drill.ids.push(drill.ids[drill.at]);
      else if(drill.at<5)drill.score++;
      drill.at++;presentWord(index);break;
    case 'list':index.outerHTML=wordList(page);break;
  }
}
document.addEventListener('click',event=>{
  const btn=event.target.closest('[data-reader]');
  if(btn&&!btn.disabled)readerClick(btn);
});
document.addEventListener('input',event=>{
  if(!event.target.matches('.word-index input'))return;
  const needle=normal(event.target.value);
  const root=event.target.closest('.word-index');
  let found=0;
  root.querySelectorAll('.dictionary-entry').forEach(el=>{
    el.hidden=!normal(el.lastElementChild.textContent).includes(needle);
    if(!el.hidden)found++;
  });
  root.querySelector('.empty-search').hidden=!!found;
});
document.addEventListener('change',event=>{
  const el=event.target;
  if(!el.matches('.response,[data-verb]'))return;
  const note=el.nextElementSibling;
  note.classList.remove('incorrect');
  if(!el.value){note.textContent='';return;}
  if(el.matches('.response')){
    const i=Number(el.value);
    note.textContent=i<7?'Positief · You welcome the idea.':i<12?'Ontwijkend · You keep your options open.':
      i<15?'Afwijzend · You soften the refusal.':i<18?'Afwijzend · You decline directly.':'Afwijzend · This sounds very blunt.';
  }else{
    const options=readerData.verbs[Number(el.dataset.verb)];
    const ok=options.includes(el.value);
    chime(ok);note.classList.toggle('incorrect',!ok);
    note.textContent=(ok?'Goed zo! · ':'Correctie · ')+options.join(' / ')+' · '+verbs[Number(el.dataset.verb)][4];
  }
});
