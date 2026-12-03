const $ = (s) => document.querySelector(s);
const menu = $('#menu'), menuBtn = $('#menuBtn');

// Mobile menu
menuBtn.addEventListener('click', () => {
  menuBtn.setAttribute('aria-expanded', menu.classList.toggle('open'));
});
menu.addEventListener('click', (e) => {
  if (e.target.tagName === 'A') {
    menu.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }
});

// Service filter
document.querySelectorAll('.filters button').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelector('.filters .active').classList.remove('active');
    btn.classList.add('active');
    const f = btn.dataset.filter;
    document.querySelectorAll('.card').forEach((c) => {
      c.hidden = f !== 'all' && c.dataset.type !== f;
      c.classList.add('in');
    });
  });
});

// Scroll animations
if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
}

// Back to top
window.addEventListener('scroll', () => $('#top').classList.toggle('show', scrollY > 400));

// Contact form: opens WhatsApp or the visitor's email app
$('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  const d = new FormData(e.target);
  const text = `Hello Edgenova Solutions,\nName: ${d.get('name')}\nPhone: ${d.get('phone')}\nService: ${d.get('service')}\nMessage: ${d.get('message')}`;
  if (e.submitter && e.submitter.value === 'email') {
    location.href = `mailto:mrfams62@gmail.com?subject=${encodeURIComponent('Website enquiry: ' + d.get('service'))}&body=${encodeURIComponent(text)}`;
    $('#status').textContent = 'Opening your email app. Press send there to finish.';
  } else {
    window.open(`https://wa.me/233553083792?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    $('#status').textContent = 'Opening WhatsApp. Press send there to finish.';
  }
});

$('#year').textContent = new Date().getFullYear();

// Project viewer
const viewer = $('#viewer');
document.querySelectorAll('.project a').forEach((a) => a.addEventListener('click', (e) => {
  if (!viewer.showModal) return;
  e.preventDefault();
  const img = viewer.querySelector('img');
  img.src = a.href;
  img.alt = a.querySelector('img').alt;
  viewer.showModal();
}));
viewer.addEventListener('click', (e) => { if (e.target.tagName !== 'IMG') viewer.close(); });
