'use strict';
// Extra practice uses the same scheduler as vocabulary. Keys are stable bank IDs.
const rules = {
  0: ['Willen is onregelmatig. Bij hij gebruik je dezelfde vorm als bij ik.', 'Hij ___ hier werken.', ['wilt','wil','willen'], 'wil'],
  33: ['In een hoofdzin splits je doorhakken.', 'Ik ___ de knoop ___.', ['hak … om','hak … door','hak … af'], 'hak … door'],
  34: ['Bij een de-woord of een naam gebruik je die.', 'Ik ken een vrouw ___ hier werkt.', ['die','dat'], 'die'],
  35: ['Bij het meervoud gebruik je altijd die.', 'Ik zie beelden ___ me raken.', ['dat','die'], 'die'],
  36: ['Bij een het-woord in het enkelvoud gebruik je dat.', 'Ik leer een vak ___ me boeit.', ['die','dat'], 'dat'],
  37: ['Na omdat komen de werkwoorden achteraan.', 'Ik blijf omdat ___.', ['ik leuk werk heb','ik heb leuk werk','heb ik leuk werk'], 'ik leuk werk heb'],
  38: ['De persoonsvorm staat op de tweede plaats.', 'Vroeger ___ veel geld.', ['ik verdiende','verdiende ik'], 'verdiende ik'],
  39: ['Na zou gebruik je een infinitief.', 'Ik zou graag buiten ___.', ['gewerkt','werk','werken'], 'werken'],
  40: ['Door + zelfstandig naamwoord. Doordat + bijzin.', 'Ik stop ___ ik ziek ben.', ['door','doordat'], 'doordat'],
  41: ['In een relatieve bijzin staan de werkwoorden achteraan.', 'Ik zoek werk dat ___.', ['ik leuk vind','ik vind leuk','vind ik leuk'], 'ik leuk vind'],
  42: ['Zouden kan een bewering van anderen weergeven.', 'Ze zouden te weinig ___.', ['verdienen','verdiend','verdienden'], 'verdienen'],
  43: ['Niet staat voor de voorzetselgroep.', 'Ik werk vandaag ___ op kantoor, maar thuis.', ['geen','niet'], 'niet'],
  44: ['Het passief bestaat uit worden en een voltooid deelwoord.', 'Ik wil serieus worden ___.', ['nemen','genomen','nam'], 'genomen'],
  45: ['Na dat staan de werkwoorden achteraan.', 'Ik denk dat ___.', ['zij heeft gelijk','heeft zij gelijk','zij gelijk heeft'], 'zij gelijk heeft']
};
const pathRules=[0,33,34,35,36,37,38,39,40,41];
const ruleGoals=[
  'He wants to work here.',
  'I’m making a decision.',
  'I know a woman who works here.',
  'I see images that move me.',
  'I’m learning a trade that interests me.',
  'I’m staying because I like my work.',
  'I used to earn a lot of money.',
  'I’d like to work outdoors.',
  'I’m stopping because I’m ill.',
  'I’m looking for work I enjoy.',
  'They’re said to earn too little.',
  'Today I’m working at home instead of at the office.',
  'I want to be taken seriously.',
  'I think she’s right.'
];
const grammarLessons=[
  ['Find the link','Vraag 1–3 · What do die and dat refer to?',5],
  ['Spot the verbs','Is alles duidelijk? · Match the clauses in Opdracht 9',5],
  ['Die or dat?','Opdracht 10 · Choose the pronoun',4],
  ['Join two sentences','Opdracht 11 · Build clauses 1–6',6],
  ['Put it all together','Opdracht 11 · Build clauses 7–12',6]
];
const grammarKey=key=>/^g[0-4]$/.test(key);
const g=course.grammar;
const foundations=course.foundations||g;
const support=(body,label='English help')=>`<details class="support"><summary>${label}</summary><div>${body}</div></details>`;
const storyQuestions=[
  ['Why did Jacinta turn down the job?','Who does Jacinta support through her company?','What does she advise women to do?'],
  ['Why doesn’t Vincent get a leaflet?','Where do our ideas about jobs come from?','What matters to Vincent when choosing a job?'],
  ['Why did Marleen leave her legal job?','How did Marleen cover her expenses at first?','How does she feel about teaching on Sundays now?']
];
const talkEnglish=[
  ['What do you look for in a manager?','leidinggevende · manager &nbsp; / &nbsp; vertrouwt · trusts'],
  ['Can you start in IT without experience?','al doende · by doing &nbsp; / &nbsp; begeleiding · guidance'],
  ['How do you help a new colleague?','rondleiding · tour &nbsp; / &nbsp; voorstellen · introduce'],
  ['What matters most in a job?','werksfeer · atmosphere at work &nbsp; / &nbsp; werktijden · working hours'],
  ['What did you want to be when you were younger?','vroeger · back then &nbsp; / &nbsp; worden · become'],
  ['Which profession interests you?','lijkt me interessant · sounds interesting to me'],
  ['Would you change jobs?','van baan veranderen · change jobs &nbsp; / &nbsp; past bij mij · suits me'],
  ['Which job would you try for a day?','ik zou graag … zijn · I would like to be …']
];
const stressTip='<div class="rule-tip"><b lang="nl">Leg de nadruk op het verschil.</b><p>Stress the word you want to check. If you heard Tuesday, say “Kom je <strong>maandag</strong>?” to check whether it’s Monday.</p></div>';
const toneTip='<div class="rule-tip"><b lang="nl">Enthousiast, voorzichtig of duidelijk?</b><p>Graag shows enthusiasm. Misschien leaves the decision open. Liever niet is a polite way to decline.</p></div>';
const pastTip='<div class="rule-tip"><b lang="nl">Ik werkte gisteren. Ik heb gisteren gewerkt.</b><p>In the simple past, the verb stands on its own. In the perfect tense, use hebben or zijn with a past participle.</p></div>';
function ruleTip(id){
  const en=id===0?'Willen is irregular. Hij takes the same form as ik.':bank[id][1];
  return `<div class="rule-tip"><b lang="nl">${rules[id][0]}</b><p>${en}</p></div>`;
}
function teachingTip(id){
  if([34,35,36].includes(id)){
    return '<div class="rule-tip"><b lang="nl">De of meervoud → die · Het in het enkelvoud → dat</b>'+
      '<p>Think of the noun with its usual article. Use <i>die</i> for de-words and plurals, <i>dat</i> for singular het-words.</p></div>';
  }
  return ruleTip(id);
}
const relativeTip=()=>`<div class="rule-tip"><b>De → die &nbsp; · &nbsp; Het → dat &nbsp; · &nbsp; Plural → die</b>
  <p>Use the noun’s usual article even after <i>een</i>. Names take <i>die</i>. A person can still be a het-word, as in <i>het meisje dat…</i></p>
  <p lang="nl">Ik zie de man <strong>die</strong> daar <u>werkt</u>.</p>I see the man who works there. The verb moves to the end of the relative clause.</div>`;
