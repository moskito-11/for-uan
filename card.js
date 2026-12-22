const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const sound = $('.sound');

function stopSong() {
  music.pause();
  sound.setAttribute('aria-pressed', 'false');
  sound.querySelector('span').textContent = 'เปิดเพลง';
}

sound.addEventListener('click', async () => {
  if (sound.getAttribute('aria-pressed') === 'true') return stopSong();
  sound.setAttribute('aria-pressed', 'true');
  sound.querySelector('span').textContent = 'ปิดเพลง';
  try {
    await music.play();
  } catch {
    stopSong();
    $('.status').textContent = 'เปิดเพลงไม่ได้ ลองเปิดในเบราว์เซอร์ดูนะ';
    setTimeout(() => { $('.status').textContent = ''; }, 4500);
  }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) stopSong(); });
window.addEventListener('pagehide', stopSong);

// Keep the original note available whenever the envelope is reopened.
const title = $('#dear').firstChild;
const note = $('.note');
const picture = $('.appeal img');
const poses = {
  please: ['please.webp', picture.alt],
  flowers: ['flowers.webp', 'น้องหมาขยิบตายื่นช่อทิวลิป'],
  mail: ['mail.webp', 'น้องหมาถือซองจดหมาย'],
  nap: ['nap.webp', 'น้องหมานอนห่มผ้าลายตาราง'],
  hug: ['hug.webp', 'น้องหมากอดหัวใจสีชมพู']
};
const letters = [
  ['please', title.textContent.trim(), ...note.innerHTML.split('<br>')],
  ['flowers', 'โอ๋ ๆ นะอ้วน', 'เอาดอกไม้มาง้อหนึ่งช่อ', 'แถมคนถือดอกไม้ให้ด้วยหนึ่งคน', 'รับไปกอดหน่อยมั้ยค้าบบ'],
  ['mail', 'ขอทดเวลาง้อ', 'กรรมการค้าบบ เค้าขออีก 5 นาที', 'นาทีแรกขอโทษอ้วน', 'อีก 4 นาทีขอกอดได้ป่าวว'],
  ['please', 'มองตาเค้าสิ', 'ตาซ้ายบอกว่าขอโทษ', 'ตาขวาบอกว่าคิดถึง', 'ส่วนปากอยากบอกว่ารักอ้วนนน'],
  ['nap', 'ขอซ่อนแป๊บ', 'อ้วนยิ้มแล้วใช่ม้าาา', 'เค้าเห็นนะ ถึงหลับตาอยู่', 'แต่เค้าแอบดูจากใต้ผ้าห่ม'],
  ['hug', 'กอดซ้อมไว้ก่อน', 'เค้าลองกอดหมอนแล้ว', 'มันไม่กอดเค้ากลับเลยอะ', 'เปลี่ยนเป็นอ้วนได้มั้ยค้าบบ']
];
let index = 0;
let hugs = 0;

function setLetter(i) {
  const [pose, heading, ...lines] = letters[i];
  const [src, description] = poses[pose];
  picture.dataset.pose = pose;
  picture.alt = description;
  picture.src = src;
  title.textContent = heading + ' ';
  note.replaceChildren();
  lines.forEach((line, lineIndex) => {
    if (lineIndex) note.append(document.createElement('br'));
    note.append(line);
  });
}

function bounce(target) {
  if (reduced.matches || !target.animate) return;
  target.getAnimations().forEach(animation => animation.cancel());
  target.animate([
    {transform: 'scale(1)'},
    {transform: 'scale(.91, .87) translateY(5%)'},
    {transform: 'scale(1.08) rotate(-5deg) translateY(-3%)'},
    {transform: 'scale(.98) rotate(3deg)'},
    {transform: 'scale(1)'}
  ], {duration: 570, easing: 'ease-out'});
}

function sprinkle(target, count) {
  if (reduced.matches || !target.animate) return;
  const box = target.getBoundingClientRect();
  const layer = $('.confetti');
  for (let i = 0; i < count && layer.childElementCount < 55; i++) {
    const el = document.createElement('img');
    el.alt = '';
    el.src = i % 4 ? 'heart.webp' : 'star.webp';
    el.style.setProperty('--size', (18 + Math.random() * 27) + 'px');
    el.style.setProperty('--x', (box.left + box.width / 2 - 14) + 'px');
    el.style.setProperty('--y', (box.top + box.height * .6) + 'px');
    layer.append(el);
    const x = (i % 2 ? 1 : -1) * (55 + Math.random() * Math.min(285, innerWidth * .52));
    const y = 70 + Math.random() * 200;
    const spin = Math.sign(x) * (20 + Math.random() * 50);
    const animation = el.animate([
      {transform: 'scale(.1)', opacity: 0},
      {transform: `translate(${x * .7}px,${-y * .85}px) rotate(${spin}deg)`, opacity: 1, offset: .38},
      {transform: `translate(${x}px,${-y}px) rotate(${spin * 1.4}deg)`, opacity: 1, offset: .68},
      {transform: `translate(${x * 1.1}px,${55-y}px) rotate(${spin * 1.7}deg) scale(.5)`, opacity: 0}
    ], {duration: 880 + Math.random() * 630, easing: 'ease-out', fill: 'both'});
    animation.onfinish = () => el.remove();
  }
}

function squeeze() {
  hugs++;
  const lines = ['กอดดดด', 'กอดแน่น ๆ', 'จุ๊บเหม่งทีนึง', 'อุ่นจังเลยย', 'รักอ้วนนน'];
  $('#squeeze').firstChild.textContent = lines[(hugs - 1) % lines.length] + ' ';
  $('#hug .action span').textContent = hugs === 1 ? 'กอดอีกที' : 'กอดอีกที · ' + hugs;
  bounce($('.happy img'));
  sprinkle($('.happy'), hugs % 5 ? 16 : 36);
  music.chime();
}
function show(view) {
  if (view === 'letter') {
    index = 0;
    setLetter(index);
  }
  const section = document.getElementById(view);
  document.querySelectorAll('section').forEach(page => { page.hidden = page !== section; });
  section.querySelector('h1, h2').focus({preventScroll: true});
  if (window.scrollY > 0) window.scrollTo(0, 0);
  if (view === 'hug') {
    hugs = 0;
    squeeze();
  } else if (view === 'letter') music.chime();
}

document.querySelectorAll('[data-view]').forEach(button => {
  button.addEventListener('click', () => show(button.dataset.view));
});
$('.tease').addEventListener('click', () => {
  index = index === letters.length - 1 ? 1 : index + 1;
  setLetter(index);
  bounce(picture);
  sprinkle(picture, 6);
  music.chime();
});
document.querySelectorAll('[data-hug]').forEach(button => button.addEventListener('click', squeeze));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !$('#cover').hidden) return;
  if (event.key === 'Escape') show($('#letter').hidden ? 'letter' : 'cover');
});

// Cache the surprises after the first screen is complete.
window.addEventListener('load', () => {
  for (const [src] of Object.values(poses)) new Image().src = src;
});
