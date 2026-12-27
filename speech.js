'use strict';
// Reuse one element and call play directly from the tap, including on iOS.
let audio, speechButton, speechId=0;
function silence(){
  speechId++;
  if(audio){
    audio.onended=audio.onerror=null;
    audio.pause();
  }
  window.speechSynthesis?.cancel();
  speechButton?.classList.remove('playing');
  speechButton=null;
}
function playDutch(text,button,report,url){
  silence();
  const id=speechId;
  speechButton=button;
  button?.classList.add('playing');
  function done(){
    if(id!==speechId)return;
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
    synth.speak(line);
  }
  const file=dutchClips[text];
  if(!url && file)url='assets/'+file;
  if(!url)return localVoice();
  audio ||= new Audio();
  audio.onended=done;
  audio.onerror=localVoice;
  audio.src=url;
  audio.play().catch(localVoice);
}
window.speechSynthesis?.getVoices();
