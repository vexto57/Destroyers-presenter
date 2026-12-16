/* Destroyers – Cinematic Team Presenter
   Morph-style transitions inspired by modern agency “Meet Our Team” reels */

(function () {
  'use strict';

  // ---------- State ----------
  const state = {
    teamName: 'DESTROYERS',
    motto: 'Unstoppable. Unbreakable. Undefeated.',
    coach: {
      name: 'Marcus Hale',
      title: 'Head Coach',
      bio: 'Leads the vision and direction for the entire squad. Sets the standard every training session and match day.',
      photo: null
    },
    gk: {
      name: 'Kai Rivera',
      title: 'Goalkeeper',
      bio: 'Commands the box with ice-cold focus. The final barrier between the opposition and the net.',
      photo: null
    },
    players: [
      { name: "Rhea D'Silva", position: 'Striker', bio: 'Clinical finisher. Creates high-impact moments in the box.', photo: null },
      { name: 'Noah Williams', position: 'Midfielder', bio: 'Dictates the tempo. Vision that splits defences.', photo: null },
      { name: 'Kiana Sen', position: 'Winger', bio: 'Pace and precision. Creates chaos on the flanks.', photo: null }
    ]
  };

  let currentSlideIndex = 0;
  let slides = [];
  let isPlaying = false;
  let playTimer = null;
  let startTime = 0;
  let elapsedBeforePause = 0;
  const SLIDE_DURATION = 7500; // ~7.5 s per slide → roughly 60–90 s total

  // ---------- DOM ----------
  const setupScreen = document.getElementById('setup-screen');
  const presentationScreen = document.getElementById('presentation-screen');
  const playersList = document.getElementById('players-list');
  const slideContainer = document.getElementById('slide-container');
  const progressFill = document.getElementById('progress-fill');
  const timerEl = document.getElementById('timer');

  // ---------- Helpers ----------
  function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function setPreview(previewId, dataURL) {
    const el = document.getElementById(previewId);
    if (!el) return;
    el.innerHTML = '';
    if (dataURL) {
      const img = document.createElement('img');
      img.src = dataURL;
      el.appendChild(img);
    } else {
      el.innerHTML = '<span>Photo</span>';
    }
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---------- Photo uploads (coach / gk) ----------
  document.querySelectorAll('.btn-upload[data-target]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.target).click();
    });
  });

  document.getElementById('coach-photo').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    state.coach.photo = await readFileAsDataURL(file);
    setPreview('coach-preview', state.coach.photo);
  });

  document.getElementById('gk-photo').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    state.gk.photo = await readFileAsDataURL(file);
    setPreview('gk-preview', state.gk.photo);
  });

  // ---------- Players list ----------
  function renderPlayers() {
    playersList.innerHTML = '';
    state.players.forEach((p, idx) => {
      const div = document.createElement('div');
      div.className = 'player-item';
      div.innerHTML = `
        <button type="button" class="btn-remove" data-idx="${idx}" title="Remove">×</button>
        <div class="member-header">
          <span class="role-badge player">PLAYER ${idx + 1}</span>
        </div>
        <div class="upload-row">
          <div class="photo-preview" id="player-preview-${idx}">
            ${p.photo ? `<img src="${p.photo}" alt="">` : '<span>Photo</span>'}
          </div>
          <div class="fields">
            <input type="text" class="p-name" data-idx="${idx}" value="${escapeHtml(p.name)}" placeholder="Player name">
            <input type="text" class="p-pos" data-idx="${idx}" value="${escapeHtml(p.position)}" placeholder="Position (e.g. Striker)">
            <textarea class="p-bio" data-idx="${idx}" rows="2" placeholder="Short description">${escapeHtml(p.bio)}</textarea>
          </div>
        </div>
        <input type="file" class="p-photo" data-idx="${idx}" accept="image/*" hidden>
        <button type="button" class="btn-upload p-upload" data-idx="${idx}">Upload Player Photo</button>
      `;
      playersList.appendChild(div);
    });

    // Remove
    playersList.querySelectorAll('.btn-remove').forEach(btn => {
      btn.addEventListener('click', () => {
        state.players.splice(+btn.dataset.idx, 1);
        renderPlayers();
      });
    });

    // Upload trigger
    playersList.querySelectorAll('.p-upload').forEach(btn => {
      btn.addEventListener('click', () => {
        playersList.querySelector(`.p-photo[data-idx="${btn.dataset.idx}"]`).click();
      });
    });

    // Photo change
    playersList.querySelectorAll('.p-photo').forEach(input => {
      input.addEventListener('change', async (e) => {
        const i = +input.dataset.idx;
        const file = e.target.files[0];
        if (!file) return;
        state.players[i].photo = await readFileAsDataURL(file);
        setPreview(`player-preview-${i}`, state.players[i].photo);
      });
    });

    // Live text
    playersList.querySelectorAll('.p-name').forEach(inp => {
      inp.addEventListener('input', () => { state.players[+inp.dataset.idx].name = inp.value; });
    });
    playersList.querySelectorAll('.p-pos').forEach(inp => {
      inp.addEventListener('input', () => { state.players[+inp.dataset.idx].position = inp.value; });
    });
    playersList.querySelectorAll('.p-bio').forEach(inp => {
      inp.addEventListener('input', () => { state.players[+inp.dataset.idx].bio = inp.value; });
    });
  }

  document.getElementById('add-player').addEventListener('click', () => {
    state.players.push({
      name: 'New Player',
      position: 'Midfielder',
      bio: 'Ready to make an impact.',
      photo: null
    });
    renderPlayers();
  });

  // ---------- Collect form ----------
  function collectForm() {
    state.teamName = document.getElementById('team-name').value.trim() || 'DESTROYERS';
    state.motto = document.getElementById('team-motto').value.trim();
    state.coach.name = document.getElementById('coach-name').value.trim() || 'Coach';
    state.coach.title = document.getElementById('coach-title').value.trim() || 'Head Coach';
    state.coach.bio = document.getElementById('coach-bio').value.trim();
    state.gk.name = document.getElementById('gk-name').value.trim() || 'Goalkeeper';
    state.gk.title = document.getElementById('gk-title').value.trim() || 'Goalkeeper';
    state.gk.bio = document.getElementById('gk-bio').value.trim();
  }

  // ---------- Build all side-card photos for a focused member ----------
  function getOtherPhotos(excludeRole, excludeIndex) {
    const others = [];
    if (excludeRole !== 'coach' && state.coach.photo) others.push(state.coach.photo);
    if (excludeRole !== 'gk' && state.gk.photo) others.push(state.gk.photo);
    state.players.forEach((p, i) => {
      if (!(excludeRole === 'player' && i === excludeIndex) && p.photo) {
        others.push(p.photo);
      }
    });
    return others.slice(0, 3); // max 3 side cards
  }

  function sideCardsHTML(photos) {
    if (!photos.length) return '';
    const cards = photos.map(src => `
      <div class="side-card"><img src="${src}" alt=""></div>
    `).join('');
    return `<div class="side-cards">${cards}</div>`;
  }

  // ---------- Slide HTML builders ----------
  function memberSlideHTML(person, roleLabel, options = {}) {
    const { isCoach = false, isGk = false, excludeRole = null, excludeIndex = -1 } = options;
    const photo = person.photo
      ? `<img src="${person.photo}" alt="${escapeHtml(person.name)}">`
      : `<div style="width:100%;height:100%;background:#1a1a22;display:flex;align-items:center;justify-content:center;color:#555;font-size:14px;">No Photo</div>`;

    const others = getOtherPhotos(excludeRole, excludeIndex);
    const layoutClass = isCoach ? 'member-layout coach-layout' : 'member-layout';
    const photoClass = isGk ? 'main-photo gk-photo' : 'main-photo';

    return `
      <div class="slide slide-member">
        <div class="${layoutClass}">
          ${sideCardsHTML(others)}
          <div class="${photoClass}">${photo}</div>
          <div class="member-info">
            <div class="role">${escapeHtml(roleLabel)}</div>
            <div class="name">${escapeHtml(person.name)}</div>
            <div class="position">${escapeHtml(person.title || person.position || '')}</div>
            <div class="bio">${escapeHtml(person.bio || '')}</div>
          </div>
        </div>
      </div>`;
  }

  function groupSlideHTML(people, title) {
    const cards = people.map(p => {
      const photo = p.photo
        ? `<img src="${p.photo}" alt="${escapeHtml(p.name)}">`
        : `<div style="width:100%;height:100%;background:#1a1a22;display:flex;align-items:center;justify-content:center;color:#555;font-size:12px;">No Photo</div>`;
      return `
        <div class="mini-card">
          <div class="photo-frame">${photo}</div>
          <div class="name">${escapeHtml(p.name)}</div>
          <div class="position">${escapeHtml(p.position || '')}</div>
        </div>`;
    }).join('');
    return `
      <div class="slide slide-group">
        <div class="group-title">${escapeHtml(title)}</div>
        <div class="group-row">${cards}</div>
      </div>`;
  }

  // ---------- Build slides sequence ----------
  function buildSlides() {
    slides = [];

    // 1. Title
    slides.push({
      type: 'title',
      html: `
        <div class="slide slide-title">
          <div class="divider"></div>
          <div class="team-name">${escapeHtml(state.teamName)}</div>
          <div class="motto">${escapeHtml(state.motto)}</div>
          <div class="divider"></div>
        </div>`
    });

    // 2. Coach
    slides.push({
      type: 'member',
      html: memberSlideHTML(state.coach, 'HEAD COACH', {
        isCoach: true,
        excludeRole: 'coach'
      })
    });

    // 3. Goalkeeper
    slides.push({
      type: 'member',
      html: memberSlideHTML(state.gk, 'GOALKEEPER', {
        isGk: true,
        excludeRole: 'gk'
      })
    });

    // 4. First three players – individual focus for stronger morph feel, then optional group
    const firstThree = state.players.slice(0, 3);
    firstThree.forEach((p, i) => {
      slides.push({
        type: 'member',
        html: memberSlideHTML(p, p.position || 'PLAYER', {
          excludeRole: 'player',
          excludeIndex: i
        })
      });
    });

    // 5. Remaining players in groups of three
    const rest = state.players.slice(3);
    for (let i = 0; i < rest.length; i += 3) {
      const chunk = rest.slice(i, i + 3);
      slides.push({
        type: 'group',
        html: groupSlideHTML(chunk, i === 0 ? 'THE ENGINE ROOM' : 'THE SQUAD')
      });
    }

    // 6. Closing
    slides.push({
      type: 'end',
      html: `
        <div class="slide slide-end">
          <div class="end-text">${escapeHtml(state.teamName)}</div>
          <div class="sub">WE DESTROY LIMITS</div>
          <div class="divider" style="margin:12px auto;width:60px;height:2px;background:var(--accent)"></div>
          <p style="color:#888;font-size:14px;letter-spacing:3px;">STAY TUNED</p>
        </div>`
    });
  }

  // ---------- Presentation engine ----------
  function showSlide(index) {
    if (index < 0 || index >= slides.length) return;
    currentSlideIndex = index;

    const existing = slideContainer.querySelectorAll('.slide');
    existing.forEach(el => {
      el.classList.remove('active');
      el.classList.add('exit');
      setTimeout(() => el.remove(), 1200);
    });

    const wrapper = document.createElement('div');
    wrapper.innerHTML = slides[index].html;
    const newSlide = wrapper.firstElementChild;
    slideContainer.appendChild(newSlide);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        newSlide.classList.add('active');
      });
    });

    updateProgress();
  }

  function updateProgress() {
    const pct = ((currentSlideIndex + 1) / slides.length) * 100;
    progressFill.style.width = pct + '%';
  }

  function formatTime(ms) {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  function tickTimer() {
    if (!isPlaying) return;
    const elapsed = elapsedBeforePause + (Date.now() - startTime);
    timerEl.textContent = formatTime(elapsed);
    requestAnimationFrame(tickTimer);
  }

  function play() {
    if (isPlaying) return;
    isPlaying = true;
    presentationScreen.classList.add('playing');
    document.getElementById('btn-playpause').textContent = '❚❚';
    startTime = Date.now();
    tickTimer();

    function advance() {
      if (!isPlaying) return;
      if (currentSlideIndex < slides.length - 1) {
        showSlide(currentSlideIndex + 1);
        playTimer = setTimeout(advance, SLIDE_DURATION);
      } else {
        isPlaying = false;
        presentationScreen.classList.remove('playing');
        document.getElementById('btn-playpause').textContent = '▶';
      }
    }
    playTimer = setTimeout(advance, SLIDE_DURATION);
  }

  function pause() {
    if (!isPlaying) return;
    isPlaying = false;
    presentationScreen.classList.remove('playing');
    document.getElementById('btn-playpause').textContent = '▶';
    elapsedBeforePause += Date.now() - startTime;
    clearTimeout(playTimer);
  }

  function togglePlay() {
    if (isPlaying) pause();
    else play();
  }

  // ---------- Buttons & keyboard ----------
  document.getElementById('btn-generate').addEventListener('click', () => {
    collectForm();
    buildSlides();
    currentSlideIndex = 0;
    elapsedBeforePause = 0;
    timerEl.textContent = '0:00';
    slideContainer.innerHTML = '';
    setupScreen.classList.remove('active');
    presentationScreen.classList.add('active');
    showSlide(0);
    setTimeout(() => play(), 900);
  });

  document.getElementById('btn-playpause').addEventListener('click', togglePlay);
  document.getElementById('btn-prev').addEventListener('click', () => {
    pause();
    if (currentSlideIndex > 0) showSlide(currentSlideIndex - 1);
  });
  document.getElementById('btn-next').addEventListener('click', () => {
    pause();
    if (currentSlideIndex < slides.length - 1) showSlide(currentSlideIndex + 1);
  });
  document.getElementById('btn-exit').addEventListener('click', () => {
    pause();
    presentationScreen.classList.remove('active');
    setupScreen.classList.add('active');
    slideContainer.innerHTML = '';
  });

  document.addEventListener('keydown', (e) => {
    if (!presentationScreen.classList.contains('active')) return;
    if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
    if (e.code === 'ArrowLeft') { pause(); if (currentSlideIndex > 0) showSlide(currentSlideIndex - 1); }
    if (e.code === 'ArrowRight') { pause(); if (currentSlideIndex < slides.length - 1) showSlide(currentSlideIndex + 1); }
    if (e.code === 'Escape') { document.getElementById('btn-exit').click(); }
  });

  // Init
  renderPlayers();
})();
