/* Clipboard-помощники темы:
   - кнопка «скопировать код» внутри .codeblock ([data-copy])
   - кнопка «скопировать ссылку» внутри post-actions ([data-copy-link])
   Используется одна универсальная writeText с fallback на execCommand. */
(function () {
  var doneLabel = (document.documentElement.dataset.copyCodeDone) || 'Скопировано';

  async function writeText(text, done) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      var focus = document.activeElement;
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      document.body.appendChild(ta);
      try {
        ta.select();
        if (!document.execCommand('copy')) return;
      } catch (_) {
        return;
      } finally {
        ta.remove();
        if (focus) focus.focus({ preventScroll: true });
      }
    }
    done();
  }

  function flashCode(button) {
    var prev = button.getAttribute('aria-label');
    button.classList.add('is-done');
    button.setAttribute('aria-label', doneLabel);
    button.setAttribute('title', doneLabel);
    setTimeout(function () {
      button.classList.remove('is-done');
      if (prev) {
        button.setAttribute('aria-label', prev);
        button.setAttribute('title', prev);
      }
    }, 1500);
  }

  document.addEventListener('click', function (e) {
    /* Code-copy внутри codeblock */
    var codeBtn = e.target.closest && e.target.closest('[data-copy]');
    if (codeBtn) {
      writeText(codeBtn.dataset.copy, function () { flashCode(codeBtn); });
      return;
    }

    /* Copy-link: «скопировать ссылку» в post-actions */
    var linkBtn = e.target.closest && e.target.closest('[data-copy-link]');
    if (linkBtn) {
      var url = linkBtn.getAttribute('data-url') || window.location.href;
      var label = linkBtn.querySelector('[data-copy-link-label]');
      var linkDone = document.documentElement.dataset.copyLinkDone || 'Скопировано';
      var prevText = label ? label.textContent : null;
      writeText(url, function () {
        linkBtn.classList.add('is-done');
        if (label) label.textContent = linkDone;
        setTimeout(function () {
          linkBtn.classList.remove('is-done');
          if (label && prevText !== null) label.textContent = prevText;
        }, 1500);
      });
    }
  });
})();
