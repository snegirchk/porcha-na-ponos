const form = document.getElementById('curse-form');
const reasonSelect = document.getElementById('reason-select');
const customReasonWrap = document.getElementById('custom-reason-wrap');
const customReasonInput = document.getElementById('custom-reason');
const powerSlider = document.getElementById('power-slider');
const powerLabel = document.getElementById('power-label');

const ritualOverlay = document.getElementById('ritual-overlay');
const ritualStepText = document.getElementById('ritual-step-text');
const ritualProgressBar = document.getElementById('ritual-progress-bar');

const resultSection = document.getElementById('result-section');
const certVictim = document.getElementById('cert-victim');
const certReason = document.getElementById('cert-reason');
const certPowerLabel = document.getElementById('cert-power-label');
const certPowerFill = document.getElementById('cert-power-fill');
const certProphecy = document.getElementById('cert-prophecy');
const certActivation = document.getElementById('cert-activation');
const certDuration = document.getElementById('cert-duration');
const certDate = document.getElementById('cert-date');
const certNumber = document.getElementById('cert-number');

const curseLogEl = document.getElementById('curse-log');
const copyBtn = document.getElementById('copy-btn');
const printBtn = document.getElementById('print-btn');
const againBtn = document.getElementById('again-btn');

const RITUAL_STEPS = [
  'Замешиваем анти-удачу...',
  'Призываем дух непропечённой шаурмы...',
  'Настраиваем биотуалет судьбы...',
  'Согласуем расписание с кишечником...',
  'Заряжаем проклятие на 100% лактозы...',
  'Печатаем сертификат горячим воском...'
];

const PROPHECIES = [
  '{name} доверится "ещё одному" суши-ролику, и это будет роковой ошибкой.',
  'Ровно посреди важной встречи {name} почувствует зов предков.',
  'Лифт застрянет между этажами именно тогда, когда {name} меньше всего этого ждёт.',
  'Единственная кабинка в округе окажется занята — а очередь длинная.',
  '{name} вспомнит про этот сайт слишком поздно.',
  'Общественный туалет станет вторым домом для {name} на ближайшие часы.',
  'Соседи {name} узнают о его страданиях по звуку через стену.',
  '{name} пожалеет о втором приступе экономии на туалетной бумаге.',
  'Урчание в животе {name} услышат даже на видеозвонке с выключенным микрофоном.',
  'Судьба напомнит {name}, что за "{reason}" всегда приходится платить.'
];

const POWER_TIERS = [
  { max: 20, label: 'лёгкое бурчание в животе' },
  { max: 40, label: 'подозрительное урчание' },
  { max: 60, label: 'медвежья болезнь' },
  { max: 80, label: 'срочная эвакуация' },
  { max: 100, label: 'апокалипсис в кишечнике' }
];

const FAKE_SEED_LOG = [
  { name: 'Толик', reason: 'съел чужой обед', time: '2 дня назад' },
  { name: 'Марина Ю.', reason: 'заняла парковочное место', time: '18 часов назад' },
  { name: 'Директор ДимДимыч', reason: 'курил в офисе', time: '6 часов назад' },
  { name: 'Сосед сверху', reason: 'не смыл в туалете', time: '40 минут назад' }
];

function powerTierLabel(power) {
  return POWER_TIERS.find(t => power <= t.max)?.label ?? POWER_TIERS[POWER_TIERS.length - 1].label;
}

function getCurseLog() {
  try {
    return JSON.parse(localStorage.getItem('curseLog')) ?? [];
  } catch {
    return [];
  }
}

function saveCurseLog(log) {
  localStorage.setItem('curseLog', JSON.stringify(log.slice(0, 20)));
}

function renderCurseLog() {
  let log = getCurseLog();
  if (log.length === 0) {
    log = FAKE_SEED_LOG;
    saveCurseLog(log);
  }
  curseLogEl.innerHTML = log.map(entry => `
    <li><b>${escapeHtml(entry.name)}</b> проклят(а) за «${escapeHtml(entry.reason)}»<span class="time">${escapeHtml(entry.time)}</span></li>
  `).join('');
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function addToCurseLog(name, reason) {
  const log = getCurseLog();
  log.unshift({ name, reason, time: 'только что' });
  saveCurseLog(log);
  renderCurseLog();
}

powerSlider.addEventListener('input', () => {
  powerLabel.textContent = `${powerSlider.value}%`;
});

reasonSelect.addEventListener('change', () => {
  const isCustom = reasonSelect.value === 'custom';
  customReasonWrap.hidden = !isCustom;
  customReasonInput.required = isCustom;
});

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function playCurseSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(45, ctx.currentTime + 0.9);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.9);
  } catch {
    /* audio not available, silently skip */
  }
}

