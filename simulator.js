/* =============================================
   MIEUX DONNER — Simulator Logic
   ============================================= */

// ===== STATE =====
const state = {
  amount: 100,
  taxRate: 66,
  frequency: 1,
  freqLabel: 'par an',
};

// ===== IMPACT MESSAGES =====
// Dynamic messages based on amount after tax reduction
const impactMessages = [
  { max: 10,   msg: (r) => `Pour ${r} €, vous offrez l'équivalent d'un repas chaud à quelqu'un dans le besoin.` },
  { max: 20,   msg: (r) => `Pour ${r} €, vous financez une semaine d'accès à l'eau potable pour une famille.` },
  { max: 40,   msg: (r) => `Pour ${r} €, vous permettez à un enfant de bénéficier de fournitures scolaires pour toute une année.` },
  { max: 70,   msg: (r) => `Pour ${r} €, vous aidez à financer des cours d'alphabétisation pour un adulte pendant un mois.` },
  { max: 120,  msg: (r) => `Pour ${r} €, vous contribuez à soigner un enfant atteint de malnutrition pendant deux semaines.` },
  { max: 200,  msg: (r) => `Pour ${r} €, vous co-financez un logement d'urgence pour une personne sans-abri pendant un mois.` },
  { max: 400,  msg: (r) => `Pour ${r} €, vous rendez possible la formation professionnelle d'une personne en insertion.` },
  { max: Infinity, msg: (r) => `Pour ${r} €, votre impact est considérable. Vous transformez durablement des vies.` },
];

const taxInfo = {
  66: 'Article 200 du CGI – Don à une association d\'intérêt général',
  75: 'Article 200 du CGI – Plafond 1 000 € puis 66 % au-delà (organisme d\'aide aux personnes)',
  60: 'Article 238 bis du CGI – Don d\'entreprise (IS)',
};

// ===== ELEMENTS =====
const els = {
  slider:        document.getElementById('amount'),
  numInput:      document.getElementById('amount-input'),
  resultReal:    document.getElementById('real-cost'),
  resultFreqLbl: document.getElementById('result-freq-label'),
  rDon:          document.getElementById('r-don'),
  rReduction:    document.getElementById('r-reduction'),
  rReel:         document.getElementById('r-reel'),
  barYour:       document.getElementById('bar-your'),
  barState:      document.getElementById('bar-state'),
  barYourLabel:  document.getElementById('bar-your-label'),
  barStateLabel: document.getElementById('bar-state-label'),
  impactMsg:     document.getElementById('impact-message'),
  annualSection: document.getElementById('annual-section'),
  annualDon:     document.getElementById('annual-don'),
  annualRed:     document.getElementById('annual-reduction'),
  annualReal:    document.getElementById('annual-real'),
  taxInfo:       document.getElementById('tax-info'),
  ctaDon:        document.getElementById('cta-don'),
  ctaReduction:  document.getElementById('cta-reduction'),
  ctaReal:       document.getElementById('cta-real'),
  ctaRate:       document.getElementById('cta-rate'),
  ctaBtn:        document.getElementById('cta-btn'),
};

// ===== FORMATTING =====
function fmt(n) {
  return n % 1 === 0
    ? n.toLocaleString('fr-FR') + ' €'
    : n.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 0 }) + ' €';
}

// ===== CALCULATION =====
function compute() {
  const { amount, taxRate, frequency, freqLabel } = state;

  const reduction = Math.round(amount * taxRate / 100);
  const realCost  = amount - reduction;

  // Annual amounts
  const annualDon       = amount * frequency;
  const annualReduction = Math.round(annualDon * taxRate / 100);
  const annualReal      = annualDon - annualReduction;

  // Bar widths (real cost %)
  const yourPct  = Math.max(2, Math.round(realCost / amount * 100));
  const statePct = 100 - yourPct;

  return { reduction, realCost, annualDon, annualReduction, annualReal, yourPct, statePct, freqLabel };
}

// ===== IMPACT MESSAGE =====
function getImpactMessage(realCost) {
  const r = fmt(realCost);
  const found = impactMessages.find(m => realCost <= m.max);
  return found ? found.msg(r) : impactMessages[impactMessages.length - 1].msg(r);
}

