/* ============================================
   Dama's Services — Landing page interactions
   - Sticky header state
   - Mobile nav
   - Scroll reveal
   - Service-area live search
   - 2-step lead form (modal)
   ============================================ */
(function () {
  'use strict';

  var $  = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- Footer year ---------- */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Header on scroll ---------- */
  var header = $('#siteHeader');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Mobile nav ---------- */
  var navToggle = $('#navToggle');
  var mobileNav = $('#mobileNav');
  if (navToggle && mobileNav) {
    var setNav = function (open) {
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      mobileNav.classList.toggle('is-open', open);
      mobileNav.hidden = !open;
    };
    navToggle.addEventListener('click', function () {
      setNav(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    $$('a, button', mobileNav).forEach(function (el) {
      el.addEventListener('click', function () { setNav(false); });
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1080) setNav(false);
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealTargets = $$('.section-head, .service-card, .why-media, .why-copy, .process-card, .review-card, .areas-panel, .areas-aside, .faq-head, .faq-list, .final-cta-inner, .trust-item, .cta-band-inner');
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReduced && 'IntersectionObserver' in window) {
    revealTargets.forEach(function (el) {
      el.classList.add('reveal');
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = el.parentElement ? $$('.reveal', el.parentElement) : [];
        var idx = siblings.indexOf(el);
        el.style.transitionDelay = (idx > 0 ? Math.min(idx, 5) * 70 : 0) + 'ms';
        el.classList.add('is-visible');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealTargets.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Service area search ---------- */
  var areaSearch = $('#areaSearch');
  if (areaSearch) {
    var areaItems = $$('.area-tags li');
    var areaGroups = $$('.area-group');
    var areasNote = $('#areasNote');

    var filterAreas = function () {
      var q = areaSearch.value.trim().toLowerCase();
      var totalVisible = 0;

      areaGroups.forEach(function (group) {
        var items = $$('.area-tags li', group);
        var groupVisible = 0;
        items.forEach(function (li) {
          var label = (li.dataset.area || li.textContent || '').toLowerCase();
          var hit = !q || label.indexOf(q) !== -1;
          li.classList.toggle('is-hidden', !hit);
          if (hit) groupVisible++;
        });
        group.classList.toggle('is-hidden', groupVisible === 0);
        totalVisible += groupVisible;
      });

      if (areasNote) {
        var showNote = q.length > 0 && totalVisible === 0;
        areasNote.hidden = !showNote;
      }
    };

    areaSearch.addEventListener('input', filterAreas);
    filterAreas();
  }

  /* ---------- 2-step quote modal ---------- */
  var modal = $('#quoteModal');
  if (!modal) return;

  var dialog      = $('.modal-dialog', modal);
  var form        = $('#quoteForm');
  var step1       = $('.form-step[data-step="1"]', form);
  var step2       = $('.form-step[data-step="2"]', form);
  var successStep = $('.form-step[data-step="success"]', form);
  var dot1        = $('[data-step-dot="1"]', modal);
  var dot2        = $('[data-step-dot="2"]', modal);
  var progress    = $('#progressFill');
  var kicker      = $('#modalKicker');
  var modalTitle  = $('#quoteTitle');
  var modalSub    = $('#modalSub');
  var lastFocus   = null;
  var hasEngaged  = false;   // set once the form is opened or a lead is sent
  var wasDismissed = false;  // visitor closed it on purpose — don't nag
  /* Where leads go on a static host (GitHub Pages can't run server code).
     - window.DAMA_QUOTE_ENDPOINT: a Formspree/Basin/Zapier/Apps Script URL (best: silent + unlimited shape)
     - window.DAMA_QUOTE_EMAIL:    fallback — opens the visitor's mail app pre-filled with the lead
     Both can be set; the endpoint is used when present. */
  var SUBMIT_ENDPOINT = window.DAMA_QUOTE_ENDPOINT || '';
  var QUOTE_EMAIL = window.DAMA_QUOTE_EMAIL || '';
  /* FormSubmit needs extra meta fields in the body; Formspree & friends ignore them. */
  var IS_FORMSUBMIT = /formsubmit\.co/i.test(SUBMIT_ENDPOINT);

  function setError(name, message) {
    var err = $('[data-error-for="' + name + '"]', form);
    if (err) {
      err.textContent = message || '';
      err.classList.toggle('is-visible', !!message);
    }
  }
  function clearErrors() {
    $$('.field-error', form).forEach(function (e) {
      e.textContent = '';
      e.classList.remove('is-visible');
    });
    $$('.has-error', form).forEach(function (e) { e.classList.remove('has-error'); });
  }

  function goToStep(step) {
    var isOne = step === 1;
    step1.hidden = !isOne;
    step2.hidden = isOne;
    successStep.hidden = true;

    dot1.classList.toggle('is-active', isOne);
    dot1.classList.toggle('is-done', !isOne);
    dot2.classList.toggle('is-active', !isOne);
    dot2.classList.remove('is-done');
    if (progress) progress.style.width = isOne ? '0%' : '100%';

    kicker.innerHTML = isOne
      ? 'Step 1 of 2 &middot; About 40 seconds'
      : 'Step 2 of 2 &middot; Where to send the quote';
    modalTitle.textContent = isOne ? 'Get your free cleaning quote' : 'Almost done — where do we send it?';
    modalSub.textContent = isOne
      ? "Tell us what needs cleaning — we'll follow up with pricing."
      : 'One last step and a real person gets back to you within one business day.';

    if (dialog) dialog.scrollTop = 0;
    if (!isOne) {
      var first = $('#qName');
      window.setTimeout(function () { if (first) first.focus({ preventScroll: true }); }, 260);
    }
  }

  function openModal(service) {
    hasEngaged = true;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    clearErrors();
    goToStep(1);

    if (service) {
      var match = $$('input[name="service"]', form).filter(function (input) {
        return input.value === service;
      })[0];
      if (match) match.checked = true;
    }

    window.setTimeout(function () {
      var closeBtn = $('.modal-close', modal);
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }, 60);
  }

  function closeModal() {
    wasDismissed = true;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus({ preventScroll: true });
    }
  }

  /* Open triggers (event delegation so new buttons work too) */
  document.addEventListener('click', function (e) {
    var opener = e.target.closest ? e.target.closest('[data-open-quote]') : null;
    if (opener) {
      e.preventDefault();
      openModal(opener.getAttribute('data-service') || '');
      return;
    }
    if (e.target.closest && e.target.closest('[data-close-quote]')) {
      e.preventDefault();
      closeModal();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') { closeModal(); return; }
    if (e.key === 'Tab' && dialog) {
      /* simple focus trap */
      var focusable = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', dialog)
        .filter(function (el) { return !el.disabled && el.getClientRects().length > 0; });
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* Step 1 -> Step 2 */
  var toStep2 = $('#toStep2');
  if (toStep2) {
    toStep2.addEventListener('click', function () {
      clearErrors();
      var service = $('input[name="service"]:checked', form);
      var frequency = $('input[name="frequency"]:checked', form);
      var ok = true;

      if (!service) { setError('service', 'Please choose the type of space.'); ok = false; }
      if (!frequency) { setError('frequency', 'Please choose how often you need service.'); ok = false; }
      if (!ok) return;

      goToStep(2);
    });
  }

  /* Back */
  var backBtn = $('#backToStep1');
  if (backBtn) backBtn.addEventListener('click', function () { clearErrors(); goToStep(1); });

  /* Field-level validation helpers */
  var nameEl  = $('#qName');
  var phoneEl = $('#qPhone');
  var emailEl = $('#qEmail');
  var zipEl   = $('#qZip');
  var notesEl = $('#qNotes');
  var submitBtn = $('#submitQuote');

  function digits(v) { return (v || '').replace(/\D/g, ''); }

  /* Format US phone as you type */
  if (phoneEl) {
    phoneEl.addEventListener('input', function () {
      var d = digits(phoneEl.value).slice(0, 10);
      var out = d;
      if (d.length > 6) out = '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6);
      else if (d.length > 3) out = '(' + d.slice(0, 3) + ') ' + d.slice(3);
      else if (d.length > 0) out = '(' + d.slice(0, 3);
      phoneEl.value = out;
      if (phoneEl.classList.contains('has-error') && d.length === 10) {
        phoneEl.classList.remove('has-error');
        setError('phone', '');
      }
    });
  }
  if (zipEl) {
    zipEl.addEventListener('input', function () {
      zipEl.value = digits(zipEl.value).slice(0, 5);
    });
  }

  function validateStep2() {
    var ok = true;
    clearErrors();
    var emailRe = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

    if (!nameEl.value.trim() || nameEl.value.trim().length < 2) {
      setError('name', 'Please enter your name.'); nameEl.classList.add('has-error'); ok = false;
    }
    if (digits(phoneEl.value).length !== 10) {
      setError('phone', 'Enter a 10-digit phone number.'); phoneEl.classList.add('has-error'); ok = false;
    }
    if (!emailRe.test(emailEl.value.trim())) {
      setError('email', 'Enter a valid email address.'); emailEl.classList.add('has-error'); ok = false;
    }
    if (digits(zipEl.value).length !== 5) {
      setError('zip', 'Enter a 5-digit ZIP.'); zipEl.classList.add('has-error'); ok = false;
    }
    if (!ok) {
      var firstBad = $('.has-error', form);
      if (firstBad) firstBad.focus({ preventScroll: false });
    }
    return ok;
  }

  /* Submit */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validateStep2()) return;

    var payload = {
      service: ($('input[name="service"]:checked', form) || {}).value || '',
      frequency: ($('input[name="frequency"]:checked', form) || {}).value || '',
      name: nameEl.value.trim(),
      phone: phoneEl.value.trim(),
      email: emailEl.value.trim(),
      zip: zipEl.value.trim(),
      notes: notesEl ? notesEl.value.trim() : '',
      source: 'Landing page — 2-step quote',
      page: window.location.href,
      submittedAt: new Date().toISOString()
    };

    /* Always keep a local copy so no lead is lost if an endpoint isn't configured yet. */
    try {
      var stored = JSON.parse(localStorage.getItem('damaQuotes') || '[]');
      stored.push(payload);
      localStorage.setItem('damaQuotes', JSON.stringify(stored.slice(-50)));
    } catch (err) { /* storage may be unavailable in private mode */ }

    function buildBody(p) {
      var body = {
        name: p.name, email: p.email, phone: p.phone, zip: p.zip,
        service: p.service, frequency: p.frequency, notes: p.notes,
        page: p.page, submittedAt: p.submittedAt, source: p.source
      };
      if (IS_FORMSUBMIT) {
        body._subject  = 'New quote request — ' + p.name + (p.zip ? ' (' + p.zip + ')' : '');
        body._template = 'table';   // readable email layout
        body._captcha  = 'false';   // no captcha page for AJAX
        body._replyto  = p.email;   // hit Reply and you're talking to the customer
        body._honey    = '';        // spam honeypot, must stay empty
      }
      return body;
    }

    var originalLabel = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
    }

    function finish(outcome) {
      step1.hidden = true;
      step2.hidden = true;
      successStep.hidden = false;
      if (progress) progress.style.width = '100%';
      dot1.classList.remove('is-active');
      dot1.classList.add('is-done');
      dot2.classList.remove('is-active');
      dot2.classList.add('is-done');
      kicker.innerHTML = 'Request received';
      modalTitle.textContent = 'Thanks — you’re all set';
      modalSub.textContent = 'We’ll be in touch within one business day.';
      var msg = $('#successMsg');
      if (msg) {
        var who = payload.name.split(' ')[0];
        if (outcome === 'mailto') {
          /* The lead is NOT delivered until they press Send in their mail app. */
          msg.innerHTML = 'Thanks, ' + who + ' — your email app should have opened with the ' +
            'details filled in. <strong>Press Send</strong> and it lands in our inbox.' +
            ' Need us sooner?';
        } else {
          msg.textContent = 'Thanks, ' + who +
            ' — we’ll reach out shortly to schedule your free walkthrough. Need us sooner?';
        }
      }
      if (dialog) dialog.scrollTop = 0;
      clearErrors();
      /* NOTE: the form is intentionally NOT reset here. finish() can run before
         the caller has finished reading field values, and a reset would blank
         them mid-flight. resetForm() is called explicitly once sending starts. */
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalLabel;
      }
    }

    function buildMailto() {
      var lines = [
        'New cleaning quote request',
        '',
        'Service:   ' + (payload.service || '-'),
        'Frequency: ' + (payload.frequency || '-'),
        'Name:      ' + payload.name,
        'Phone:     ' + payload.phone,
        'Email:     ' + payload.email,
        'ZIP:       ' + payload.zip,
        'Notes:     ' + (payload.notes || '-'),
        '',
        'Sent from ' + payload.page
      ];
      return 'mailto:' + QUOTE_EMAIL +
        '?subject=' + encodeURIComponent('New quote request — ' + payload.name + (payload.zip ? ' (' + payload.zip + ')' : '')) +
        '&body=' + encodeURIComponent(lines.join('\n'));
    }

    /* Static hosting (GitHub Pages): no endpoint configured, so hand the lead to the visitor's mail app. */
    if (!SUBMIT_ENDPOINT && !QUOTE_EMAIL) {
      /* No destination configured — local copy only. */
      finish('local');
      return;
    }

    if (!SUBMIT_ENDPOINT && QUOTE_EMAIL) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalLabel;
      window.location.href = buildMailto();
      window.setTimeout(function () { finish('mailto'); }, 300);
      return;
    }

    /* Show the result instantly — the network call is secondary.
       Payload is already captured above, so wiping the form now is safe. */
    finish('endpoint');
    form.reset();

    /* ---------- Fast path ----------
       The visitor is not made to wait for a network round-trip. The success
       screen shows immediately and the POST runs in the background. A local
       copy is already stored, so a slow or failed request cannot lose the lead. */

    /* fetch() with keepalive is preferred over sendBeacon: it can read the
       response (so a FormSubmit refusal is still detected) and it isn't
       cancelled when the visitor closes the modal or navigates away. */

    function postOnce(url, body) {
      /* Guarded: a missing fetch (very old browser, or an unusual embed) must
         not throw synchronously and skip the rest of the submit handler. */
      if (typeof fetch !== 'function') return Promise.reject(new Error('no fetch'));
      return fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
        keepalive: true            /* don't cancel if they navigate away */
      }).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json().catch(function () { return {}; });
      }).then(function (data) {
        if (IS_FORMSUBMIT && String(data.success) === 'false') throw new Error('rejected');
        return true;
      });
    }

    /* Retry twice with a short backoff. Most failures are a transient blip. */
    function sendWithRetry() {
      return postOnce(SUBMIT_ENDPOINT, buildBody(payload))
      .catch(function () {
        return new Promise(function (resolve) { window.setTimeout(resolve, 900); })
          .then(function () { return postOnce(SUBMIT_ENDPOINT, buildBody(payload)); });
      })
      .catch(function () {
        return new Promise(function (resolve) { window.setTimeout(resolve, 2500); })
          .then(function () { return postOnce(SUBMIT_ENDPOINT, buildBody(payload)); });
      })
      .catch(function () {
        /* Every attempt failed. The lead is still in localStorage, so hand the
           visitor a way to deliver it themselves rather than losing it. */
        if (QUOTE_EMAIL) { window.location.href = buildMailto(); }
      });
    }
    try {
      sendWithRetry();
    } catch (err) {
      if (QUOTE_EMAIL) { window.location.href = buildMailto(); }
    }
  });

  /* ---------- Auto-open the quote form after 5-7 seconds ---------- */
  (function () {
    var AUTO_OPEN_MIN = 5000;   // seconds -> milliseconds
    var AUTO_OPEN_MAX = 7000;

    var timer     = null;       // pending timeout id
    var autoOpened = false;     // already fired on this page load

    function canOpen() {
      return !autoOpened && !wasDismissed && !hasEngaged && modal.hidden;
    }

    function fire() {
      timer = null;
      if (!canOpen()) return;
      autoOpened = true;
      openModal();
    }

    function schedule() {
      if (timer !== null || autoOpened || wasDismissed || hasEngaged) return;
      if (document.hidden) return;                     // background tab: wait until it's seen
      if (!modal.hidden) return;                       // already showing
      // A random delay in the 5-7s window feels natural and avoids
      // every visitor getting the popup on the exact same beat.
      var delay = AUTO_OPEN_MIN + Math.random() * (AUTO_OPEN_MAX - AUTO_OPEN_MIN);
      timer = window.setTimeout(fire, delay);
    }

    function cancel() {
      if (timer !== null) { window.clearTimeout(timer); timer = null; }
    }

    schedule();

    // If the visitor takes the initiative, drop our timer — no double-open.
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-open-quote]')) cancel();
    }, true);

    // Don't fire while the tab is in the background: the visitor would come
    // back to a modal they never saw appear. Restart the countdown instead.
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        cancel();
      } else if (!autoOpened && !wasDismissed && modal.hidden) {
        schedule();
      }
    });
  })();

  /* Clear step-1 errors as soon as a choice is made */
  $$('input[name="service"], input[name="frequency"]', form).forEach(function (input) {
    input.addEventListener('change', function () {
      setError(input.name, '');
    });
  });

  /* Clear individual errors as people type */
  [nameEl, emailEl, zipEl].forEach(function (el) {
    if (!el) return;
    el.addEventListener('input', function () {
      if (el.classList.contains('has-error')) {
        el.classList.remove('has-error');
        var key = el.getAttribute('name');
        setError(key, '');
      }
    });
  });
})();
