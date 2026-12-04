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

const getTimeGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};
const welcomeMessage = chatMessages.querySelector('.bot-message');
if (welcomeMessage) {
  welcomeMessage.textContent = `${getTimeGreeting()}! Welcome to EdgeNova. I can help with services and prices. What do you need?`;
}

const toggleChat = (open) => {
  chatPanel.hidden = !open;
  document.body.classList.toggle('chat-is-open', open);
  document.querySelector('.site-chatbot').classList.toggle('chat-open', open);
  chatToggle.setAttribute('aria-expanded', String(open));
  if (open) chatInput.focus();
  else chatToggle.focus();
};
chatToggle.addEventListener('click', () => toggleChat(chatPanel.hidden));
chatClose.addEventListener('click', () => toggleChat(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !chatPanel.hidden) toggleChat(false);
});

const addChatMessage = (text, type, links = []) => {
  const message = document.createElement('div');
  message.className = `chat-bubble ${type}-message`;
  const copy = document.createElement('span');
  copy.className = 'chat-copy';
  copy.textContent = text;
  if (links.length) {
    const linkList = document.createElement('span');
    linkList.className = 'chat-link-list';
    links.forEach(({ label, href }) => {
      const link = document.createElement('a');
      link.href = href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = label;
      linkList.append(link);
    });
    copy.append(document.createElement('br'), linkList);
  }
  const time = document.createElement('time');
  time.className = 'chat-time';
  time.dateTime = new Date().toISOString();
  time.textContent = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date());
  message.append(copy, time);
  chatMessages.append(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return message;
};

const addTypingIndicator = () => {
  const indicator = document.createElement('div');
  indicator.className = 'chat-bubble bot-message typing-indicator';
  indicator.setAttribute('aria-label', 'EdgeNova is typing');
  indicator.innerHTML = '<span></span><span></span><span></span>';
  chatMessages.append(indicator);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return indicator;
};

