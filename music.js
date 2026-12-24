'use strict';
(() => {
  const root=document.querySelector('.sound-control');
  if(!root)return;
  const kk=document.documentElement.lang==='kk';
  const audio=root.querySelector('audio');
  const toggle=root.querySelector('.sound-toggle');
  const panel=root.querySelector('.sound-panel');
  const play=root.querySelector('.sound-play');
  const range=root.querySelector('input');
  const value=root.querySelector('output');
  const error=root.querySelector('[role=status]');
  const videos=[...document.querySelectorAll('video')];
  function update(){
    const playing=!audio.paused;
    toggle.classList.toggle('playing',playing);
    const label=playing?(kk?'Кідірту':'Пауза'):(kk?'Ойнату':'Включить');
    play.textContent=label;
    toggle.title=playing?(kk?'Фондық музыка ойнап тұр':'Фоновая музыка играет'):toggle.getAttribute('aria-label');
  }
  function show(open){
    toggle.setAttribute('aria-expanded',String(open));
    panel.hidden=!open;
  }
  function volume(){
    audio.volume=Number(range.value)/100;
    value.textContent=range.value+'%';
  }
  try {
    const saved=localStorage.getItem('signal.volume');
    if(saved!==null && Number(saved)>=0 && Number(saved)<=100)range.value=saved;
  }catch{}
  volume();
  range.addEventListener('input',()=>{
    volume();
    try{localStorage.setItem('signal.volume',range.value)}catch{}
  });
  toggle.addEventListener('click',()=>show(panel.hidden));
  document.addEventListener('click',event=>{if(!root.contains(event.target))show(false)});
  root.addEventListener('focusout',event=>{if(event.relatedTarget&&!root.contains(event.relatedTarget))show(false)});
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!panel.hidden){show(false);toggle.focus()}
  });
  play.addEventListener('click',async()=>{
    if(!audio.paused){audio.pause();return}
    error.textContent='';
    videos.forEach(v=>v.pause());
    try {await audio.play()}catch(e){
      if(e.name!=='AbortError')error.textContent=kk?'Әуенді ойнату мүмкін болмады.':'Не удалось включить музыку.';
    }
    update();
  });
  for(const video of videos)video.addEventListener('play',()=>audio.pause());
  audio.addEventListener('play',update);
  audio.addEventListener('pause',update);
  window.addEventListener('pagehide',()=>audio.pause());
  update();
  root.hidden=false;
})();