function spawnEmojiRain() {
  const container = document.getElementById('emoji-rain');
  const emojis = ['🧻', '💩', '🚽', '✨', '🐸'];
  for (let i = 0; i < 24; i++) {
    const el = document.createElement('div');
    el.className = 'falling-emoji';
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.left = `${Math.random() * 100}%`;
    el.style.animationDuration = `${2.5 + Math.random() * 2.5}s`;
    el.style.fontSize = `${1 + Math.random() * 1.4}rem`;
    container.appendChild(el);
    setTimeout(() => el.remove(), 5500);
  }
}

async function runRitual() {
  ritualOverlay.classList.remove('hidden');
  const stepPct = 100 / RITUAL_STEPS.length;
  for (let i = 0; i < RITUAL_STEPS.length; i++) {
    ritualStepText.textContent = RITUAL_STEPS[i];
    ritualProgressBar.style.width = `${Math.round(stepPct * (i + 1))}%`;
    document.body.classList.add('shake');
    await sleep(550);
    document.body.classList.remove('shake');
    await sleep(230);
  }
  ritualOverlay.classList.add('hidden');
  ritualProgressBar.style.width = '0%';
}

function buildCertificate(name, reason, power) {
  const tierLabel = powerTierLabel(power);
  const prophecyTemplate = PROPHECIES[Math.floor(Math.random() * PROPHECIES.length)];
  const prophecy = prophecyTemplate.replace(/{name}/g, name).replace(/{reason}/g, reason);

  const activationHours = Math.max(1, Math.round((101 - power) / 8) + Math.floor(Math.random() * 3));
  const durationHours = Math.max(1, Math.round(power / 15) + Math.floor(Math.random() * 2));
  const now = new Date();

  certVictim.textContent = name;
  certReason.textContent = reason;
  certPowerLabel.textContent = `Сила: ${power}% — ${tierLabel}`;
  certPowerFill.style.width = `${power}%`;
  certProphecy.textContent = `«${prophecy}»`;
  certActivation.textContent = `через ~${activationHours} ч.`;
  certDuration.textContent = `~${durationHours} ч. мучений`;
  certDate.textContent = now.toLocaleString('ru-RU', { dateStyle: 'medium', timeStyle: 'short' });
  certNumber.textContent = String(Math.floor(1000 + Math.random() * 8999));

  return { name, reason, power, tierLabel, prophecy, activationHours, durationHours, date: certDate.textContent };
}

function certificateAsText(data) {
  return [
    '🔮 СЕРТИФИКАТ НАЛОЖЕНИЯ ПОРЧИ 🔮',
    `Жертва: ${data.name}`,
    `Причина: ${data.reason}`,
    `Сила: ${data.power}% (${data.tierLabel})`,
    `Пророчество: ${data.prophecy}`,
    `Активация: через ~${data.activationHours} ч.`,
    `Продолжительность: ~${data.durationHours} ч.`,
    `Наложено: ${data.date}`,
    '',
    'Наслано на сайте «Порча на Понос» 💩'
  ].join('\n');
}

let lastCertData = null;

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = document.getElementById('victim-name').value.trim();
  const reasonRaw = reasonSelect.value === 'custom'
    ? customReasonInput.value.trim()
    : reasonSelect.options[reasonSelect.selectedIndex]?.value || '';
  const reason = reasonRaw || 'без объяснения причин, просто заслужил(а)';
  const power = Number(powerSlider.value);

  if (!name) return;

  await runRitual();
  playCurseSound();
  spawnEmojiRain();

  lastCertData = buildCertificate(name, reason, power);
  addToCurseLog(name, reason);

  resultSection.classList.remove('hidden');
  resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

copyBtn.addEventListener('click', async () => {
  if (!lastCertData) return;
  const text = certificateAsText(lastCertData);
  try {
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = '✅ Скопировано!';
  } catch {
    copyBtn.textContent = '⚠️ Не удалось скопировать';
  }
  setTimeout(() => { copyBtn.textContent = '📋 Скопировать сертификат'; }, 2000);
});

printBtn.addEventListener('click', () => window.print());

againBtn.addEventListener('click', () => {
  resultSection.classList.add('hidden');
  form.reset();
  powerLabel.textContent = '50%';
  customReasonWrap.hidden = true;
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

renderCurseLog();
