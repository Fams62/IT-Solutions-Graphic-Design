const $ = (selector) => document.querySelector(selector);
const menu = $('#menu');
const menuBtn = $('#menuBtn');

// Welcome screen: wait for page assets, with a short minimum and a safety timeout.
const siteLoader = $('#siteLoader');
if (siteLoader) {
  const loaderStartedAt = performance.now();
  let loaderDismissed = false;
  const dismissLoader = () => {
    if (loaderDismissed) return;
    loaderDismissed = true;
    const remaining = Math.max(0, 5000 - (performance.now() - loaderStartedAt));
    window.setTimeout(() => {
      siteLoader.classList.add('is-hidden');
      siteLoader.setAttribute('aria-hidden', 'true');
      document.body.classList.add('site-ready');
    }, remaining);
  };
  if (document.readyState === 'complete') dismissLoader();
  else window.addEventListener('load', dismissLoader, { once: true });
  window.setTimeout(dismissLoader, 8000);
}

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

// Local EdgeNova service and pricing assistant (no external AI service required).
const chatToggle = $('#chatToggle');
const chatPanel = $('#chatPanel');
const chatClose = $('#chatClose');
const chatForm = $('#chatForm');
const chatInput = $('#chatInput');
const chatMessages = $('#chatMessages');

const toggleChat = (open) => {
  chatPanel.hidden = !open;
  chatToggle.setAttribute('aria-expanded', String(open));
  if (open) chatInput.focus();
};
chatToggle.addEventListener('click', () => toggleChat(chatPanel.hidden));
chatClose.addEventListener('click', () => toggleChat(false));

const addChatMessage = (text, type) => {
  const message = document.createElement('div');
  message.className = `chat-bubble ${type}-message`;
  message.textContent = text;
  chatMessages.append(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
};

const answerQuestion = (question) => {
  const q = question.toLowerCase();
  if (/\b(price|prices|cost|costs|how much|cedi|cedis|gh[₵c])\b/.test(q)) {
    return 'Our prices generally range from GH₵50 to GH₵1,000, depending on the service, project size and materials needed. Tell us what you have in mind and we can give you a more precise quote.';
  }
  if (/\b(website|web design|web development|site)\b/.test(q)) {
    return 'We build responsive websites for businesses, organisations and personal brands. The price depends on the pages and features you need, within our general GH₵50–GH₵1,000 range. Contact us for a tailored quote.';
  }
  if (/\b(repair|computer|laptop|virus|troubleshoot|support|upgrade)\b/.test(q)) {
    return 'We help with computer troubleshooting, repairs, upgrades, virus removal and system maintenance. Prices vary by the issue and parts needed; our general range is GH₵50–GH₵1,000.';
  }
  if (/\b(network|wifi|wi-fi|router|internet)\b/.test(q)) {
    return 'EdgeNova sets up and troubleshoots Wi-Fi and office networks. Pricing depends on the setup and equipment required, within the general GH₵50–GH₵1,000 range.';
  }
  if (/\b(logo|branding|flyer|poster|graphic|design|social media|business card)\b/.test(q)) {
    return 'We create logos and branding, flyers and posters, business stationery and social media graphics. Prices generally range from GH₵50 to GH₵1,000 depending on the design and scope.';
  }
  if (/\b(software|install|installation|office app|operating system)\b/.test(q)) {
    return 'We install and set up operating systems and office applications. The price depends on the software and work involved; our general service range is GH₵50–GH₵1,000.';
  }
  if (/\b(service|services|offer|do you do|what do you)\b/.test(q)) {
    return 'We offer website development, computer repairs and IT support, networking, software setup, logo and brand design, flyers, posters, business stationery and social media graphics.';
  }
  if (/\b(contact|phone|call|whatsapp|email|quote|talk)\b/.test(q)) {
    return 'You can call us on 055 308 3792 or 055 608 7962, email mrfams62@gmail.com, or use the WhatsApp button on this page. Share a few project details for a precise quote.';
  }
  if (/\b(hello|hi|hey|good morning|good afternoon)\b/.test(q)) {
    return 'Hello! I can help with EdgeNova’s websites, IT support, networking, graphic design and estimated prices from GH₵50 to GH₵1,000. What are you looking for?';
  }
  return 'I can answer questions about EdgeNova’s services and general GH₵50–GH₵1,000 price range. Try asking about website development, graphic design, computer repairs, networking or software setup.';
};

chatForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const question = chatInput.value.trim();
  if (!question) return;
  addChatMessage(question, 'user');
  chatInput.value = '';
  window.setTimeout(() => addChatMessage(answerQuestion(question), 'bot'), 320);
});
document.querySelectorAll('.chat-suggestions button').forEach((button) => {
  button.addEventListener('click', () => {
    chatInput.value = button.textContent;
    chatForm.requestSubmit();
  });
});
