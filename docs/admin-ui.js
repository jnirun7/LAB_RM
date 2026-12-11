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
  function revealActiveTab() {
    var tabs = document.getElementById('tabs'), on = tabs && tabs.querySelector('.tab.on');
    if (!on || tabs.scrollWidth <= tabs.clientWidth) return;
    tabs.scrollLeft = on.offsetLeft - (tabs.clientWidth - on.offsetWidth) / 2;
  }
  function start() {
    var host = document.getElementById('app');
    if (!host || !window.MutationObserver) return;
    decorate(document); revealActiveTab();
    new MutationObserver(function () { decorate(document); revealActiveTab(); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
