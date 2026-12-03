const $ = (selector) => document.querySelector(selector);
const menu = $('#menu');
const menuBtn = $('#menuBtn');

// Accessible mobile navigation
menuBtn.addEventListener('click', () => {
  const isOpen = menu.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(isOpen));
  menuBtn.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  menuBtn.innerHTML = isOpen ? '<svg class="icon menu-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' : '<svg class="icon menu-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';
});
menu.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    menu.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
    menuBtn.innerHTML = '<svg class="icon menu-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';
  }
});

// Filter the service cards
const filterButtons = document.querySelectorAll('.filters button');
filterButtons.forEach((button) => button.addEventListener('click', () => {
  filterButtons.forEach((item) => item.classList.toggle('active', item === button));
  const filter = button.dataset.filter;
  document.querySelectorAll('.card').forEach((card) => {
    card.hidden = filter !== 'all' && card.dataset.type !== filter;
  });
}));

// Smooth reveal as content enters the viewport
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js');
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
}

// Back-to-top visibility
const topButton = $('#top');
const updateTopButton = () => topButton.classList.toggle('show', window.scrollY > 420);
window.addEventListener('scroll', updateTopButton, { passive: true });
updateTopButton();
$('#year').textContent = new Date().getFullYear();

// Project lightbox
const viewer = $('#viewer');
const viewerImage = viewer.querySelector('img');
document.querySelectorAll('.project a').forEach((link) => link.addEventListener('click', (event) => {
  if (!viewer.showModal) return;
  event.preventDefault();
  viewerImage.src = link.href;
  viewerImage.alt = link.querySelector('img').alt;
  viewer.showModal();
}));
viewer.querySelector('button').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', (event) => { if (event.target === viewer) viewer.close(); });

// Contact form prepares a message in WhatsApp or the visitor's email app
$('#form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const message = `Hello EdgeNova Solutions,\nName: ${data.get('name')}\nPhone: ${data.get('phone')}\nService: ${data.get('service')}\nMessage: ${data.get('message')}`;
  if (event.submitter?.value === 'email') {
    window.location.href = `mailto:mrfams62@gmail.com?subject=${encodeURIComponent(`Website enquiry: ${data.get('service')}`)}&body=${encodeURIComponent(message)}`;
    $('#status').textContent = 'Your email app is opening. Please review and send your message there.';
  } else {
    window.open(`https://wa.me/233553083792?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    $('#status').textContent = 'WhatsApp is opening with your enquiry. Press Send to complete it.';
  }
});

// Keep the navigation in a predictable state when rotating a phone or resizing a tablet.
window.addEventListener('resize', () => {
  if (window.innerWidth > 700) {
    menu.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
    menuBtn.innerHTML = '<svg class="icon menu-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';
  }
});
