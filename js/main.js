/**
 * 好车主 充电服务 — 主逻辑
 * 产险组件规范 5.1 / 375px渲染
 */

function showToast(msg) {
  var t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(function () { t.classList.remove('show'); }, 1800);
}

/* ========== 充电详情页 ========== */

function switchQuickTab(el) {
  var items = document.querySelectorAll('.quick-item');
  items.forEach(function (i) { i.classList.remove('active'); });
  el.classList.add('active');
}

/* 模拟数据实时更新 */
(function () {
  var progressFill = document.getElementById('progressFill');
  var batteryPercent = document.getElementById('batteryPercent');
  var chargeTime = document.getElementById('chargeTime');
  var chargeAmount = document.getElementById('chargeAmount');
  var remainTime = document.getElementById('remainTime');
  var remainSub = document.getElementById('remainSub');
  var dataTime = document.getElementById('dataTime');

  if (!progressFill) return; // 不是详情页

  var startPercent = 78;
  var startMin = 83; // 1h23m
  var startKwh = 28.5;
  var startRemain = 18;

  function update() {
    startPercent += 0.5;
    if (startPercent >= 100) startPercent = 100;
    startMin++;
    startKwh = (startKwh + 0.1).toFixed(1);
    startRemain = Math.max(0, startRemain - 0.5);

    if (progressFill) progressFill.style.width = startPercent + '%';
    if (batteryPercent) batteryPercent.textContent = Math.floor(startPercent) + '%';

    var h = Math.floor(startMin / 60);
    var m = startMin % 60;
    if (chargeTime) chargeTime.textContent = h + 'h' + (m < 10 ? '0' : '') + m + 'm';

    if (chargeAmount) chargeAmount.textContent = startKwh + 'kWh';

    var rm = Math.ceil(startRemain);
    if (remainTime) {
      if (rm <= 0) {
        remainTime.innerHTML = '<span class="u">即将完成</span>';
      } else {
        remainTime.innerHTML = rm + '<span class="u"> min</span>';
      }
    }
    if (remainSub) {
      if (rm <= 0) {
        remainSub.textContent = '充电即将完成';
      } else {
        remainSub.textContent = '预计剩余 ' + rm + ' 分钟';
      }
    }

    var now = new Date();
    if (dataTime) {
      dataTime.textContent = '更新于 ' +
        String(now.getHours()).padStart(2, '0') + ':' +
        String(now.getMinutes()).padStart(2, '0');
    }
  }

  setInterval(update, 3000);
})();

/* 停止充电 → 跳转结算页 */
function handleStopCharging() {
  showToast('正在停止充电...');
  setTimeout(function () {
    window.location.href = 'settlement.html';
  }, 800);
}

/* ========== 充电结算页 ========== */

var pointsEnabled = false;
var originalPrice = 46.74;

function togglePoints() {
  var cb = document.getElementById('pointsSwitch');
  pointsEnabled = cb ? cb.checked : false;
  updatePrice();
}

function updatePrice() {
  var finalPrice = document.getElementById('finalPrice');
  var pointsDesc = document.getElementById('pointsDesc');
  if (!finalPrice) return;

  var price = pointsEnabled ? (originalPrice - 2.58).toFixed(2) : originalPrice.toFixed(2);
  finalPrice.textContent = price;

  if (pointsDesc) {
    pointsDesc.textContent = pointsEnabled ? '已抵扣 ¥2.58' : '抵 ¥2.58';
  }
}

function handlePayment() {
  var modal = document.getElementById('payModal');
  if (!modal) return;

  var finalPrice = document.getElementById('finalPrice');
  var modalSubtotal = document.getElementById('modalSubtotal');
  var modalPoints = document.getElementById('modalPoints');
  var modalTotal = document.getElementById('modalTotal');

  var price = finalPrice ? finalPrice.textContent : '46.74';
  var subtotal = originalPrice.toFixed(2);
  var discount = pointsEnabled ? '-¥2.58' : '-¥0.00';
  var total = pointsEnabled ? (originalPrice - 2.58).toFixed(2) : originalPrice.toFixed(2);

  if (modalSubtotal) modalSubtotal.textContent = '¥' + subtotal;
  if (modalPoints) modalPoints.textContent = discount;
  if (modalTotal) modalTotal.textContent = '¥' + total;

  modal.classList.add('show');
}

function closeModal() {
  var modal = document.getElementById('payModal');
  if (modal) modal.classList.remove('show');
}

function confirmPayment() {
  closeModal();
  var btn = document.getElementById('payBtn');
  if (btn) {
    btn.textContent = '支付中...';
    btn.disabled = true;
  }

  setTimeout(function () {
    showToast('支付成功！感谢使用好车主充电服务');
    if (btn) {
      btn.textContent = '查看订单';
      btn.disabled = false;
      btn.onclick = function () { showToast('正在打开订单详情...'); };
    }
  }, 2000);
}
