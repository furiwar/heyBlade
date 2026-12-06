(async()=>{
  const status=document.querySelector('#apk-status');
  const link=document.querySelector('#apk-link');
  try{
    const r=await fetch(new URL('apk-info.json',document.baseURI),{cache:'no-store'});
    if(!r.ok)return;
    const a=await r.json();
    if(!a.available||!a.size||!a.version||!/^[a-f0-9]{64}$/.test(a.sha256))return;
    if(!Array.isArray(a.parts)||!a.parts.length)return;
    if(a.parts.some(p=>!/^\/delivery\/[\d.]+\/\d{2}\.part$/.test(p.url)||!Number.isSafeInteger(p.size)||p.size<=0)||a.parts.reduce((n,p)=>n+p.size,0)!==a.size)return;
    const size=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1}).format(a.size/(1024*1024));
    const label='Тестовая версия '+a.version+' · Android · '+size+' МБ';
    status.textContent=label;
    document.querySelector('#apk-digest').textContent=a.sha256;
    link.hidden=false;
    document.querySelector('#apk-details').hidden=false;
    let loading=false;
    link.addEventListener('click',async(event)=>{
      event.preventDefault();
      if(loading)return;
      loading=true;link.setAttribute('aria-disabled','true');
      try{
        status.textContent='Подготовка APK…';
        const pieces=[]; let received=0;
        for(const part of a.parts){
          const res=await fetch(new URL(part.url.slice(1),document.baseURI));
          if(!res.ok)throw Error('part download');
          const segment=await res.blob();
          if(segment.size!==part.size)throw Error('invalid size');
          pieces.push(segment);received+=segment.size;
          status.textContent='Скачиваем APK: '+Math.round(received/a.size*100)+'%';
        }
        const blob=new Blob(pieces,{type:'application/vnd.android.package-archive'});
        const url=URL.createObjectURL(blob), aTag=document.createElement('a');
        aTag.href=url;aTag.download='HeyBlade-'+a.version+'.apk';
        document.body.append(aTag);aTag.click();aTag.remove();
        setTimeout(()=>URL.revokeObjectURL(url),120000);
        status.textContent='APK готов. Проверь папку «Загрузки».';
      }catch{status.textContent='Скачивание не завершилось. Нажми «Скачать APK», чтобы повторить.';}
      finally{loading=false;link.removeAttribute('aria-disabled');}
    });
  }catch{}
})();
