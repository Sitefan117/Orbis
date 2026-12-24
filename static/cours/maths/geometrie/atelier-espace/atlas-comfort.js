/* Shared display settings: no pupil data, only two visual preferences. */
(function(){
  'use strict';
  const key='orbis-atlas-comfort';
  let settings={size:'normal',contrast:false};
  try{const saved=JSON.parse(localStorage.getItem(key)||'{}');if(['normal','large','larger'].includes(saved.size))settings.size=saved.size;settings.contrast=saved.contrast===true;}catch{}
  function apply(){
    document.documentElement.dataset.textSize=settings.size;
    document.documentElement.dataset.contrast=settings.contrast?'high':'normal';
    try{localStorage.setItem(key,JSON.stringify(settings));}catch{}
  }
  apply();
  for(const mount of document.querySelectorAll('[data-atlas-comfort]')){
    const details=document.createElement('details');details.className='atlas-comfort';
    details.innerHTML='<summary>Confort de lecture</summary><div class="comfort-controls"><label>Taille du texte <select><option value="normal">Standard</option><option value="large">Grande</option><option value="larger">Très grande</option></select></label><label><input type="checkbox"> Contraste renforcé</label></div>';
    const size=details.querySelector('select'),contrast=details.querySelector('input');size.value=settings.size;contrast.checked=settings.contrast;
    size.addEventListener('change',()=>{settings.size=size.value;apply();});
    contrast.addEventListener('change',()=>{settings.contrast=contrast.checked;apply();});
    mount.append(details);
  }
})();
