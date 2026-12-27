'use strict';
// Reuse one element and call play directly from the tap, including on iOS.
let audio, speechButton, speechId=0, usingVoice=false, startTimer;
// Keep speech on the media output even after a microphone or effects session.
function audioMode(type){
  try{
    const session=window.navigator?.audioSession;
    if(session && session.type!==type)session.type=type;
  }catch{} // Older browsers select the route automatically.
}
function silence(){
  speechId++;
  clearTimeout(startTimer);
  if(audio){
    audio.onplaying=audio.onended=audio.onerror=null;
    audio.pause();
  }
  if(usingVoice){
    usingVoice=false;
    window.speechSynthesis?.cancel();
  }
  speechButton?.classList.remove('playing');
  speechButton=null;
}
function playDutch(text,button,report,url){
  silence();
  audioMode('playback');
  const id=speechId;
  speechButton=button;
  button?.classList.add('playing');
  function done(){
    if(id!==speechId)return;
    clearTimeout(startTimer);
    usingVoice=false;
    speechButton?.classList.remove('playing');
    speechButton=null;
  }
  function failed(){
    if(id!==speechId)return;
    done();
    report('Couldn’t play audio. Check your connection and tap again.');
  }
  let attempted=false;
  function localVoice(){
    if(id!==speechId || attempted)return;
    attempted=true;
    clearTimeout(startTimer);
    audio?.pause();
    const synth=window.speechSynthesis;
    const voice=synth?.getVoices().find(v=>/^nl[-_]NL$/i.test(v.lang));
    if(!voice){
      if(url)return failed();
      done();
      return report('Install a Dutch (Netherlands) voice for this passage.');
    }
    const line=new SpeechSynthesisUtterance(text);
    line.voice=voice;
    line.lang='nl-NL';
    line.rate=.88;
    line.onend=done;
    line.onerror=failed;
    usingVoice=true;
    synth.speak(line);
  }
  const file=dutchClips[text];
  if(!url && file)url='assets/'+file;
  if(!url)return localVoice();
  audio ||= new Audio();
  if(!audio.isConnected && document.body)document.body.append(audio);
  audio.muted=false;
  audio.playsInline=true;
  audio.onplaying=()=>clearTimeout(startTimer);
  audio.onended=done;
  audio.onerror=localVoice;
  audio.src=url;
  if(window.setTimeout)startTimer=window.setTimeout(()=>{
    if(id===speechId && !audio.currentTime)localVoice();
  },8000);
  audio.play().catch(localVoice);
}
window.speechSynthesis?.getVoices();