const ruleTask=id=>({kind:'rule',id,options:shuffle(rules[id][2])});
function grammarRun(key){
  const refer=n=>({kind:'refer',n,id:[34,36,35,36,34][n],short:true});
  const discover=n=>({kind:'discover',n,id:[34,36,35,41][n]});
  const spot=n=>({kind:'spot',n,id:41,short:true});
  switch(key){
    case 'g0':return [refer(0),discover(0),refer(1),discover(1),refer(2),discover(2),refer(3),refer(4),discover(3)];
    case 'g1':return [spot(0),spot(1),{kind:'join',n:0},spot(2),{kind:'join',n:1}];
    case 'g2':{
      const tasks=sequence(6,n=>({kind:'blank',n,id:[36,34,36,36,34,34][n]}));
      tasks.splice(3,0,{kind:'spot',n:0,id:41,short:true});
      tasks.splice(5,0,ruleTask(35));
      return tasks;
    }
    default:return sequence(6,i=>{
      const n=i+(key==='g3'?0:6);
      const chunks=n<6?g.combine[n].split('die / dat | ')[1].replace(/[.?]$/,'').split(' | '):[
        ['heel irritant','is'],['met mijn broer','getrouwd','is'],['niet correct','is'],
        ['elk jaar','in Edinburgh','wordt','georganiseerd'],['aan de andere kant','van het gebouw','is'],
        ['bij de faculteit','Bedrijfskunde','werkt']
      ][n-6];
      const order=shuffle(chunks);
      // Keep even the accepted alternative word orders out of the initial tray.
      for(let i=1;i<order.length && validClause(n,order.join(' '));i++){
        [order[0],order[i]]=[order[i],order[0]];
      }
      return {kind:'combine',n,id:41,order};
    });
  }
}
function recallTask(id){
  if(rules[id])return ruleTask(id);
  return contextualTask('choice',id);
}

