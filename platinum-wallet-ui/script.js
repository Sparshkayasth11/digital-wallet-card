const cardsConfig = {
  platinum: {
    name: "Platinum",
    badge: "AEROSPACE TITANIUM",
    label: "Platinum Metal",
    receiptItem: "Platinum metal card",
    priceText: "$199",
    amount: "$199.00",
    cta: "Choose Platinum"
  },
  silver: {
    name: "Silver",
    badge: "BRUSHED ALLOY",
    label: "Silver Metal",
    receiptItem: "Silver metal card",
    priceText: "$99",
    amount: "$99.00",
    cta: "Choose Silver"
  },
  gold: {
    name: "Gold",
    badge: "24K PVD FINISH",
    label: "Gold Metal",
    receiptItem: "Gold metal card",
    priceText: "$349",
    amount: "$349.00",
    cta: "Choose Gold"
  }
};

const tierOrder = ["platinum", "silver", "gold"];
let selectedTier = "platinum";
let currentScreen = "tierView";
let soundEnabled = true;

const views = {
  tierView: document.getElementById("tierView"),
  confirmView: document.getElementById("confirmView"),
  placedView: document.getElementById("placedView"),
  receiptView: document.getElementById("receiptView")
};

const headerBackBtn = document.getElementById("headerBackBtn");
const tierPillsWrap = document.getElementById("tierPills");
const showcaseCard = document.getElementById("showcaseCard");
const confirmCard = document.getElementById("confirmCard");
const posTapCard = document.getElementById("posTapCard");
const posStatusText = document.getElementById("posStatusText");
const placedDetails = document.getElementById("placedDetails");
const thermalPaper = document.getElementById("thermalPaper");
const paidStamp = document.getElementById("paidStamp");
const machineLcd = document.getElementById("machineLcd");
const printerLed = document.getElementById("printerLed");
const soundToggleBtn = document.getElementById("soundToggleBtn");

// Subtle Web Audio Mechanical Sounds
function playPrinterSound() {
  if (!soundEnabled) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    for (let i = 0; i < 10; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = 320 + (i % 2) * 90;
      gain.gain.setValueAtTime(0.03, ctx.currentTime + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.08);
      osc.stop(ctx.currentTime + i * 0.08 + 0.055);
    }
  } catch (e) {}
}

function playStampSound() {
  if (!soundEnabled) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(48, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch (e) {}
}

soundToggleBtn.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundToggleBtn.textContent = soundEnabled ? "🔊" : "🔇";
});

function switchScreen(targetId) {
  Object.values(views).forEach((v) => v.classList.remove("active"));
  views[targetId].classList.add("active");
  currentScreen = targetId;

  const showBack = targetId === "confirmView" || targetId === "receiptView";
  headerBackBtn.classList.toggle("visible", showBack);
  tierPillsWrap.style.visibility = targetId === "tierView" ? "visible" : "hidden";
}

function applyTier(tierKey) {
  selectedTier = tierKey;
  const info = cardsConfig[tierKey];

  document.querySelectorAll(".tier-pill").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tier === tierKey);
  });

  document.getElementById("editionBadge").textContent = info.badge;
  document.getElementById("tierTitle").textContent = info.name;
  document.getElementById("tierFee").innerHTML = `${info.priceText}<span>/year</span>`;
  document.getElementById("chooseTierBtn").textContent = info.cta;

  showcaseCard.className = `metal-card portrait ${tierKey}`;
  confirmCard.className = `metal-card landscape ${tierKey}`;
  posTapCard.className = `tap-mini-card ${tierKey}`;
}

document.querySelectorAll(".tier-pill").forEach((btn) => {
  btn.addEventListener("click", () => applyTier(btn.dataset.tier));
});