// ===== RENDER =====
function render() {
  const { reduction, realCost, annualDon, annualReduction, annualReal, yourPct, statePct, freqLabel } = compute();
  const { amount, frequency } = state;

  // Update slider gradient
  const sliderPct = ((state.amount - 1) / (2000 - 1)) * 100;
  els.slider.style.background = `linear-gradient(to right, var(--green-mid) 0%, var(--green-mid) ${sliderPct}%, rgba(26,58,42,0.12) ${sliderPct}%)`;

  // Animate main number
  els.resultReal.classList.remove('updated');
  void els.resultReal.offsetWidth; // reflow
  els.resultReal.classList.add('updated');
  els.resultReal.textContent = realCost.toLocaleString('fr-FR');

  // Frequency label
  els.resultFreqLbl.textContent = freqLabel;

  // Breakdown
  els.rDon.textContent       = fmt(amount);
  els.rReduction.textContent = fmt(reduction);
  els.rReel.textContent      = fmt(realCost);

  // Bar
  els.barYour.style.width  = yourPct + '%';
  els.barState.style.width = statePct + '%';
  els.barYourLabel.textContent  = fmt(realCost);
  els.barStateLabel.textContent = fmt(reduction);

  // Impact message
  els.impactMsg.textContent = getImpactMessage(realCost);

  // Annual section
  if (frequency === 12) {
    els.annualSection.style.display = 'block';
    els.annualDon.textContent       = fmt(annualDon);
    els.annualRed.textContent       = fmt(annualReduction);
    els.annualReal.textContent      = fmt(annualReal);
  } else {
    els.annualSection.style.display = 'none';
  }

  // CTA box
  const ctaAmount = frequency === 12 ? annualDon : amount;
  const ctaReduc  = frequency === 12 ? annualReduction : reduction;
  const ctaReal   = frequency === 12 ? annualReal : realCost;

  els.ctaDon.textContent       = fmt(ctaAmount);
  els.ctaReduction.textContent = '– ' + fmt(ctaReduc);
  els.ctaReal.textContent      = fmt(ctaReal);
  els.ctaRate.textContent      = state.taxRate;

  // Update CTA button link (dynamic)
  els.ctaBtn.href = buildDonationUrl(amount, frequency);
}

// ===== CTA URL BUILDER =====
// TODO: Replace with your actual donation platform URL and params
function buildDonationUrl(amount, frequency) {
  const baseUrl = 'https://don.mieux-donner.fr'; // ← À remplacer
  const params  = new URLSearchParams({
    montant:    amount,
    frequence:  frequency === 12 ? 'mensuel' : 'ponctuel',
    source:     'simulateur-fiscal',
    utm_source: 'simulateur',
    utm_medium: 'web',
  });
  return `${baseUrl}?${params.toString()}`;
}

// ===== EVENT LISTENERS =====

// Slider
els.slider.addEventListener('input', () => {
  const val = parseInt(els.slider.value, 10);
  state.amount = val;
  els.numInput.value = val;
  syncQuickButtons(val);
  render();
});

// Number input (direct typing)
els.numInput.addEventListener('input', () => {
  let val = parseInt(els.numInput.value, 10) || 1;
  val = Math.min(Math.max(val, 1), 10000);
  state.amount = val;
  els.slider.value = Math.min(val, 2000);
  syncQuickButtons(val);
  render();
});

els.numInput.addEventListener('blur', () => {
  if (!els.numInput.value || els.numInput.value < 1) {
    els.numInput.value = 1;
    state.amount = 1;
    render();
  }
});

// Quick amounts
document.querySelectorAll('.quick-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const amt = parseInt(btn.dataset.amount, 10);
    state.amount = amt;
    els.slider.value = Math.min(amt, 2000);
    els.numInput.value = amt;
    syncQuickButtons(amt);
    render();
  });
});

function syncQuickButtons(amount) {
  document.querySelectorAll('.quick-btn').forEach(btn => {
    const isActive = parseInt(btn.dataset.amount, 10) === amount;
    btn.classList.toggle('active', isActive);
  });
}

// Tax rate buttons
document.querySelectorAll('.tax-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tax-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.taxRate = parseInt(btn.dataset.rate, 10);
    els.taxInfo.textContent = taxInfo[state.taxRate] || '';
    render();
  });
});

// Frequency toggle
document.querySelectorAll('.freq-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.freq-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.frequency = parseInt(btn.dataset.freq, 10);
    state.freqLabel = btn.dataset.label;
    render();
  });
});

// ===== SHARE FUNCTIONS =====
function shareSimulator(platform) {
  const url   = encodeURIComponent(window.location.href);
  const text  = encodeURIComponent('🌱 Saviez-vous que votre don ne vous coûte que 34 % de sa valeur réelle ? Simulez votre réduction fiscale :');

  let shareUrl;
  if (platform === 'twitter') {
    shareUrl = `https://twitter.com/intent/tweet?text=${text}&url=${url}`;
  } else if (platform === 'linkedin') {
    shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
  }
  if (shareUrl) window.open(shareUrl, '_blank', 'width=600,height=500');
}

function copyLink() {
  navigator.clipboard.writeText(window.location.href)
    .then(() => showToast('Lien copié ! 🎉'))
    .catch(() => showToast('Impossible de copier le lien.'));
}

// ===== TOAST NOTIFICATION =====
function showToast(message) {
  // Remove existing toast
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add('show'));
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 2800);
}

// ===== SMOOTH SCROLL for anchor links =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ===== INIT =====
render();
