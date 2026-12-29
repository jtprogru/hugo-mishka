/* Используем ссылки Hugo: уровни заголовков и их id задаёт сайт. */
(function () {
  var nav = document.querySelector('.post-layout .toc__nav');
  if (!nav) return;
  var items = [];
  nav.querySelectorAll('a[href^="#"]').forEach(function (link) {
    var id = link.hash.slice(1);
    try { id = decodeURIComponent(id); } catch (_) { /* В пользовательском id возможен одиночный %. */ }
    var heading = document.getElementById(id);
    if (heading) items.push({ link: link, heading: heading });
  });
  if (!items.length) return;

  var active, frame;
  function update() {
    frame = null;
    var top = parseFloat(getComputedStyle(items[0].heading).scrollMarginTop) + 1;
    var link = items[0].link;
    // В конце страницы заголовок по ссылке не всегда доезжает до шапки.
    var atEnd = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight;
    for (var item of items) {
      var y = item.heading.getBoundingClientRect().top;
      if (y > top && !atEnd) break;
      if (y <= top) link = item.link;
      if (atEnd && y >= 0 && item.heading.matches(':target')) {
        link = item.link;
        break;
      }
    }
    if (active === link) return;
    if (active) {
      active.classList.remove('is-active');
      active.removeAttribute('aria-current');
    }
    active = link;
    active.classList.add('is-active');
    active.setAttribute('aria-current', 'location');
    reveal();
  }

  // scrollIntoView у ссылки сдвинул бы и саму статью.
  function reveal() {
    if (!active || !nav.clientHeight) return;
    var rect = active.getBoundingClientRect();
    var box = nav.getBoundingClientRect();
    if (rect.top < box.top) nav.scrollTop += rect.top - box.top;
    else if (rect.bottom > box.bottom) nav.scrollTop += rect.bottom - box.bottom;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('hashchange', schedule);
  window.addEventListener('load', schedule);
  nav.closest('details').addEventListener('toggle', reveal);
  schedule();
})();
