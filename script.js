/* ============================================================
   Copico — the agentic IDE · landing interactions
   The agent cursor is the signature: it types in the hero
   session, makes the edit in the diff, and drives the statusbar.
   ============================================================ */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- housekeeping ---------- */

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- reveal on scroll ---------- */

  const revealEls = $$('[data-reveal]');

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = el.dataset.d;
          if (delay) el.style.setProperty('--d', delay + 'ms');
          el.classList.add('is-in');
          io.unobserve(el);
        }
      }
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

    revealEls.forEach((el, i) => {
      // gentle stagger for grids: cards offset by their position
      if (el.closest('.grid3, .loop, .plans')) el.dataset.d = String((i % 3) * 90);
      io.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- status indicator ---------- */

  const statusEl   = $('#status');
  const sessionState = $('#session-state');

  function setStatus(mode) {
    if (!statusEl) return;
    statusEl.classList.toggle('is-working', mode === 'working');
    const label = $('.status__text', statusEl);
    if (label) label.textContent = mode === 'working' ? 'agent working' : 'agent idle';
  }

  /* ============================================================
     Hero session engine
     The agent cursor types the plan line, then walks the session
     through plan → diff → verify → done, then loops.
     ============================================================ */

  const sessionBody  = $('#session-body');
  const cursor       = $('#agent-cursor');
  const typeLine     = $('#type-line');
  const phases       = $$('.s-phase', sessionBody);

  const SESSION_LOOP_MS  = 5200;  // pause after done before looping
  const CHAR_DELAY_MS    = 34;    // per character while typing
  const PHASE_DELAY_MS   = 720;   // between phase reveals
  const CURSOR_X         = 44;    // matches .s-line padding-left

  function placeCursor(lineEl, charOffset = 0) {
    if (!cursor || !lineEl) return;
    cursor.style.top = lineEl.offsetTop + 3 + 'px';
    cursor.style.left = (CURSOR_X + charOffset * 0.62) + 'px';
    cursor.classList.add('is-live');
    cursor.classList.remove('is-typing');
  }

  function showPhase(phaseEl) {
    phaseEl.classList.add('is-on');
  }

  function typeText(el, text, onDone) {
    cursor.classList.add('is-typing');
    let i = 0;
    el.textContent = '';
    (function tick() {
      if (i <= text.length) {
        el.textContent = text.slice(0, i);
        placeCursor(el, i);
        i++;
        if (i <= text.length) {
          setTimeout(tick, CHAR_DELAY_MS);
          return;
        }
      }
      cursor.classList.remove('is-typing');
      if (onDone) onDone();
    })();
  }

  let sessionTimer = null;

  function runSession() {
    clearTimeout(sessionTimer);

    if (prefersReducedMotion) {
      phases.forEach(showPhase);
      setStatus('idle');
      if (sessionState) sessionState.textContent = 'idle';
      return;
    }

    // reset
    phases.forEach((p) => p.classList.remove('is-on'));
    cursor.classList.remove('is-live', 'is-typing');
    setStatus('working');
    if (sessionState) sessionState.textContent = 'working';

    const phase0 = phases[0];
    const phase1 = phases[1];
    const phase2 = phases[2];
    const phase3 = phases[3];
    const phase4 = phases[4];

    const planText = typeLine ? typeLine.textContent : '';

    // 0 · the human prompt appears
    showPhase(phase0);
    sessionTimer = setTimeout(() => {

      // 1 · the agent types its plan
      showPhase(phase1);
      typeText(typeLine, planText, () => {
        sessionTimer = setTimeout(() => {

          // 2 · the diff lands
          showPhase(phase2);
          placeCursor($('.s-line', phase2));
          sessionTimer = setTimeout(() => {

            // 3 · tests run
            showPhase(phase3);
            placeCursor($('.s-line', phase3));
            sessionTimer = setTimeout(() => {

              // 4 · done
              showPhase(phase4);
              placeCursor($('.s-line', phase4));

              setStatus('idle');
              if (sessionState) sessionState.textContent = 'idle';

              sessionTimer = setTimeout(runSession, SESSION_LOOP_MS);
            }, PHASE_DELAY_MS + 400);
          }, PHASE_DELAY_MS + 300);
        }, 250);
      });
    }, 650);
  }

  runSession();

  /* ============================================================
     Side-by-side diff
     Auto-runs the agent once when scrolled into view, then the
     button toggles before / after.
     ============================================================ */

  const diffCard = $('#diff-card') || document.querySelector('.diff__card');
  const runBtn   = $('#diff-run');
  const diffHint = $('#diff-hint');
  const paneBefore = $('#pane-before');
  const paneAfter  = $('#pane-after');
  let diffRan = false;
  let diffToggled = false;

  function showAfterPane(instant) {
    diffCard.classList.add('is-after');
    if (paneAfter) paneAfter.hidden = false;
    if (paneBefore) paneBefore.setAttribute('aria-hidden', 'true');
    if (paneAfter) paneAfter.setAttribute('aria-hidden', 'false');
  }

  function showBeforePane() {
    diffCard.classList.remove('is-after');
    if (paneBefore) paneBefore.setAttribute('aria-hidden', 'false');
    if (paneAfter) paneAfter.setAttribute('aria-hidden', 'true');
  }

  function runAgentEdit() {
    if (!diffCard || diffRan) return;
    diffRan = true;
    runBtn.disabled = true;
    runBtn.textContent = 'agent working…';
    if (diffHint) diffHint.textContent = 'agent is editing client.go';
    setStatus('working');

    setTimeout(() => {
      showAfterPane(true);
      runBtn.disabled = false;
      runBtn.textContent = 'show before';
      if (diffHint) diffHint.textContent = 'review the diff — flip before / after';
      setStatus('idle');
    }, prefersReducedMotion ? 60 : 1100);
  }

  if (runBtn && diffCard) {
    runBtn.addEventListener('click', () => {
      if (diffRan) {
        diffToggled = !diffToggled;
        if (diffToggled) {
          showBeforePane();
          runBtn.textContent = 'show after';
          if (diffHint) diffHint.textContent = 'showing the code before the edit';
        } else {
          showAfterPane();
          runBtn.textContent = 'show before';
          if (diffHint) diffHint.textContent = 'showing the code after the edit';
        }
      } else {
        runAgentEdit();
      }
    });

    if ('IntersectionObserver' in window && !prefersReducedMotion) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          runAgentEdit();
          io.disconnect();
        }
      }, { threshold: 0.45 });
      io.observe(diffCard);
    } else {
      runAgentEdit();
    }
  }

  /* ---------- install command copy ---------- */

  const copyBtn = $('#copy-install');
  const installCode = $('#install-code');

  if (copyBtn && installCode) {
    copyBtn.addEventListener('click', async () => {
      const text = installCode.textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
      } catch (_) {
        // fallback for non-secure contexts
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (_) { /* noop */ }
        ta.remove();
      }
      copyBtn.classList.add('is-copied');
      copyBtn.textContent = 'copied';
      setTimeout(() => {
        copyBtn.classList.remove('is-copied');
        copyBtn.textContent = 'copy';
      }, 1800);
    });
  }
})();
