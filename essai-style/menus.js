// L'habillage : réglages, accueil, rideau, petites annonces.
const $ = i => document.getElementById(i), D0 = { vol: .8, vib: 1, jour: 12, qual: 'auto', tri: 0, or: 0, sec: 0, met: 'auto' };
export const OPT = window.OPT = { ...D0 }; try { const o = JSON.parse(localStorage.getItem('fp-options') || '{}'); for (const k in D0) if (typeof o[k] === typeof D0[k]) OPT[k] = o[k]; } catch (e) { }
const garde = () => { try { localStorage.setItem('fp-options', JSON.stringify(OPT)); } catch (e) { } };
export function applique() { if (window.Snd_) Snd_.volume(OPT.vol); document.body.toggleAttribute('data-triche', !!OPT.tri); }
// le rideau rond des vieux dessins animés : il se ferme, on change de lieu, il se rouvre
export function rideau(f) { const r = $('rid'); r.classList.add('la'); void r.offsetWidth; r.classList.add('clos'); setTimeout(() => { f(); setTimeout(() => { r.classList.remove('clos'); setTimeout(() => r.classList.remove('la'), 480); }, 130); }, 430); }
let tA = 0; export function annonce(a, b = '') { const e = $('annonce'); e.replaceChildren(Object.assign(document.createElement('b'), { textContent: a }), b); e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; clearTimeout(tA); tA = setTimeout(() => e.hidden = true, 3200); }
export function menus(M) {
  const reg = $('reg'), peint = () => { $('ovol').value = OPT.vol * 100; $('ovol').style.setProperty('--v', OPT.vol * 100 + '%'); for (const b of reg.querySelectorAll('[data-o]')) { const v = b.dataset.v; b.setAttribute('aria-pressed', String(OPT[b.dataset.o]) === v); } $('secret').hidden = !(OPT.sec || OPT.tri); $('raz').textContent = 'Recommencer à zéro'; $('raz').classList.remove('sur'); }, son = () => { if (window.Snd_) { Snd_.start(); Snd_.notch(2); } };
  let deja = 0; const ouvre = () => { M.calme(); deja = M.accueil(); $('oacc').hidden = !!deja; reg.hidden = false; reg.scrollTop = 0; peint(); son(); }, ferme = () => { reg.hidden = true; garde(); };
  $('opt').onclick = $('aopt').onclick = () => reg.hidden ? ouvre() : ferme(); $('ofer').onclick = ferme; addEventListener('keydown', e => { if (e.key === 'Escape' && !reg.hidden) ferme(); });
  $('ovol').oninput = e => { OPT.vol = e.target.value / 100; e.target.style.setProperty('--v', e.target.value + '%'); applique(); }; $('ovol').onchange = () => { garde(); if (window.Snd_) { Snd_.start(); Snd_.volume(OPT.vol); Snd_.piece(); } };
  reg.addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (!b) return; const { o, v } = b.dataset; OPT[o] = typeof D0[o] === 'number' ? +v : v; garde(); applique(); if (o === 'qual') M.qualite(); if (o === 'met') M.meteo(OPT.met); if (o === 'tri' && !OPT.tri) M.sansTriche(); if (o === 'vib' && OPT.vib) try { navigator.vibrate?.(30); } catch (e) { } son(); peint(); });
  // l'astuce : cinq petits coups sur le mot « Options »
  let coups = 0, tC = 0; $('otitre').onclick = e => { if (e.timeStamp - tC > 900) coups = 0; tC = e.timeStamp; coups++; const h = $('otitre'); if (coups > 1) { h.style.animation = 'none'; void h.offsetWidth; h.style.animation = 'toc .25s'; window.Snd_?.note(330 + coups * 80); } if (coups < 5) return; coups = 0; OPT.sec = OPT.or = 1; garde(); applique(); peint(); if (window.Snd_) { Snd_.cri('or'); Snd_.win(1); } $('secret').scrollIntoView({ block: 'center', behavior: 'smooth' }); $('secret').style.animation = 'toc .4s 2'; };
  $('operso').onclick = () => { ferme(); M.perso(); }; $('oacc').onclick = () => { ferme(); M.versAccueil(); };
  $('raz').onclick = e => { const b = e.currentTarget; if (!b.classList.contains('sur')) { b.classList.add('sur'); b.textContent = 'Tout effacer, vraiment ?'; return; } M.efface(); };
  $('ajouer').onclick = () => { son(); M.jouer(); }; $('aperso').onclick = () => { son(); M.perso(); };
  applique(); if (OPT.met !== 'auto') M.meteo(OPT.met);
}