// Each sentence has one clear task. Index 2 points to the relevant reading panel.
const retell=[
  ['Why did Jacinta turn down the job?', 'Jacinta weigerde de baan omdat',0,['een collega','daar moeite mee','had'],37,'Omdat introduces a reason. Put had at the end.'],
  ['What did people claim about women in IT?', 'Volgens het vooroordeel zouden vrouwen',1,['geen technisch inzicht','hebben'],42,'Zouden reports someone else’s claim. The infinitive hebben comes last.'],
  ['What else did the stereotype suggest?', 'Volgens dat beeld passen vrouwen',1,['niet','tussen de andere collega’s'],43,'Niet goes before the phrase it negates here, tussen de andere collega’s.'],
  ['How do the women want to be treated?', 'De vrouwen willen',1,['serieus','worden','genomen'],44,'Serieus nemen means to take seriously. In the passive, both worden genomen and genomen worden work here.'],
  ['Why does Jacinta want more women in IT?', 'Jacinta wil meer vrouwen in de IT omdat',2,['vrouwen','anders','kijken'],37,'In a reason with omdat, kijken follows the subject and anders.'],
  ['How do stereotypes form?', 'Die beelden ontstaan doordat',1,['we zelf','labels op beroepen','plakken'],40,'Doordat introduces a cause with its own subject and verb. Plakken goes last.'],
  ['What does Vincent disagree with?', 'Vincent vindt het onzin dat',2,['mannen','zijn beroep','niet kunnen uitoefenen'],45,'After dat, keep the verb group kunnen uitoefenen together at the end.'],
  ['Why should you choose a job?', 'Kies een beroep omdat',2,['je','het leuk','vindt'],37,'The verb comes last after omdat. The subject je comes before vindt, so the verb keeps its t.'],
  ['What if you dislike your job?', 'Als je je werk niet leuk vindt, dan',0,['houd','je','het niet vol'],38,'Dan takes first position. In houd je, the verb comes before je and loses its t. Volhouden means to keep going.'],
  ['How has Marleen’s income changed?', 'Nu',1,['verdient','ze','veel minder geld'],38,'Nu comes first, so the verb verdient goes before ze.'],
  ['What matters most to Marleen?', 'Het belangrijkste is dat',1,['je','goed in je vel','zit'],45,'Goed in je vel zitten means to feel good about yourself. Dat sends zit to the end.']
];
const talk=[
  [['Ik vind het belangrijk dat mijn leidinggevende','goed luistert.','duidelijk is.','mij vertrouwt.']],
  [['Volgens mij','kun je het al doende leren.','heb je eerst begeleiding nodig.','is dat best moeilijk.']],
  [['Ik','geef een rondleiding.','neem de tijd voor vragen.','stel iedereen voor.']],
  [['Ik vind','een fijne werksfeer het belangrijkst.','een goed salaris het belangrijkst.','flexibele werktijden het belangrijkst.']],
  [['Vroeger wilde ik','piloot worden.','arts worden.','leraar worden.']],
  [['Het werk van','een kok lijkt me interessant.','een architect lijkt me interessant.','een fotograaf lijkt me interessant.']],
  [['','Ja, ik wil iets anders proberen.','Misschien, als ik een opleiding kan volgen.','Nee, mijn werk past bij mij.']],
  [['Ik zou graag een dag','bakker zijn.','fotograaf zijn.','tuinman zijn.']]
];
const predictions=[
  ['Zij hebben een mannenbaan','monteur','piloot','directeur','programmeur'],
  ['Deze mannen hebben een vrouwenberoep','verpleegkundige','leerkracht','kapper','verzorger'],
  ['Van hoofd naar handen','kok','timmerman','bakker','tuinman'],
  ['Welke informatie?','salaris','opleiding','vooroordelen','werkplezier']
];
const reflections=[['Kwamen je verwachtingen uit?','Ja, helemaal.','Voor een deel.','Nee, dat had ik niet verwacht.','Ik had geen voorspelling.']];
function groups(){
  return task.kind==='predict'?predictions:task.kind==='reflect'?reflections:talk[task.n];
}
function phraseView(){
  return `<div class="phrases" lang="nl">${groups().map(([start,...choices],i)=>
    `<div><b>${start}</b>${choices.map((w,k)=>dataButton('phrase-'+i+'-'+k,w,'tile')).join('')}</div>`).join('')}</div>
    <p class="reply" lang="nl" aria-live="polite"></p>`;
}
function drawPhrase(){
  document.querySelectorAll('.phrases button').forEach(el=>{
    const [,i,k]=el.dataset.action.split('-').map(Number);
    el.setAttribute('aria-pressed',run.selected[i]===k);
  });
  const reply=groups().map(([prefix,...options],i)=>{
    const choice=options[run.selected[i]]||'…';
    return task.kind==='speak'?(prefix+' '+choice).trim():choice;
  }).join(task.kind==='speak'?' ':' · ');
  $('.reply').textContent=reply;
}
function prepareInteraction(){
  // Resume older saved lessons at their original activity, including any feedback.
  if(task.kind==='type')Object.assign(task,recallTask(task.id));
  if(task.kind==='write'&&!task.order){
    task.order=mixedOrder(retell[task.n][3]);
    if(task.n===3 && task.order.join(' ')==='serieus genomen worden')task.order.reverse();
  }
}
function fillSummary(tile){
  const [,stem,,chunks]=retell[task.n];
  return stem+' '+chunks.map((_,i)=>run.selected[i]==null?'<span class="slot">…</span>':tile(run.selected[i])).join(' ')+'.';
}
function combineStem(n){
  return g.solutions[n][0].split(/ (?:die|dat) /)[0];
}
function pickedWords(){
  return run.selected.map(k=>task.order[k]).join(' ');
}
function checkSummary(){
  const n=task.n,reply=pickedWords();
  const [,stem,,chunks,id,why]=retell[n];
  const ok=reply===chunks.join(' ') || (n===3 && reply==='serieus genomen worden');
  if(!ok)miss(id);
  state.notes['write'+n]=reply;
  feedback(ok,'<b lang="nl">'+stem+' '+(ok?reply:chunks.join(' '))+'.</b><p>'+why+'</p>');
}

