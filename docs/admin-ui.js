/* เสริมหน้า Admin ด้านการแสดงผลเท่านั้น: ใส่ data-label ให้ตารางรายการ เพื่อแสดงเป็นการ์ดบนมือถือ
   ไม่แตะข้อมูล/เหตุการณ์/การเรียก API ใดๆ ของ admin.js */
(function () {
  function decorate(root) {
    var tables = (root || document).querySelectorAll('table.t:not([data-ui])');
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      t.setAttribute('data-ui', '1');
      var ths = t.querySelectorAll('thead th');
      if (ths.length < 5 || (ths[0].textContent || '').trim() === '#') continue; // ตารางเล็ก/ตารางฟอร์ม ใช้เลื่อนแนวนอนตามเดิม
      var labels = [];
      for (var k = 0; k < ths.length; k++) labels.push((ths[k].textContent || '').trim());
      if (t.querySelector('tbody input, tbody select, tbody textarea, tbody table, tbody button')) { t.classList.add('scrollt'); continue; } // ตารางที่มีช่องกรอก/ปุ่มในเซลล์ คงเลื่อนแนวนอนตามเดิม
      var rows = t.querySelectorAll('tbody tr');
      for (var r = 0; r < rows.length; r++) {
        var cells = rows[r].children;
        for (var c = 0; c < cells.length; c++) {
          if (cells[c].hasAttribute('colspan')) continue;
          cells[c].setAttribute('data-label', labels[c] || '');
        }
      }
      t.classList.add('stack');
    }
  }
  /* ---- เมนูด้านข้าง: ย่อ/ขยาย (จอกว้าง) และลิ้นชัก (แท็บเล็ต/มือถือ) ---- */
  var KEY = 'rm_admin_nav_collapsed';
  var mq = window.matchMedia ? window.matchMedia('(min-width: 1024px)') : { matches: true };
  var btn, scrim;
  function isDesktop() { return !!mq.matches; }
  function load() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function save(v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { /* ไม่เก็บค่าก็ใช้งานได้ */ } }
  function sync() {
    var open = isDesktop() ? !document.body.classList.contains('nav-collapsed') : document.body.classList.contains('nav-open');
    if (btn) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.title = open ? 'ซ่อนเมนู' : 'แสดงเมนู';
      btn.setAttribute('aria-label', btn.title);
    }
  }
  function closeDrawer() { document.body.classList.remove('nav-open'); sync(); }
  function toggle() {
    if (isDesktop()) {
      var c = !document.body.classList.contains('nav-collapsed');
      document.body.classList.toggle('nav-collapsed', c); save(c);
    } else {
      document.body.classList.toggle('nav-open');
    }
    sync();
  }
  function measure() {
    var tb = document.querySelector('.topbar');
    if (tb) document.documentElement.style.setProperty('--tb', tb.offsetHeight + 'px');
  }
  function labelTabs() {
    var tabs = document.querySelectorAll('#tabs .tab');
    for (var i = 0; i < tabs.length; i++) if (!tabs[i].title) tabs[i].title = (tabs[i].textContent || '').trim();
  }
  function buildNav() {
    var host = document.querySelector('.topbar .in');
    if (!host || document.getElementById('navToggle')) return;
    btn = document.createElement('button');
    btn.id = 'navToggle'; btn.type = 'button'; btn.className = 'navtoggle';
    btn.setAttribute('aria-controls', 'tabs');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
    btn.addEventListener('click', toggle);
    host.insertBefore(btn, host.firstChild);
    scrim = document.createElement('div');
    scrim.className = 'navscrim'; scrim.addEventListener('click', closeDrawer);
    document.body.appendChild(scrim);
    var tabsEl = document.getElementById('tabs');
    if (tabsEl) { tabsEl.setAttribute('role', 'navigation'); tabsEl.setAttribute('aria-label', 'เมนูหลัก'); tabsEl.addEventListener('click', function (e) { if (!isDesktop() && e.target.closest && e.target.closest('.tab')) closeDrawer(); }); }
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { closeDrawer(); btn.focus(); } });
    document.body.classList.toggle('nav-collapsed', load());
    var onMode = function () { document.body.classList.remove('nav-open'); measure(); sync(); };
    if (mq.addEventListener) mq.addEventListener('change', onMode); else if (mq.addListener) mq.addListener(onMode);
    window.addEventListener('resize', measure);
    if (window.ResizeObserver) new ResizeObserver(measure).observe(document.querySelector('.topbar'));
    measure(); sync();
  }
  function start() {
    var host = document.getElementById('app');
    if (!host || !window.MutationObserver) return;
    buildNav(); decorate(document); labelTabs();
    new MutationObserver(function () { decorate(document); labelTabs(); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
