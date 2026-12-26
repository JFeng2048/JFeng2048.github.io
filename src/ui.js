const ORACLE = {
  a: ['今晚', '明天黎明之前', '下一个雨天', '第三次眨眼之后', '当你路过一扇陌生的门时', '在某个没有名字的星期四', '等你关掉第三十七个标签页'],
  b: ['一只迷路的鲸鱼', '你的影子', '一封没有寄出的信', '那座无人的博物馆', '一朵借来的云', '一枚生锈的钥匙', '茶杯里的那片海', '加载圈修行者'],
  c: ['会向你打听回家的路', '将学会用左手写诗', '会把月亮还给你', '会在你的口袋里下一场小雪', '会悄悄长出一扇窗', '会以为自己是一个星期天', '会把一分钟拉得像整个夏天那么长', '会对你说：别着急，重力只是一个建议'],
};
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function initUI({ onLevity, onJump }) {
  const $ = (s) => document.querySelector(s);
  const cursor = $('#cursor');
  const ring = cursor.querySelector('.ring');
  const dot = cursor.querySelector('.dot');
  const label = cursor.querySelector('.label');
  const pos = { x: innerWidth / 2, y: innerHeight / 2 }, ringPos = { ...pos };

  addEventListener('pointermove', (e) => {
    pos.x = e.clientX;
    pos.y = e.clientY;
  });
  (function loop() {
    ringPos.x += (pos.x - ringPos.x) * 0.18;
    ringPos.y += (pos.y - ringPos.y) * 0.18;
    dot.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
    ring.style.transform = `translate(${ringPos.x}px, ${ringPos.y}px)`;
    label.style.left = ringPos.x + 'px';
    label.style.top = ringPos.y + 'px';
    requestAnimationFrame(loop);
  })();

  // museum-label card
  const card = $('#card');
  const showCard = (l) => {
    card.hidden = true;
    card.querySelector('.card-no').textContent = l.no || '';
    card.querySelector('.card-title').textContent = l.title || '';
    card.querySelector('.card-sub').textContent = l.sub || '';
    card.querySelector('.card-meta').innerHTML = (l.meta || [])
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
      .join('');
    card.querySelector('.card-text').textContent = l.text || '';
    void card.offsetWidth;
    card.hidden = false;
  };
  card.querySelector('.card-close').addEventListener('click', () => (card.hidden = true));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      card.hidden = true;
      toc.hidden = true;
    }
  });

  // contents
  const toc = $('#toc');
  $('#toc-btn').addEventListener('click', () => (toc.hidden = false));
  toc.querySelector('.toc-close').addEventListener('click', () => (toc.hidden = true));
  document.querySelectorAll('[data-jump]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      toc.hidden = true;
      onJump(+a.dataset.jump);
    }),
  );

  // levity
  const lev = $('#levity-btn');
  lev.addEventListener('click', () => {
    const on = lev.getAttribute('aria-pressed') !== 'true';
    lev.setAttribute('aria-pressed', on);
    document.body.classList.toggle('levity', on);
    onLevity(on);
  });

  // oracle
  const oracleText = $('.oracle-text');
  $('#oracle-btn').addEventListener('click', () => {
    oracleText.style.opacity = 0;
    setTimeout(() => {
      oracleText.textContent = `「${pick(ORACLE.a)}，${pick(ORACLE.b)}${pick(ORACLE.c)}。」`;
      oracleText.style.opacity = 1;
    }, 350);
  });

  // reveal on scroll
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => en.isIntersecting && en.target.classList.add('in')),
    { threshold: 0.15 },
  );
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  // folio + progress
  const sections = [...document.querySelectorAll('.page')];
  const folioNo = $('.folio-no'), folioTitle = $('.folio-title'), bar = $('.progress span');
  let lastFolio = -1;
  const setFolio = (i, frac) => {
    bar.style.height = `${frac * 100}%`;
    if (i === lastFolio) return;
    lastFolio = i;
    folioNo.textContent = `p. ${sections[i].dataset.page}`;
    folioTitle.textContent = sections[i].dataset.title;
  };

  return {
    sections,
    showCard,
    setHover(opts) {
      cursor.classList.toggle('hover', !!opts);
      if (opts) label.textContent = opts.hint || 'look';
    },
    setHint(text) {
      label.textContent = text;
    },
    setFolio,
    hideLoader() {
      $('#loader').classList.add('done');
    },
  };
}
