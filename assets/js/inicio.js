/* Roda no <head>, antes de pintar: decide se a página anima e se mostra a abertura. */
(function () {
  var html = document.documentElement;
  html.classList.add('js'); /* pastas dos planos começam fechadas só quando o JS existe */
  var calmo = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calmo) return;
  html.classList.add('anima');
  try {
    if (!sessionStorage.getItem('isa-visto')) {
      html.classList.add('primeira');
      sessionStorage.setItem('isa-visto', '1');
    }
  } catch (e) { /* navegador sem sessionStorage: segue sem abertura */ }
})();
