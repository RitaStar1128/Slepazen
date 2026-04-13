let mode = 'toWake';
let baseTime = '23:00';
let animKey = 0;

// DOM Elements
let btnWake, btnSleep, slider, modeLabel, modeDesc, timeInput, resultsTitle, missionList, modal, modalBackdrop, modalClose;

function init() {
  btnWake = document.getElementById('mode-wake');
  btnSleep = document.getElementById('mode-sleep');
  slider = document.getElementById('toggle-slider');
  modeLabel = document.getElementById('mode-label');
  modeDesc = document.getElementById('mode-desc');
  timeInput = document.getElementById('base-time');
  resultsTitle = document.getElementById('results-title');
  missionList = document.getElementById('mission-list');
  
  modal = document.getElementById('mission-modal');
  modalBackdrop = document.getElementById('modal-backdrop');
  modalClose = document.getElementById('modal-close');

  timeInput.value = baseTime;
  
  btnWake.addEventListener('click', () => setMode('toWake'));
  btnSleep.addEventListener('click', () => setMode('toSleep'));
  
  timeInput.addEventListener('change', (e) => {
    baseTime = e.target.value;
    updateUI(true);
  });

  modalBackdrop.addEventListener('click', closeModal);
  modalClose.addEventListener('click', closeModal);

  updateUI(true);
}

function setMode(newMode) {
  if (mode === newMode) return;
  mode = newMode;
  animKey++;
  if (mode === 'toWake') baseTime = '23:00';
  if (mode === 'toSleep') baseTime = '07:00';
  
  timeInput.value = baseTime;
  
  // Animation reset
  modeLabel.classList.remove('fade-switch-enter');
  modeDesc.classList.remove('fade-switch-enter');
  resultsTitle.classList.remove('fade-switch-enter');
  
  void modeLabel.offsetWidth; // trigger reflow
  
  modeLabel.classList.add('fade-switch-enter');
  modeDesc.classList.add('fade-switch-enter');
  resultsTitle.classList.add('fade-switch-enter');

  updateUI(true);
}

function calculateCycles() {
  if (!baseTime) return [];
  const [hours, minutes] = baseTime.split(':').map(Number);
  const dateObj = new Date();
  dateObj.setHours(hours, minutes, 0, 0);

  let calculated = CYCLES.map(cycle => {
    const totalMins = FALL_ASLEEP_MINS + CYCLE_MINS * cycle.n;
    const timeDiff = mode === 'toWake' ? totalMins : -totalMins;
    const targetDate = new Date(dateObj.getTime() + timeDiff * 60000);
    
    const h = String(targetDate.getHours()).padStart(2, '0');
    const m = String(targetDate.getMinutes()).padStart(2, '0');
    
    return { 
      ...cycle, 
      totalMins, 
      time: `${h}:${m}`, 
      totalHours: (totalMins / 60).toFixed(1) 
    };
  });

  calculated.sort((a, b) => a.n - b.n);
  return calculated;
}