// Each set has one unambiguous ending per subject.
const joins=[
  [['Lissy zoekt een baan','Ik ken een bedrijf','We spreken met Marissa,'],
   ['dat computers verkoopt.','die in Eindhoven woont.','die goed betaalt.'],[2,0,1],
   ['A job and its pay','A company and its products','Where Marissa lives']],
  [['Ik wil de opleiding volgen','Dit is het bericht','Dit zijn de collega’s'],
   ['die samen een team vormen.','die twee jaar duurt.','dat je me stuurde.'],[1,2,0],
   ['The length of the course','Something you sent me','The people on a team']]
];
const joinColumns=t=>joins[t.n||0].slice(0,2);
const joinKey=(t,i)=>joins[t.n||0][2][i];
const joinHint=(t,i)=>joins[t.n||0][3][i];
function validClause(n,words){
  const [main,...alternates]=g.solutions[n];
  const variants=[main.slice(combineStem(n).length+1),...alternates];
  return variants.some(s=>normal(s.replace(/^(die|dat) /,''))===normal(words));
}
const nounNotes=['de vrouw','het bedrijf','het beeld → de beelden','het geld','Vincent van Schijndel · name'];
const blankNotes=['het vakantiegeld','de bewegingsapp','het gesprek','het gevoel','de droom','Fabio · name'];
const nounGlosses=['holiday pay','activity tracker app','conversation','feeling','dream','a person’s name'];
const joinGlosses=['café','profession','training programme','colleague','role','message','sound','a person’s name','image or idea','trade fair','room','a person’s name'];
const combineNotes=['het café','het beroep','de opleiding','de collega','de functie','het bericht','het geluid','Annetta · name','het beeld','de vakbeurs','de ruimte','April · name'];
const discoverPrompts=['Ik zoek de collega ___ me hielp.','Dit is het team ___ ik leid.','Dit zijn de teams ___ ik leid.','Ik ken de vrouw die hier ___.'];
const cleanLine=line=>line.replace(/^\d+ /,'');
const discoverKeys=[0,1,0,1];
const pronouns=['die','dat'];
function markSentence(line,bold=false){
  return '<p class="interactive-line" lang="nl">'+line.split(' ').map((word,i)=>{
    if(!i)return '';
    if(bold && word==='Vincent')return dataButton('mark-'+(i+2),'Vincent van Schijndel,','mark');
    if(bold && line.includes('Vincent van Schijndel')&&['van','Schijndel,'].includes(word))return '';
    if(bold && pronouns.includes(word))return '<strong>'+word+'</strong>';
    return dataButton('mark-'+i,word,'mark');
  }).join(' ')+'</p>';
}
function grammarChallenge(){
  const {kind,n,id}=task;
  const source=task.short?foundations:g;
  const tip=`<details><summary>Grammar guide</summary>${relativeTip()}<p lang="nl">${g.recap}</p></details>`;
  const label=task.retry?'Review · ':'Grammar · ';
  switch(kind){
    case 'rule':return heading((task.retry?'Review · ':task.warmup?'Warm-up · ':'')+'Grammar','Fill the gap',ruleGoals[id===0?0:id-32])+
      (task.retry||active==='review'||state.words[id]?.last?'<details><summary>Hint</summary>'+teachingTip(id)+'</details>':teachingTip(id))+
      '<p class="quote" lang="nl">'+rules[id][1]+'</p>'+task.options.map(option).join('');
    case 'refer':return heading(label+'Die or dat?','What does the highlighted word refer to?','Tap the noun or name in the sentence.')+
      (n===0&&!task.retry?relativeTip():'')+markSentence(source.examples[n],true)+
      '<p class="quote" lang="nl">'+cleanLine(g.gaps[n]).replace('____','<span class="referent">____</span>')+'</p>'+(n===0?'':tip);
    case 'discover':return heading(label+'Relative clauses',n===3?'Which ending fits?':'Which word links the two parts?')+
      '<p class="quote" lang="nl">'+discoverPrompts[n]+'</p>'+(n===3?['werken','werkt','werk']:pronouns).map(option).join('')+tip;
    case 'spot':return heading(label+'Word order','Find the link and its verb','Tap die or dat, then the verb in the part it introduces.')+
      (n===0&&!task.retry?relativeTip():'')+markSentence(source.sentences[n])+(n===0?'':tip);
    case 'join':return heading(label+'Matching','Join the sentence halves')+tip+pairView();
    case 'blank':return heading(label+'Choose the link','Die or dat?')+
      '<p class="quote" lang="nl">'+cleanLine(g.blanks[n])+'</p>'+pronouns.map(option).join('')+
      support(blankNotes[n]+' · '+nounGlosses[n]+relativeTip(),'Noun and grammar hint');
    case 'combine':return heading(label+'Sentence builder','Make one sentence','Choose die or dat. Then put the rest in order.')+
      '<p class="quote" lang="nl">'+g.combine[n].split(/(?<=[.?]) /).slice(0,2).join(' ').replace(/^\d+ /,'')+'</p><div class="clause" lang="nl">'+combineStem(n)+
      '<div class="links">'+pronouns.map(option).join('')+'</div><div class="tiles selected"></div></div><div class="tiles pool"></div>'+
      support(combineNotes[n]+' · '+joinGlosses[n]+relativeTip(),'Noun and grammar hint');
  }
}
function checkGrammar(){
  const {kind,id,n}=task, pick=run.selected[0];
  switch(kind){
    case 'rule':{
      const [,cue,,answer]=rules[id];
      let line=cue;
      for(const token of answer.split(' … '))line=line.replace('___',token);
      feedback(task.options[pick]===answer,'<b lang="nl">'+line+'</b>'+ruleTip(id));break;
    }
    case 'refer':{
      const source=task.short?foundations:g;
      const parts=source.examples[n].split(' ');
      const head=source.nouns[n].split(' ').at(-1);
      const word=parts[pick]?.replace(',','');
      const ok=word===head || (n===4 && word==='Vincent');
      feedback(ok,`<b>${cleanLine(g.gaps[n]).replace('____',source.nouns[n])}</b><p>${nounNotes[n]} · ${bank[id][1]}</p>`);break;
    }
    case 'discover':{
      const answer=n===3?'werkt':pronouns[discoverKeys[n]];
      feedback(pick===discoverKeys[n],'<b>'+discoverPrompts[n].replace('___',answer)+'</b>'+
        (n===3?'<p>Die refers to de vrouw, one person. Use werkt at the end of the clause.</p>':ruleTip(id)));break;
    }
    case 'spot':{
      const words=(task.short?foundations:g).sentences[n].split(' ');
      const link=words.findIndex(w=>pronouns.includes(w));
      const ok=run.selected.includes(link)&&run.selected.includes(words.length-1);
      feedback(ok,`<b>${words[link]} … ${words.at(-1)}</b><p>${['de kansen · plural','het beroep','Jacinta · name'][n]} · ${bank[41][1]}</p>`);break;
    }
    case 'blank':{
      const key=g.pronouns[n];
      feedback(pronouns[pick]===key,`<b>${cleanLine(g.blanks[n]).replace('____',key)}</b><p>${blankNotes[n]} · ${bank[id][1]}</p>`);break;
    }
    case 'combine':{
      const [full]=g.solutions[n];
      const link=pronouns[run.link],stem=combineStem(n);
      const want=full.slice(stem.length+1);
      const correctOrder=validClause(n,pickedWords());
      const wrongLink=!want.startsWith(link+' ');
      task.id=wrongLink?(want.startsWith('dat ')?36:34):41;
      const ok=!wrongLink&&correctOrder;
      const solution=ok?stem+' '+link+' '+pickedWords()+full.at(-1):full;
      const linkTip=wrongLink?combineNotes[n]+' takes '+want.split(' ')[0]+'. ':'';
      const orderTip=correctOrder?'':bank[41][1];
      feedback(ok,`<b lang="nl">${solution}</b><p>${ok?combineNotes[n]+' · '+bank[41][1]:linkTip+orderTip}</p>`);break;
    }
  }
}