// 3D Tilt on Card Hover
showcaseCard.addEventListener("mousemove", (e) => {
  const rect = showcaseCard.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width - 0.5;
  const y = (e.clientY - rect.top) / rect.height - 0.5;
  showcaseCard.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 22}deg)`;
});

showcaseCard.addEventListener("mouseleave", () => {
  showcaseCard.style.transform = "rotateY(0deg) rotateX(0deg)";
});

// Click or Swipe Card to Switch Tiers
let touchStartX = 0;
let suppressNextCardClick = false;
let cardClickSuppressionTimer;
showcaseCard.addEventListener("touchstart", (e) => {
  touchStartX = e.changedTouches[0].screenX;
});

showcaseCard.addEventListener("touchend", (e) => {
  const diff = e.changedTouches[0].screenX - touchStartX;
  if (Math.abs(diff) > 35) {
    clearTimeout(cardClickSuppressionTimer);
    suppressNextCardClick = true;
    cardClickSuppressionTimer = setTimeout(() => {
      suppressNextCardClick = false;
    }, 500);
    const dir = diff < 0 ? 1 : -1;
    const nextIdx = (tierOrder.indexOf(selectedTier) + dir + tierOrder.length) % tierOrder.length;
    applyTier(tierOrder[nextIdx]);
  }
});

showcaseCard.addEventListener("click", () => {
  if (suppressNextCardClick) {
    suppressNextCardClick = false;
    clearTimeout(cardClickSuppressionTimer);
    return;
  }

  const nextIndex = (tierOrder.indexOf(selectedTier) + 1) % tierOrder.length;
  showcaseCard.style.transform = "scale(0.95)";
  setTimeout(() => {
    applyTier(tierOrder[nextIndex]);
    showcaseCard.style.transform = "scale(1)";
  }, 110);
});

// Step 1 -> Step 2
document.getElementById("chooseTierBtn").addEventListener("click", () => {
  const info = cardsConfig[selectedTier];
  document.getElementById("sumCardName").textContent = info.label;
  document.getElementById("sumAnnualFee").textContent = info.amount;
  document.getElementById("sumTotal").textContent = info.amount;
  document.getElementById("payOrderBtn").textContent = `Order ${info.amount}`;
  switchScreen("confirmView");
});

headerBackBtn.addEventListener("click", () => {
  if (currentScreen === "confirmView") switchScreen("tierView");
  else if (currentScreen === "receiptView") switchScreen("placedView");
});

// Step 2 -> Step 3 (POS Tap)
document.getElementById("payOrderBtn").addEventListener("click", () => {
  const info = cardsConfig[selectedTier];
  document.getElementById("placedPaid").textContent = info.amount;

  placedDetails.classList.remove("show");
  posTapCard.classList.remove("tapped");
  posStatusText.textContent = "HOLD NEAR READER";

  switchScreen("placedView");

  setTimeout(() => {
    posTapCard.classList.add("tapped");
    posStatusText.textContent = "APPROVED ✓";
  }, 240);

  setTimeout(() => {
    placedDetails.classList.add("show");
  }, 820);
});

// Billing Machine Print Animation
function triggerReceiptPrint() {
  thermalPaper.classList.remove("printed");
  paidStamp.classList.remove("stamped");
  machineLcd.textContent = "FEEDING PAPER...";
  printerLed.classList.add("active");

  setTimeout(() => {
    machineLcd.textContent = "PRINTING RECEIPT...";
    thermalPaper.classList.add("printed");
    playPrinterSound();
  }, 150);

  setTimeout(() => {
    machineLcd.textContent = "PRINT COMPLETE";
    printerLed.classList.remove("active");
    paidStamp.classList.add("stamped");
    playStampSound();
  }, 1250);
}

document.getElementById("viewReceiptBtn").addEventListener("click", () => {
  const info = cardsConfig[selectedTier];
  document.getElementById("rcptItemLabel").textContent = info.receiptItem;
  document.getElementById("rcptItemPrice").textContent = info.amount;
  document.getElementById("rcptTotal").textContent = info.amount;
  document.getElementById("rcptTxId").textContent = "TXN #" + Math.floor(10000 + Math.random() * 90000);

  switchScreen("receiptView");
  triggerReceiptPrint();
});

document.getElementById("printAgainBtn").addEventListener("click", triggerReceiptPrint);

function resetToStart() {
  applyTier("platinum");
  switchScreen("tierView");
}

document.getElementById("doneFromPlacedBtn").addEventListener("click", resetToStart);
document.getElementById("doneFromReceiptBtn").addEventListener("click", resetToStart);

applyTier("platinum");