function updateUI(recreateList = false) {
  // Update toggle state
  if (mode === 'toWake') {
    slider.style.transform = 'translateX(0)';
    btnWake.classList.add('active');
    btnSleep.classList.remove('active');
    modeLabel.innerHTML = `<i data-lucide="moon" class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-200/60"></i> <span class="text-sky-200/60">Current Bedtime</span>`;
    modeDesc.innerText = "この時間から寝た場合の、最適な起床時間のプランを算出します";
    resultsTitle.innerText = "AVAILABLE WAKE PLANS";
  } else {
    slider.style.transform = 'translateX(100%)';
    btnSleep.classList.add('active');
    btnWake.classList.remove('active');
    modeLabel.innerHTML = `<i data-lucide="sun" class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-200/60"></i> <span class="text-sky-200/60">Target Wake-up</span>`;
    modeDesc.innerText = "この時間に起きるための、現実的な就寝時間のプランを算出します";
    resultsTitle.innerText = "AVAILABLE SLEEP PLANS";
  }

  // Calculate and render results
  const results = calculateCycles();
  
  if (recreateList) {
    missionList.innerHTML = '';
    results.forEach((res, index) => {
      const isOptimal = res.optimal;
      const glowClass = isOptimal ? 'optimal-card' : '';
      const iconColors = isOptimal ? 'bg-sky-500/20 text-sky-200' : 'bg-slate-800/50 text-slate-400';
      const labelColors = isOptimal ? 'text-sky-100' : 'text-slate-300';
      const timeColors = isOptimal ? 'text-white' : 'text-slate-300';
      const diffColors = getDifficultyColor(res.difficulty, isOptimal);
      const diffText = isOptimal ? 'Optimal' : `Difficulty: ${res.difficulty}`;
      const sw = isOptimal ? '2' : '1.25';

      const div = document.createElement('div');
      div.className = `glass-card interactive-card list-animate-enter p-4 sm:p-5 flex flex-row items-center justify-between gap-2 ${glowClass}`;
      div.style.animationDelay = `${index * 80}ms`;
      div.onclick = () => openModal(res.n); // We pass ID to open Modal

      div.innerHTML = `
        <div class="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
          <div class="p-2.5 sm:p-3 rounded-full flex-shrink-0 transition-colors duration-300 ${iconColors}">
            <i data-lucide="${res.iconName}" class="w-[18px] h-[18px] sm:w-5 sm:h-5 ${res.iconClass}" stroke-width="${sw}"></i>
          </div>
          <div class="flex flex-col gap-1 min-w-0 overflow-hidden">
            <div class="flex items-center gap-2 flex-wrap sm:flex-nowrap">
              <span class="text-sm sm:text-base tracking-widest whitespace-nowrap transition-colors duration-300 ${labelColors}">
                ${res.label}
              </span>
              <span class="px-2 py-0.5 rounded-full border border-slate-700 bg-slate-800/50 text-[10px] text-slate-300 font-serif whitespace-nowrap">
                ${res.tag}
              </span>
              <span class="text-[10px] sm:text-xs text-slate-500 font-en tracking-widest whitespace-nowrap">
                CYC.0${res.n}
              </span>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-3 sm:gap-5 flex-shrink-0 pl-2">
          <div class="flex flex-col items-end gap-0.5">
            <span class="text-[9px] sm:text-[10px] font-en tracking-widest uppercase mb-0.5 ${diffColors}">
              ${diffText}
            </span>
            <div class="text-2xl sm:text-3xl font-en font-light tracking-wider transition-colors duration-300 ${timeColors}">
              ${res.time}
            </div>
          </div>
          <i data-lucide="chevron-right" class="w-[18px] h-[18px] card-arrow text-slate-500"></i>
        </div>
      `;
      missionList.appendChild(div);
    });
  }

  // Render icons
  lucide.createIcons();
}

function openModal(n) {
  const results = calculateCycles();
  const cycle = results.find(c => c.n === n);
  if (!cycle) return;

  document.body.style.overflow = 'hidden';
  
  const isOptimal = cycle.optimal;
  const iconColors = isOptimal ? 'bg-sky-500/20 text-sky-300' : 'bg-slate-800/50 text-slate-300';
  const diffColors = getDifficultyColor(cycle.difficulty, isOptimal);
  const sw = isOptimal ? '1.5' : '1';

  const container = document.getElementById('modal-icon-container');
  container.className = `p-3 rounded-full ${iconColors}`;
  container.innerHTML = `<i data-lucide="${cycle.iconName}" class="w-7 h-7 ${cycle.iconClass}" stroke-width="${sw}"></i>`;
  
  document.getElementById('modal-mission-num').innerText = `PLAN: CYCLE.0${cycle.n}`;
  document.getElementById('modal-title').innerText = cycle.label;
  document.getElementById('modal-tag').innerText = cycle.tag;
  document.getElementById('modal-total-hours').innerText = `${cycle.totalHours} hours`;
  
  const diffEl = document.getElementById('modal-difficulty');
  diffEl.innerText = `Difficulty: ${cycle.difficulty}`;
  diffEl.className = diffColors;
  
  document.getElementById('modal-detail').innerText = cycle.detail;
  
  const optMsg = document.getElementById('modal-optimal-msg');
  if (isOptimal) {
    optMsg.style.opacity = '1';
    optMsg.style.visibility = 'visible';
  } else {
    optMsg.style.opacity = '0';
    optMsg.style.visibility = 'hidden';
  }
  
  modal.classList.remove('hidden');
  lucide.createIcons();
}

function closeModal() {
  document.body.style.overflow = 'unset';
  modal.classList.add('hidden');
}

document.addEventListener('DOMContentLoaded', init);
