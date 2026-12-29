/* Local presentation. Each recorded result is also available without JavaScript. */
(function(){
  'use strict';
  const by=id=>document.getElementById(id);
  const runs=Array.from(document.querySelectorAll('#switch [data-run]'));
  const tickets=Array.from(by('results').rows, row=>{
    const [ticket,expected,search,detail]=Array.from(row.cells,c=>c.textContent);
    return {row,ticket,expected,recorded:[row.dataset.reference.split(' '),[search,detail],row.dataset.retest.split(' ')]};
  });
  const totals=[42,40,42];
  function inspect(index){
    let matched=0;
    for(const {row,expected,recorded} of tickets){
      const seen=recorded[index];
      const ok=seen.every(x=>x===expected);
      if(ok)matched++;
      row.cells[2].textContent=seen[0];row.cells[3].textContent=seen[1];
      row.classList.toggle('wrong',!ok);
    }
    for(const [i,b] of runs.entries())b.setAttribute('aria-pressed',String(index===i));
    by('score').firstElementChild.textContent=runs[index].textContent+' · '+matched+' of '+tickets.length+' tickets correct';
    by('score').lastElementChild.textContent=totals[index]+' / 42 checks';
  }
  for(const [i,button] of runs.entries())button.onclick=()=>inspect(i);
  by('switch').hidden=false;
  const film=by('film'),cover=by('play'),cueList=by('chapters');
  const chapters=Array.from(cueList.querySelectorAll('button'));
  function update(){
    const n=chapters.reduce((current,b,i)=>Number(b.dataset.time)<=film.currentTime?i:current,-1);
    for(const [i,b] of chapters.entries()){
      if(i===n)b.setAttribute('aria-current','step');
      else b.removeAttribute('aria-current');
    }
  }
  const fallback=()=>{cover.hidden=true;by('fallback').hidden=false;};
  async function play(seconds,viaChapter){
    cover.hidden=true;
    if(viaChapter){
      const box=film.getBoundingClientRect();
      if(box.top<0||box.bottom>innerHeight)film.scrollIntoView({block:'center'});
    }else film.focus({preventScroll:true});
    try{
      film.currentTime=seconds;
      await film.play();
      // Some local media readers discard a seek before metadata is ready.
      if(seconds>0&&Math.abs(film.currentTime-seconds)>1.5)film.currentTime=seconds;
      by('fallback').hidden=true;
      update();
    }catch(error){if(error.name!=='AbortError')fallback();}
  }
  film.addEventListener('timeupdate',update);
  film.addEventListener('play',()=>{cover.hidden=true;});
  film.addEventListener('ended',update);
  film.addEventListener('error',fallback);
  if(!film.error&&film.canPlayType('video/mp4')){
    cover.onclick=()=>play(0,false);
    cover.hidden=false;
    for(const button of chapters)button.onclick=()=>play(Number(button.dataset.time),true);
    cueList.hidden=false;
  }else fallback();
}());
