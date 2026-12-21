'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const fa = new Intl.NumberFormat('fa-IR');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let poems = [], reflections = {}, current = null, busy = false, onlySaved = false, visibleCount = 12;
  let saved = new Set();
  try {
    const parsed = JSON.parse(localStorage.getItem('jaam-khayyam-saved') || '[]');
    if (Array.isArray(parsed)) saved = new Set(parsed.filter(id => Number.isInteger(id) && id >= 1 && id <= 178));
  } catch { /* The site also works when storage is disabled. */ }
  const say = message => { $('status').textContent = message; };
  const normalize = value => String(value).normalize('NFKC').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\u064B-\u065F\u0670\u0640\u200C\u200D]/g, '').replace(/[۰-۹]/g, n => '۰۱۲۳۴۵۶۷۸۹'.indexOf(n)).replace(/[٠-٩]/g, n => '٠١٢٣٤٥٦٧٨٩'.indexOf(n)).replace(/\s+/g, ' ').trim();
  const enableDraw = enabled => {
    ['draw', 'draw-empty', 'draw-again'].forEach(id => { $(id).disabled = !enabled; });
    $('draw').textContent = busy ? 'جامت گشوده می‌شود…' : 'فالم را بگیر';
  };
  const scrollToFortune = () => $('fortune').scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' });
  function updateSave() {
    const selected = current && saved.has(current.id);
    $('save').textContent = selected ? '♥' : '♡';
    $('save').setAttribute('aria-pressed', String(Boolean(selected)));
    $('save').setAttribute('aria-label', selected ? 'برداشتن نشان این رباعی' : 'ذخیرهٔ این رباعی');
    $('saved-count').textContent = fa.format(saved.size);
  }
  function showPoem(poem, { scroll = true, updateUrl = true } = {}) {
    current = poem;
    $('empty-state').hidden = true;
    $('result').hidden = false;
    $('poem-number').textContent = `رباعی شمارهٔ ${fa.format(poem.id)}`;
    $('result-title').textContent = `رباعی شمارهٔ ${fa.format(poem.id)} از مجموعهٔ خیام`;
    $('attribution').hidden = !poem.multipleAttribution;
    const lines = document.createDocumentFragment();
    for (const line of poem.lines) {
      const p = document.createElement('p'); p.textContent = line; lines.appendChild(p);
    }
    $('poem-lines').replaceChildren(lines);
    $('source-link').href = poem.source;
    const reflection = reflections[poem.id];
    $('reflection-title').textContent = reflection.title;
    $('reflection-body').textContent = reflection.body;
    document.querySelector('.reflection-label').textContent = reflection.kind === 'individual' ? 'برداشتی برای تأمل' : 'پرسشی در حاشیهٔ شعر';
    document.querySelector('.reflection-note').textContent = reflection.kind === 'individual'
      ? 'برداشت ادبیِ جام خیام است؛ پیش‌بینی آینده یا سخنِ خودِ شاعر نیست.'
      : 'پیشنهاد موضوعیِ سایت برای چند رباعی با مضمون نزدیک؛ شرح اختصاصی یا پیش‌بینی آینده نیست.';
    $('fortune-meta').textContent = 'از دفتر رباعیاتِ گنجور';
    if (updateUrl) {
      try { history.replaceState(null, '', `#r${poem.id}`); } catch { /* A sandbox may disallow history updates. */ }
    }
    $('result').classList.remove('result-reveal');
    requestAnimationFrame(() => { $('result').classList.add('result-reveal'); });
    updateSave();
    say(`رباعی شمارهٔ ${fa.format(poem.id)} گشوده شد.`);
    if (scroll) scrollToFortune();
  }
  async function draw() {
    if (busy || !poems.length) return;
    busy = true; enableDraw(false); say('لحظه‌ای درنگ…');
    $('fortune-card').setAttribute('aria-busy', 'true');
    $('fortune-card').classList.add('is-opening');
    if (!reducedMotion) await new Promise(resolve => setTimeout(resolve, 450));
    // Uniform selection among all entries except the immediately preceding poem.
    const available = current ? poems.filter(p => p.id !== current.id) : poems;
    const selected = available[Math.floor(Math.random() * available.length)];
    showPoem(selected);
    busy = false; enableDraw(true);
    $('fortune-card').classList.remove('is-opening');
    $('fortune-card').setAttribute('aria-busy', 'false');
  }
  function renderCollection() {
    const query = normalize($('search').value);
    const filtered = poems.filter(p => (!onlySaved || saved.has(p.id)) && (!query || normalize(p.lines.join(' ')).includes(query) || normalize(p.id) === query));
    $('all-poems').classList.toggle('active', !onlySaved);
    $('saved-poems').classList.toggle('active', onlySaved);
    $('all-poems').setAttribute('aria-pressed', String(!onlySaved));
    $('saved-poems').setAttribute('aria-pressed', String(onlySaved));
    $('search-meta').textContent = `${fa.format(filtered.length)} رباعی${query ? ' در نتیجهٔ جستجو' : onlySaved ? ' نشان‌شده' : ' در این دفتر'}`;
    const fragment = document.createDocumentFragment();
    for (const poem of filtered.slice(0, visibleCount)) {
      const card = document.createElement('button'); card.type = 'button'; card.className = 'poem-preview';
      card.setAttribute('aria-label', `خواندن رباعی ${fa.format(poem.id)}: ${poem.lines[0]}`);
      const meta = document.createElement('span'); meta.className = 'preview-meta';
      const number = document.createElement('span'); number.textContent = `رباعی ${fa.format(poem.id)}`;
      const marker = document.createElement('span'); marker.textContent = saved.has(poem.id) ? 'نشان‌شده ♡' : '✧';
      meta.append(number, marker); card.append(meta);
      for (const line of poem.lines.slice(0, 2)) { const span = document.createElement('span'); span.className = 'preview-line'; span.textContent = line; card.append(span); }
      const bottom = document.createElement('span'); bottom.className = 'preview-bottom'; bottom.textContent = poem.multipleAttribution ? 'خواندن شعر · منتسب به چند شاعر' : 'خواندن شعر و تأمل'; card.append(bottom);
      card.addEventListener('click', () => showPoem(poem)); fragment.append(card);
    }
    if (!filtered.length) { const empty = document.createElement('p'); empty.className = 'no-results'; empty.textContent = onlySaved && !query ? 'هنوز رباعی‌ای نشان نکرده‌ای. کنار فال، نشانِ قلب را بزن.' : 'رباعی‌ای با این جستجو پیدا نشد. یک واژهٔ دیگر را امتحان کن.'; fragment.append(empty); }
    $('poem-grid').replaceChildren(fragment);
    $('load-more').hidden = filtered.length <= visibleCount;
  }
  function openHash(scroll = true) {
    const match = /^#r([1-9]\d{0,2})$/.exec(location.hash);
    if (!match) return;
    const poem = poems.find(p => p.id === Number(match[1]));
    if (poem) showPoem(poem, { scroll, updateUrl: false });
    else say('این شماره در دفتر رباعی‌ها نیست. می‌توانی فال تازه‌ای بگیری.');
  }
  async function copyText(text, success) {
    try { await navigator.clipboard.writeText(text); say(success); return true; }
    catch { say('مرورگر اجازهٔ کپی نداد. می‌توانی متن شعر یا نشانی صفحه را دستی کپی کنی.'); return false; }
  }
  ['draw', 'draw-empty', 'draw-again'].forEach(id => $(id).addEventListener('click', draw));
  $('save').addEventListener('click', () => {
    if (!current) return;
    const wasSaved = saved.has(current.id);
    wasSaved ? saved.delete(current.id) : saved.add(current.id);
    let persisted = true;
    try { localStorage.setItem('jaam-khayyam-saved', JSON.stringify([...saved])); } catch { persisted = false; }
    updateSave(); renderCollection();
    say(persisted ? (wasSaved ? 'نشانِ رباعی برداشته شد.' : 'رباعی در همین مرورگر نشان شد.') : 'حافظهٔ مرورگر در دسترس نیست؛ نشان فقط تا بستن صفحه نگه داشته می‌شود.');
  });
  $('copy').addEventListener('click', () => {
    if (!current) return;
    copyText(`${current.lines.join('\n')}\n\nاز مجموعهٔ رباعیات منسوب به خیام، گنجور — شمارهٔ ${fa.format(current.id)}${current.multipleAttribution ? '\nگنجور: منتسب به چند شاعر' : ''}\n${current.source}\n\nجام خیام\n${shareUrl()}`, 'متن شعر و منبعش کپی شد.');
  });
  function shareUrl() { const url = new URL(location.href); url.hash = `r${current.id}`; return url.href; }
  $('share').addEventListener('click', async () => {
    if (!current) return;
    const url = shareUrl();
    if (navigator.share) {
      try { await navigator.share({ title: 'جام خیام', text: current.lines.join('\n'), url }); say('فال به اشتراک گذاشته شد.'); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    await copyText(url, 'پیوندِ همین رباعی کپی شد؛ می‌توانی برای کسی بفرستی.');
  });
  $('search').addEventListener('input', () => { visibleCount = 12; renderCollection(); });
  $('all-poems').addEventListener('click', () => { onlySaved = false; visibleCount = 12; renderCollection(); });
  $('saved-poems').addEventListener('click', () => { onlySaved = true; visibleCount = 12; renderCollection(); });
  $('load-more').addEventListener('click', () => { visibleCount += 12; renderCollection(); });
  window.addEventListener('hashchange', () => openHash());
  async function init() {
    try {
      const responses = await Promise.all(['assets/poems.json', 'assets/reflections.json'].map(url => fetch(url)));
      if (responses.some(response => !response.ok)) throw new Error('Data request failed');
      const [source, editorial] = await Promise.all(responses.map(response => response.json()));
      if (!Array.isArray(source.poems) || source.poems.length !== 178 || source.poems.some(p => p.lines.length !== 4 || !editorial.reflections[p.id])) throw new Error('Incomplete collection');
      poems = source.poems; reflections = editorial.reflections;
      enableDraw(true); updateSave(); renderCollection(); openHash();
    } catch (error) {
      say('دفتر شعرها باز نشد. اتصال اینترنت را بررسی کن و صفحه را دوباره باز کن.');
      $('draw').textContent = 'بارگذاری نشد؛ صفحه را تازه کن';
      $('search-meta').textContent = 'در دریافت متن رباعی‌ها مشکلی پیش آمد.';
      console.error('Unable to load the poetry collection:', error);
    }
  }
  init();
})();
