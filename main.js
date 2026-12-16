// ==========================================================
// AURORA PER LE MARCHE – main.js
// Unico script per tutte le pagine: <script src="main.js?v=5" defer></script>
// Ogni blocco si attiva solo se nella pagina c'è l'elemento che gli serve.
// ==========================================================
(function () {
  'use strict';

  // ---------- Menu mobile ----------
  var btn = document.querySelector('.menu-toggle');
  var menu = document.querySelector('.nav-links');

  if (btn && menu) {
    if (!menu.id) menu.id = 'menu-principale';
    btn.setAttribute('aria-controls', menu.id);

    var setOpen = function (open) {
      menu.classList.toggle('active', open);
      btn.classList.toggle('active', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Chiudi menu' : 'Apri menu');
    };

    btn.addEventListener('click', function () {
      setOpen(!menu.classList.contains('active'));
    });

    // Chiude il menu quando si tocca un link
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });

    // Chiude con Esc e riporta il focus sul pulsante
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('active')) {
        setOpen(false);
        btn.focus();
      }
    });

    // Se la finestra torna larga, il menu a tendina si chiude
    var desktop = window.matchMedia('(min-width: 1025px)');
    var onChange = function (e) { if (e.matches) setOpen(false); };
    if (desktop.addEventListener) desktop.addEventListener('change', onChange);
    else if (desktop.addListener) desktop.addListener(onChange); // Safari vecchi
  }

  // ---------- Informativa privacy (<dialog>) ----------
  // I link hanno href="privacy.html": senza JS (o senza <dialog>) aprono la pagina.
  var dlg = document.getElementById('privacy-modal');

  if (dlg && typeof dlg.showModal === 'function') {
    document.querySelectorAll('[data-open-privacy]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        dlg.showModal();
      });
    });

    // Click sullo sfondo scuro (fuori dal contenuto) = chiudi
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg) dlg.close();
    });
  }

  // ---------- Adesione: consenso → modulo Google ----------
  var consent = document.getElementById('privacy-consent');
  var formBtn = document.getElementById('form-btn');

  if (consent && formBtn) {
    var iframe = document.getElementById('modulo-iframe');
    var wrap = document.getElementById('modulo-wrapper');
    var loading = document.getElementById('modulo-loading');

    // Google si contatta solo dopo il consenso (la spunta), ma da quel momento
    // il modulo inizia subito a caricarsi in background: al clic è già pronto o quasi.
    function preloadForm() {
      if (iframe.getAttribute('src')) return;
      iframe.addEventListener('load', function () {
        if (loading) loading.hidden = true;
        iframe.style.visibility = 'visible';
      }, { once: true });
      iframe.src = iframe.dataset.src;
    }

    consent.addEventListener('change', function () {
      formBtn.disabled = !consent.checked;
      if (consent.checked) preloadForm();
    });

    formBtn.addEventListener('click', function () {
      if (!consent.checked) return;
      preloadForm();
      wrap.hidden = false;
      wrap.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // ---------- Direttivo: le card si girano come carte da gioco ----------
  // Il pulsante trasparente copre tutta la card: funziona con clic, tocco e tastiera.
  document.querySelectorAll('[data-flip]').forEach(function (card) {
    var flip = card.querySelector('.card-flip');
    if (!flip) return;
    flip.addEventListener('click', function () {
      var on = card.classList.toggle('is-flipped');
      flip.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  });

  // ---------- Feed Instagram (Feedframer) ----------
  // Si scarica solo quando la sezione sta per entrare nello schermo.
  var grid = document.getElementById('ig-feed');

  if (grid) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          io.disconnect();
          loadFeed(grid);
        }
      }, { rootMargin: '600px 0px' });
      io.observe(grid);
    } else {
      loadFeed(grid);
    }
  }

  function loadFeed(grid) {
    var FEED = 'https://feedframer.com/api/v1/me?api_key=61af08c7a343623440cd3550bffbb2f748ae9282c34ca03f67a0531be0747bd0';
    var MAX = 6; // 6 = 2 righe da 3 su desktop, 3 righe da 2 su mobile: nessuna riga incompleta
    var err = document.getElementById('ig-feed-error');

    var ICON_IG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4.5"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>';
    var ICON_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
    var ICON_ALBUM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="7" y="7" width="14" height="14" rx="2"/><path d="M3 17V5a2 2 0 0 1 2-2h12"/></svg>';

    function srcOf(p) {
      return p.mediaType === 'VIDEO' ? (p.thumbnailUrl || '') : (p.mediaUrl || p.thumbnailUrl || '');
    }
    function short(txt) {
      txt = (txt || '').replace(/\s+/g, ' ').trim();
      return txt.length > 120 ? txt.slice(0, 117) + '…' : txt;
    }
    function fail() {
      grid.hidden = true;
      if (err) err.hidden = false;
    }

    fetch(FEED)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        // prima scarta i post senza immagine, poi prende i primi 6
        var posts = ((data && data.posts) || []).filter(srcOf).slice(0, MAX);
        if (!posts.length) return fail();
        grid.textContent = '';

        posts.forEach(function (p) {
          var isVideo = p.mediaType === 'VIDEO';
          var desc = short(p.caption) || 'Post di Aurora per le Marche';

          var a = document.createElement('a');
          a.className = 'foto-item';
          a.href = p.permalink || 'https://www.instagram.com/aurora_per_le_marche';
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.setAttribute('aria-label', (isVideo ? 'Video: ' : 'Foto: ') + desc + ' – guarda su Instagram');

          var img = document.createElement('img');
          img.src = srcOf(p);
          img.alt = ''; // il nome accessibile è già nell'aria-label del link
          img.loading = 'lazy';
          img.decoding = 'async';
          img.width = 400;
          img.height = 400;
          a.appendChild(img);

          if (isVideo || p.mediaType === 'CAROUSEL_ALBUM') {
            var badge = document.createElement('span');
            badge.className = 'foto-badge';
            badge.setAttribute('aria-hidden', 'true');
            badge.innerHTML = isVideo ? ICON_PLAY : ICON_ALBUM;
            a.appendChild(badge);
          }

          var ov = document.createElement('span');
          ov.className = 'foto-ig';
          ov.setAttribute('aria-hidden', 'true');
          ov.innerHTML = ICON_IG;
          a.appendChild(ov);

          grid.appendChild(a);
        });
      })
      .catch(fail);
  }
})();
