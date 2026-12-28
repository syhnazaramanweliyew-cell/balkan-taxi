import { doc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

let unsubscribeOrder = null;

/**
 * Sürüji aktiw sargydy real-wagtda diňleýär
 */
function watchOrderForDriver(db, orderId) {
  // Öňki diňleýji bar bolsa, ýap
  if (unsubscribeOrder) {
    unsubscribeOrder();
    unsubscribeOrder = null;
  }

  const orderRef = doc(db, "orders", orderId);

  unsubscribeOrder = onSnapshot(orderRef, (snap) => {
    if (!snap.exists()) return;
    const data = snap.data();

    if (data.status === "cancelled" && data.cancelledBy === "client") {
      // 1. 15 sekuntlyk taýmeri ýa-da aktiw sargydy duruz
      if (typeof stopOfferTimer === "function") stopOfferTimer();
      if (typeof clearRouteLine === "function") clearRouteLine();

      // 2. Sürüji ekranynda bildiriş görkez
      showDriverCancelledAlert(orderId, data.cancelReason || "Sebäbi görkezilmedi");

      // 3. Diňleýjini ýap we sürüjini ýene "Boş / Onlaýn" ýagdaýyna geçir
      unsubscribeOrder();
      unsubscribeOrder = null;
      if (typeof setDriverBusy === "function") setDriverBusy(false);
    }
  }, (err) => {
    console.error("Sargydy diňlemekde ýalňyşlyk:", err);
  });
}

function showDriverCancelledAlert(orderId, reason) {
  // Gysga sesli duýduryş (Web Audio API — daşarky mp3 gerek däl)
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = 520;
    osc.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch (_) {}

  // Sürüji ekranyndaky bildiriş kartoçkasy
  let box = document.getElementById("driverCancelAlert");
  if (!box) {
    box = document.createElement("div");
    box.id = "driverCancelAlert";
    box.style.cssText = `
      position:fixed;left:12px;right:12px;top:64px;z-index:99;
      max-width:460px;margin:0 auto;padding:14px 16px;border-radius:14px;
      background:#1f1416;border:1.5px solid #ef4444;color:#fff;
      box-shadow:0 12px 30px rgba(0,0,0,.6);font:13.5px/1.4 system-ui,sans-serif;
    `;
    document.body.appendChild(box);
  }

  box.hidden = false;
  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:start;gap:10px">
      <div>
        <b style="color:#fca5a5;display:block;margin-bottom:3px">✕ Klient sargydy ýatyrdy</b>
        <div style="font-size:12.5px;opacity:.9">Sargyt: #${orderId.slice(-5)} · ${reason}</div>
      </div>
      <button type="button" onclick="this.closest('#driverCancelAlert').hidden=true"
        style="border:0;background:rgba(255,255,255,.12);color:#fff;border-radius:8px;padding:4px 9px;font-weight:700;cursor:pointer">
        OK
      </button>
    </div>
  `;
}
