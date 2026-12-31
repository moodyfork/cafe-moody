/* 카페무디 (Cafe Moody) — interactions */
(function () {
  'use strict';

  var header = document.getElementById('header');
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('nav');
  var body = document.body;

  /* ---------- sticky header state ---------- */
  var onScroll = function () {
    if (window.scrollY > 24) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- mobile navigation ---------- */
  var setNav = function (open) {
    body.classList.toggle('nav-open', open);
    if (toggle) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    }
  };

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setNav(!body.classList.contains('nav-open'));
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && body.classList.contains('nav-open')) {
        setNav(false);
        toggle.focus();
      }
    });

    // close the overlay if the viewport grows to desktop
    var mq = window.matchMedia('(min-width: 980px)');
    var onChange = function (ev) { if (ev.matches) setNav(false); };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  /* ---------- scroll reveal ---------- */
  var reveals = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!('IntersectionObserver' in window) || reduce) {
    for (var i = 0; i < reveals.length; i++) reveals[i].classList.add('in');
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    for (var j = 0; j < reveals.length; j++) io.observe(reveals[j]);
  }

  /* ---------- copy address ---------- */
  var copyBtn = document.getElementById('copyAddress');
  if (copyBtn) {
    var label = copyBtn.querySelector('span');
    var resetTimer = null;

    var fallbackCopy = function (text) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    };

    var flash = function (text, ok) {
      if (label) label.textContent = text;
      copyBtn.classList.toggle('copied', !!ok);
      clearTimeout(resetTimer);
      resetTimer = setTimeout(function () {
        if (label) label.textContent = '주소 복사';
        copyBtn.classList.remove('copied');
      }, 1800);
    };

    copyBtn.addEventListener('click', function () {
      var text = copyBtn.getAttribute('data-address') || '';
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(
          function () { flash('복사되었습니다', true); },
          function () { flash(fallbackCopy(text) ? '복사되었습니다' : '복사에 실패했습니다', true); }
        );
      } else {
        flash(fallbackCopy(text) ? '복사되었습니다' : '복사에 실패했습니다', true);
      }
    });
  }

  /* ---------- menu category tabs ---------- */
  var menuTabs = document.getElementById('menuTabs');
  if (menuTabs) {
    var tabs = Array.prototype.slice.call(menuTabs.querySelectorAll('[role="tab"]'));
    var tabPanels = tabs.map(function (tab) {
      return document.getElementById(tab.getAttribute('aria-controls'));
    });

    var selectTab = function (idx, focusTab) {
      tabs.forEach(function (tab, i) {
        var on = i === idx;
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
        if (tabPanels[i]) tabPanels[i].hidden = !on;
      });
      if (focusTab) {
        tabs[idx].focus();
        if (tabs[idx].scrollIntoView) {
          tabs[idx].scrollIntoView({ block: 'nearest', inline: 'center' });
        }
      }
    };

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectTab(i, false); });
      tab.addEventListener('keydown', function (e) {
        var next = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        if (next >= 0) {
          e.preventDefault();
          selectTab(next, true);
        }
      });
    });

    selectTab(0, false);
  }

  /* ---------- FAQ: open one at a time (optional, keeps page tidy) ---------- */
  var faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });
})();