// 10 service topics × 10 everyday phrases × 10 question styles = 1,000 FAQ pairs.
// Answers stay within the services, contact details and price range provided on this site.
const faqCategories = [
  { answer: 'We build responsive websites for businesses, organisations and personal brands. Pricing depends on the pages and features you need; our general range is GH₵50–GH₵1,000. Contact us for a tailored quote.', topics: ['business website', 'website development', 'web design', 'personal website', 'company website', 'responsive website', 'website for my business', 'website for an organisation', 'website features', 'website project'] },
  { answer: 'We help with computer troubleshooting, repairs, upgrades, virus removal and system maintenance. Prices depend on the issue and any parts needed; our general range is GH₵50–GH₵1,000.', topics: ['computer repair', 'laptop repair', 'computer support', 'laptop support', 'virus removal', 'computer upgrade', 'system maintenance', 'computer troubleshooting', 'computer problem', 'device repair'] },
  { answer: 'EdgeNova sets up and troubleshoots Wi-Fi and office networks. Pricing depends on the setup and equipment required, within our general GH₵50–GH₵1,000 range.', topics: ['network setup', 'Wi-Fi setup', 'office network', 'wireless network', 'network troubleshooting', 'internet connection setup', 'router setup', 'Wi-Fi problem', 'network support', 'office Wi-Fi'] },
  { answer: 'We install and set up operating systems and office applications. The price depends on the software and work involved; our general service range is GH₵50–GH₵1,000.', topics: ['software setup', 'software installation', 'operating system installation', 'office application setup', 'computer software', 'application installation', 'system setup', 'software support', 'office software', 'new computer setup'] },
  { answer: 'We create logos, colour palettes and consistent brand identities. Pricing depends on the design scope; our general range is GH₵50–GH₵1,000. Contact us to discuss your brand and get a tailored quote.', topics: ['logo design', 'business logo', 'brand identity', 'branding design', 'brand colours', 'company branding', 'personal brand design', 'new logo', 'logo and branding', 'brand project'] },
  { answer: 'We design flyers, posters, business cards, letterheads and brochures for print. Prices depend on the design and scope, generally within GH₵50–GH₵1,000.', topics: ['flyer design', 'poster design', 'event flyer', 'promotional poster', 'business card design', 'letterhead design', 'brochure design', 'print design', 'event poster', 'stationery design'] },
  { answer: 'We create social media posts, banners and covers sized for each platform. Pricing depends on the number and type of designs; our general range is GH₵50–GH₵1,000.', topics: ['social media graphics', 'social media post', 'Facebook graphic', 'Instagram post design', 'social media banner', 'social media cover', 'online promotional graphic', 'campaign graphics', 'platform graphics', 'social media design'] },
  { answer: 'EdgeNova offers website development, computer repairs and IT support, networking, software setup, logo and brand design, flyers, posters, business stationery and social media graphics.', topics: ['EdgeNova services', 'IT services', 'graphic design services', 'technology services', 'services for my business', 'creative services', 'computer services', 'digital services', 'design services', 'what EdgeNova does'] },
  { answer: 'Our service prices generally range from GH₵50 to GH₵1,000, depending on the service, project size, complexity and materials needed. Share a few details and we can provide a more precise quote.', topics: ['service prices', 'website price', 'design price', 'computer repair price', 'networking price', 'software setup price', 'logo design price', 'flyer price', 'project cost', 'service cost'] },
  { answer: 'You can call 055 308 3792 or 055 608 7962, email mrfams62@gmail.com, or use the WhatsApp button on this page. Share your project details for a precise quote.', topics: ['contact EdgeNova', 'phone number', 'WhatsApp contact', 'email address', 'request a quote', 'talk to EdgeNova', 'ask about a project', 'get more information', 'contact details', 'speak with the team'] }
];
const faqQuestionStyles = [
  'What can you tell me about {topic}?',
  'Can I ask EdgeNova about {topic}?',
  'How can I find out more about {topic}?',
  'Can EdgeNova help me with {topic}?',
  'Where can I get information about {topic}?',
  'How do I enquire about {topic}?',
  'Can I get details about {topic}?',
  'What should I know about {topic}?',
  'Who can help me with {topic}?',
  'How can I get support with {topic}?'
];
const faqQuestions = faqCategories.flatMap((category) => category.topics.flatMap((topic) => faqQuestionStyles.map((style) => ({
  question: style.replace('{topic}', topic),
  answer: category.answer
}))));

const answerQuestion = (question) => {
  const q = question.toLowerCase();
  const normalizedQuestion = q.replace(/[^\p{L}\p{N}₵]+/gu, ' ').trim();
  const faqMatch = faqQuestions.find((entry) => entry.question.toLowerCase().replace(/[^\p{L}\p{N}₵]+/gu, ' ').trim() === normalizedQuestion);
  if (faqMatch) return faqMatch.answer;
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
    return `${getTimeGreeting()}! Welcome to EdgeNova. I can help with websites, IT support, networking, graphic design and prices from GH₵50 to GH₵1,000. What do you need?`;
  }
  return 'Sorry, I don’t have an answer for that in my FAQ yet. Send your question to EdgeNova on WhatsApp and we’ll help you there:';
};

chatForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const question = chatInput.value.trim();
  if (!question) return;
  addChatMessage(question, 'user');
  chatInput.value = '';
  const typing = addTypingIndicator();
  chatInput.disabled = true;
  chatForm.querySelector('button[type="submit"]').disabled = true;
  window.setTimeout(() => {
    typing.remove();
    const reply = answerQuestion(question);
    const fallbackLinks = reply.startsWith('Sorry, I don’t have an answer') ? [
      { label: 'Continue on WhatsApp', href: `https://wa.me/233553083792?text=${encodeURIComponent(`Hi EdgeNova, I have a question: ${question}`)}` }
    ] : [];
    addChatMessage(reply, 'bot', fallbackLinks);
    chatInput.disabled = false;
    chatForm.querySelector('button[type="submit"]').disabled = false;
    if (!chatPanel.hidden) chatInput.focus();
  }, 2000);
});
