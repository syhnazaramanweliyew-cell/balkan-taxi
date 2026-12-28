import { doc, updateDoc, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

let activeUnsub = null;

export async function cancelOrderInFirestore(db, orderId, reason = "Klient ýatyrdy") {
  if (!db || !orderId) return;
  await updateDoc(doc(db, "orders", orderId), {
    status: "cancelled",
    cancelledBy: "client",
    cancelReason: reason,
    cancelledAt: serverTimestamp()
  });
}

export function listenOrderCancellation(db, orderId, onCancelled) {
  if (activeUnsub) { activeUnsub(); activeUnsub = null; }
  if (!db || !orderId) return;

  activeUnsub = onSnapshot(doc(db, "orders", orderId), snap => {
    if (!snap.exists()) return;
    const d = snap.data();
    if (d.status === "cancelled" && d.cancelledBy === "client") {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.value = 520;
        osc.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } catch (_) {}
      if (typeof onCancelled === "function") onCancelled(d);
      if (activeUnsub) { activeUnsub(); activeUnsub = null; }
    }
  });
}