// A reading is broken at a change of topic. Block offsets point to the same
// paragraphs as the full article, so lookups and read-aloud stay in sync.
const episodes=[
  [
    [2,3,'A promotion','Waarom nam Jacinta de baan niet?', 'Ze wilde geen gedoe met haar collega.', 'Ze wilde de IT verlaten.', 'Ze moest eerst een opleiding volgen.', 'Geen gedoe means no hassle. She wanted to avoid a conflict.'],
    [4,4,'A new company','Welke groep krijgt begeleiding van Jacinta?', 'Vrouwen die in de IT werken.', 'Alleen nieuwe managers.', 'Mensen die een IT-bedrijf willen starten.', 'Begeleiden means to guide or coach someone.'],
    [5,5,'Her advice','Wat raadt Jacinta aan?', 'Wees trots op jezelf.', 'Pas je aan de mannen aan.', 'Zoek een andere sector.', 'Wees is the imperative of zijn. Wees trots means be proud.']
  ],[
    [2,5,'At the trade fair','Waarom krijgt Vincent geen folder?', 'Mensen denken dat hij producten verkoopt.', 'Hij werkt niet in de verzorging.', 'Hij organiseert de beurs.', 'They mistake Vincent for a sales representative, a vertegenwoordiger.'],
    [6,9,'Labels','Hoe ontstaan die beelden volgens Benschop?', 'We plakken zelf labels op beroepen.', 'Mannen beslissen van nature sneller.', 'Werkgevers kiezen bewust zulke labels.', 'Een beeld is an image or an idea you have about something.'],
    [10,12,'Choosing a career','Wat vindt Vincent belangrijk?', 'Dat je het werk leuk vindt.', 'Dat je veel verdient.', 'Dat je hetzelfde doet als je vrienden.', 'In hokjes duwen means to pigeonhole people. Vincent wants people to choose freely.']
  ],[
    [2,6,'A dream job?','Waarom stopte Marleen als bedrijfsjurist?', 'Ze hield het werk niet vol.', 'Ze kreeg te weinig betaald.', 'Ze wilde voor haar ouders zorgen.', 'Volhouden means to keep going. The work was wearing her down.'],
    [7,7,'Starting again','Hoe kon Marleen in het begin rondkomen?', 'Ze leende geld van haar ouders.', 'Ze hield haar oude salaris.', 'Ze verkocht haar appartement.', 'Geld lenen van iemand means to borrow money from someone.'],
    [8,8,'Sunday morning','Hoe voelt Marleen zich nu op zondag?', 'Ze geeft met plezier les.', 'Ze ziet tegen maandag op.', 'Ze wil nooit meer werken in het weekend.', 'Ergens tegenop zien means to dread something. She no longer dreads Monday.']
  ]
];
const episodeTask=(text,n)=>({kind:'episode',text,n,options:shuffle([0,1,2])});
const focusWords=['onderwijs','Alex','folders','vakbeurzen','Utrecht','Werkt','vriend','jouw'];
const contrasts=[
  ['You heard Alex works in a hospital. Check if he works in education instead.', 'Nee, Alex werkt in het ziekenhuis.', 'Contrast education with the hospital.'],
  ['You thought it was Bas who worked in education. Check if it’s Alex.', 'Nee, Bas werkt in het onderwijs.', 'The person changes from Bas to Alex.'],
  ['You thought the company made posters. Ask if it makes leaflets.', 'Nee, ze maken posters.', 'The product changes from posters to leaflets.'],
  ['You thought the leaflets were for holiday parks. Ask if they’re for trade fairs.', 'Nee, ze maken folders voor vakantieparken.', 'The destination changes from holiday parks to trade fairs.'],
  ['You thought your friend’s partner worked in Zwolle. Check if it’s Utrecht.', 'Nee, mijn vriend werkt in Zwolle.', 'The place changes from Zwolle to Utrecht.'],
  ['You know he lives in Utrecht. Ask whether he works there.', 'Nee, hij woont in Utrecht.', 'Contrast working with living.'],
  ['You thought her brother worked in Utrecht. Ask if it’s her boyfriend.', 'Nee, mijn broer werkt in Utrecht.', 'The relationship changes from brother to boyfriend.'],
  ['You thought it was Anna’s boyfriend. Ask if it’s the other person’s boyfriend.', 'Nee, haar vriend werkt in Utrecht.', 'Emphasize jouw to contrast yours with hers.']
];
// Alternate producing the emphasis with interpreting it in a reply.
const stressAnswers={
  1:['Nee, Bas werkt in het onderwijs.','Nee, Alex werkt in de zorg.','Nee, Alex studeert nog.'],
  3:['Nee, de folders zijn voor vakantieparken.','Nee, ze maken posters voor vakbeurzen.','Nee, ze kopen de folders.'],
  5:['Nee, hij woont in Utrecht.','Nee, hij werkt in Zwolle.','Nee, mijn broer werkt in Utrecht.'],
  7:['Nee, haar vriend werkt in Utrecht.','Nee, mijn vriend werkt in Zwolle.','Nee, mijn vriend studeert in Utrecht.']
};
const replyMeanings={
  6:'How about doing yoga at work every day?',
  7:'We can now work from home one day a week.',
  3:'Everyone would wear the same clothes at work.',
  8:'Work will provide a free, healthy lunch.',
  1:'What if older colleagues coached younger colleagues?',
  10:'We’d share rooms as a team instead of having private offices.'
};
const shortReplyMeanings={
  6:'How about yoga during the break?',7:'Can we work from home on Fridays?',
  3:'Shall we all wear the same shirt?',8:'Shall we have lunch together every day?',
  1:'Shall we give new colleagues a mentor?',10:'Shall we share one large room?'
};
// Each contrast uses forms of the same verb. The answer key supplies accepted variants.
const verbs=[
  ['waaien','to blow','waaien','gewaaid','Het takes the singular past. Both waaide and woei are common.'],
  ['druipen','to drip','droop','gedropen','Kleren is plural, so use dropen. Droop is singular.'],
  ['schuilen','to take shelter','schuilde','schuilden','Hebben jullie needs a past participle. Geschuild and gescholen are both possible.'],
  ['kruipen','to crawl','kropen','gekropen','Hij is singular. The vowel changes in the past form kroop.'],
  ['zwerven','to wander','zwierf','zwierven','Heeft needs the participle gezworven. Zwierf is the simple past.'],
  ['trekken','to travel','trok','trokken','Zijn goes with getrokken here because the journey has a direction.'],
  ['ruiken','to smell','rook','roken',readerData.past?'Heb goes with the participle geroken. Aan de koffie ruiken means to smell the coffee.':'Hebt requires geroken. Aan iets ruiken here means to get a taste of something.'],
  ['gelden','to apply','Gold','Gegolden','Eisen is plural. Use golden even though the subject follows the verb.'],
  ['ervaren','to experience','ervoer','ervoeren','Heb needs a past participle. Ervaren looks the same as the infinitive.'],
  ['ontbreken','to be missing','ontbraken','ontbroken','Een coördinator is singular. Use ontbrak, even after the opening phrase.'],
  ['ontstaan','to arise','ontstond','ontstonden','Is requires a participle. Ontstaan keeps its prefix without adding ge-.'],
  ['ondernemen','to undertake','ondernam','ondernamen','Heeft requires ondernomen. Compare nemen and genomen.'],
  ['genieten','to enjoy','genoot','genieten','Heb needs the participle genoten. Genieten van means to enjoy something.'],
  ['varen','to travel by boat','voer','voeren','Hebben requires gevaren. Varen means travelling by boat here.']
];
function verbOptions(n){
  return [readerData.verbs[n].join(' / '),...verbs[n].slice(2,4)];
}
// Move from recognizing a form to putting the auxiliary and participle in place.
const pastBuilds={
  3:['He crawled under the table.', ['Hij','kroop','onder de tafel'], 'Kroop is the singular past of kruipen. It takes second position after hij.'],
  5:['We travelled through Europe.', ['We','zijn','door Europa','getrokken'], 'With a journey through a region, use zijn. Getrokken finishes the sentence.'],
  8:['How did you experience your first job?', ['Hoe','heb je','je eerste baan','ervaren'], 'Heb comes before je in the question. The participle ervaren comes last.'],
  12:['I enjoyed the course.', ['Ik','heb','van de opleiding','genoten'], 'Genieten takes van. The participle genoten comes at the end.']
};
const pastAlternatives={
  3:['onder de tafel kroop Hij'],
  5:['door Europa zijn We getrokken','We zijn getrokken door Europa'],
  12:['van de opleiding heb Ik genoten','Ik heb genoten van de opleiding']
};
function pastBuild(n){
  const order=mixedOrder(pastBuilds[n][1]);
  if(pastAlternatives[n]?.includes(order.join(' ')))order.reverse();
  return {kind:'pastBuild',n,order};
}
const pastTask=n=>({kind:'past',n,options:shuffle([0,1,2])});
const pastWords=[
  'windkracht · wind force', 'kleren · clothes', 'een droge plek · a dry place', 'van de pijn · in pain',
  'opleiding · training', 'van het oosten naar het westen · from east to west',
  'de vrijheid van ondernemen · the freedom to run a business', 'eisen · requirements',
  'eerste baan · first job', 'daardoor · as a result', 'maatschappij · society',
  'eigenaar · owner', 'paste bij mij · suited me', 'het weer viel tegen · the weather was disappointing'
];
const tones=['Welcome the idea','Keep your options open','Say no clearly'];
const replies=[
  [['Ja, dat lijkt me leuk!','Yes, that sounds fun!'],['We zouden het kunnen bekijken.','We could look into it.'],['Dat zie ik niet zitten.','I don’t like the idea.']],
  [['Wat een goed idee!','What a good idea!'],['Daar kunnen we nog over nadenken.','We could give that some more thought.'],['Dat vind ik geen goed idee.','I don’t think that’s a good idea.']],
  [['Daar word ik helemaal enthousiast van.','That really excites me.'],['Zou kunnen.','Maybe.'],['Nee, dat lijkt me niks.','No, that doesn’t appeal to me.']]
];
function extraRun(key){
  if(key==='stress')return sequence(8,n=>stressAnswers[n]?{kind:'contrast',n,options:shuffle([0,1,2])}:{kind:'stress',n});
  if(key==='reply'){
    const items=[6,7,3,8,1,10].map((n,i)=>({kind:'reply',n,variant:i%3,tone:[0,1,2,1,2,0][i],options:shuffle([0,1,2])}));
    items.splice(3,0,build(11));
    return items;
  }
  return [0,1,2,3,4,5,7,9,10,8,6,11,12,13].map(n=>pastBuilds[n]?pastBuild(n):pastTask(n));
}
function stressLine(n){
  return pageByKey.get('5.3').blocks[[1,2,3,4,13,14,15,16][n]][1];
}
function pastLine(n){
  return readerData.past?.[n] ?? pageByKey.get('5.6-o21').blocks[n+3][1].replace(/^\d+ /,'');
}
function guidedChallenge(){
  const {kind,text,n,options}=task;
  switch(kind){
    case 'episode':{
      const ep=episodes[text][n];
      return heading('Story · '+(n+1)+' of 3',ep[3])+
        readButton('excerpt',ico('book')+' Read again','material-open')+
        support(storyQuestions[text][n])+
        options.map((k,i)=>option(ep[4+k],i)).join('');
    }
    case 'contrast':return heading('Sentence stress','Which reply fits the emphasis?','Stress the highlighted word. Choose the reply that corrects that detail.')+
      '<div class="example" lang="nl"><div>'+stressLine(n).replace(focusWords[n],'<mark>'+focusWords[n]+'</mark>')+'</div></div>'+
      options.map((k,i)=>option(stressAnswers[n][k],i)).join('');
    case 'stress':return heading('Say it aloud','Which word would you stress?','Say the question aloud. Tap the word you would emphasize.')+
      (n===0&&!task.retry?stressTip:'')+
      '<div class="rule-tip">'+contrasts[n][0]+'</div>'+
      '<div class="tiles">'+stressLine(n).split(' ').map((word,i)=>dataButton('mark-'+i,word,'tile')).join('')+'</div>';
    case 'reply':return heading('At work',tones[task.tone],'Your colleague has a suggestion. Pick a reply that matches the tone.')+
      (n===6&&!task.retry?toneTip:'')+
      '<div class="speech">'+fox+'<b lang="nl">'+(readerData.plans?.[n] ?? pageByKey.get('5.4-o7').blocks[n][1]).replace(/^\d+ /,'')+'</b></div>'+
      support((readerData.plans?shortReplyMeanings:replyMeanings)[n])+
      options.map((k,i)=>option(replies[task.variant||0][k][0],i)).join('');
    case 'pastBuild':return heading('Looking back · '+verbs[n][0],'Tell it in Dutch')+
      '<div class="speech">'+fox+'<b>'+pastBuilds[n][0]+'</b></div><div class="tiles selected"></div><div class="tiles pool"></div>';
    case 'past':return heading('Looking back','Which past form fits?',verbs[n][0]+' · '+verbs[n][1])+
      (n===0&&!task.retry?pastTip:'')+
      '<div class="quote" lang="nl">'+pastLine(n)+'</div>'+
      (readerData.past?'':support(pastWords[n],'Word help'))+
      options.map((k,i)=>option(verbOptions(n)[k],i)).join('');
  }
}
function checkGuided(){
  const {kind,text,n,options}=task,choice=run.selected[0];
  switch(kind){
    case 'episode':{
      const ep=episodes[text][n];
      feedback(options[choice]===0,'<b>'+ep[4]+'</b><p>'+ep[7]+'</p>');break;
    }
    case 'contrast':feedback(options[choice]===0,'<b lang="nl">'+stressAnswers[n][0]+'</b><p>'+contrasts[n][2]+'</p>');break;
    case 'stress':{
      const word=focusWords[n];
      feedback(normal(stressLine(n).split(' ')[choice])===normal(word),
        '<b>'+stressLine(n).replace(word,'<u>'+word+'</u>')+'</b><p>'+contrasts[n][1]+'</p><p>'+contrasts[n][2]+'</p>');break;
    }
    case 'reply':{
      const choices=replies[task.variant||0],picked=options[choice],goal=choices[task.tone];
      feedback(picked===task.tone,'<b>'+goal[0]+'</b> '+goal[1]+'<p>'+['This shows enthusiasm for the proposal.','This leaves room for discussion without committing.','This clearly declines the proposal.'][task.tone]+'</p>'+(picked===task.tone?'':'<p>Your reply means “'+choices[picked][1]+'”</p>'));break;
    }
    case 'pastBuild':{
      const [,chunks,why]=pastBuilds[n],answer=chunks.join(' ');
      const alternate=pastAlternatives[n]?.includes(pickedWords());
      const line=alternate?pickedWords().replace(/ (Hij|We|Ik)\b/,s=>s.toLowerCase()).replace(/^./,s=>s.toUpperCase()):answer;
      feedback(alternate||pickedWords()===answer,'<b lang="nl">'+line+pastBuilds[n][0].at(-1)+'</b><p>'+
        (alternate?'That order also works. Another way to say it is “'+answer+'.”':why)+'</p>');break;
    }
    case 'past':{
      const verb=readerData.verbs[n].join(' / ');
      feedback(options[choice]===0,'<b>'+pastLine(n).replace('____',verb)+'</b><p>'+verbs[n][4]+'</p>');break;
    }
  }
}
