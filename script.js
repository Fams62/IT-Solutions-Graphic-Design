const $ = (selector) => document.querySelector(selector);
const menu = $('#menu');
const menuBtn = $('#menuBtn');

// Dismiss the welcome screen as soon as the page is ready, with a hard fallback.
const siteLoader = $('#siteLoader');
if (siteLoader) {
  let loaderDismissed = false;
  const dismissLoader = () => {
    if (loaderDismissed) return;
    loaderDismissed = true;
    siteLoader.classList.add('is-hidden');
    siteLoader.setAttribute('aria-hidden', 'true');
    document.body.classList.add('site-ready');
  };
  if (document.readyState === 'complete') window.setTimeout(dismissLoader, 250);
  else window.addEventListener('load', () => window.setTimeout(dismissLoader, 250), { once: true });
  window.setTimeout(dismissLoader, 4000);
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

// Small, real starter FAQ dataset. Replace the local provider with an API for large catalogs.
const faqEntries = [
  { id: 'websites', category: 'Websites', question: 'What kinds of websites does EdgeNova build?', answer: 'We build responsive websites for businesses, organisations and personal brands. Tell us which pages and features you need for a tailored quote.' },
  { id: 'responsive', category: 'Websites', question: 'Will my website work on phones and tablets?', answer: 'Yes. Websites are designed to adapt to phone, tablet and desktop screens.' },
  { id: 'website-quote', category: 'Websites', question: 'How do I get a website quote?', answer: 'Share your goals, preferred pages and any features you need using the enquiry form or contact EdgeNova directly.' },
  { id: 'repairs', category: 'IT support', question: 'What computer repair services are available?', answer: 'EdgeNova helps with troubleshooting, repairs, upgrades, virus removal and system maintenance.' },
  { id: 'diagnosis', category: 'IT support', question: 'Can you diagnose a computer problem?', answer: 'Yes. Describe the symptoms and device when you get in touch. Repair cost depends on the issue and any parts required.' },
  { id: 'software', category: 'IT support', question: 'Can you install software or an operating system?', answer: 'Yes. EdgeNova can install and set up operating systems and office applications.' },
  { id: 'network', category: 'Networking', question: 'Can you set up Wi-Fi for a home or office?', answer: 'EdgeNova sets up and troubleshoots Wi-Fi, routers and office networks. Equipment and scope affect the quote.' },
  { id: 'network-fix', category: 'Networking', question: 'Can you help fix a network connection?', answer: 'Yes. EdgeNova can troubleshoot Wi-Fi and office network problems. Share what is not working when you contact us.' },
  { id: 'branding', category: 'Graphic design', question: 'What graphic design services do you offer?', answer: 'Services include logo and brand design, flyers, posters, business cards, stationery and social media graphics.' },
  { id: 'logo', category: 'Graphic design', question: 'Can you design a logo and brand identity?', answer: 'Yes. EdgeNova creates logos, colour palettes and cohesive brand identities.' },
  { id: 'print', category: 'Graphic design', question: 'Can I order flyer or poster design?', answer: 'Yes. Flyers and posters are available for events, promotions and announcements. Share the size, copy and deadline for a quote.' },
  { id: 'social', category: 'Graphic design', question: 'Do you create social media graphics?', answer: 'Yes. EdgeNova creates posts, banners and covers sized for different social platforms.' },
  { id: 'price-range', category: 'Pricing', question: 'How much do EdgeNova services cost?', answer: 'Indicative starting prices in Ghana cedis: starter website GH₵1,500; device diagnosis GH₵50; basic Wi-Fi setup GH₵150; software setup GH₵200 per computer; logo GH₵350; flyer or poster GH₵120; stationery design GH₵100 per item; social media graphic GH₵80. Scope and extra costs can change the final quote.' },
  { id: 'deposit', category: 'Pricing', question: 'How can I get an accurate project price?', answer: 'Send a short description of your project, the service you need and your requirements. EdgeNova can then discuss a tailored quote.' },
  { id: 'process', category: 'Working together', question: 'How does the project process work?', answer: 'EdgeNova listens to your requirements, creates the design or build while sharing progress, and supports you after delivery.' },
  { id: 'changes', category: 'Working together', question: 'Can I ask for changes during a project?', answer: 'The team shares progress during the work. Contact EdgeNova with your requested changes so they can confirm the scope and timing.' },
  { id: 'phone', category: 'Contact', question: 'How can I contact EdgeNova Solutions?', answer: 'Call 055 308 3792 or 055 608 7962, email mrfams62@gmail.com, or use the WhatsApp link on this page.' },
  { id: 'whatsapp', category: 'Contact', question: 'Can I send an enquiry on WhatsApp?', answer: 'Yes. Use the WhatsApp buttons or the enquiry form’s WhatsApp option to start a message.' },
  { id: 'email', category: 'Contact', question: 'Can I send an enquiry by email?', answer: 'Yes. Use the enquiry form’s email option or write to mrfams62@gmail.com.' },
  { id: 'location', category: 'Contact', question: 'What information should I include in an enquiry?', answer: 'Include your name, a way to contact you, the service you need and a short description of your project.' },
  { id: 'start-project', category: 'Getting started', question: 'How do I start a project with EdgeNova?', answer: 'Use the enquiry form, WhatsApp, phone or email. Describe your goal and which service you are interested in.' },
  { id: 'project-brief', category: 'Getting started', question: 'What should I include in a project brief?', answer: 'Include the outcome you want, any examples or reference materials, key requirements and your preferred timeline.' },
  { id: 'choose-service', category: 'Getting started', question: 'Can I ask for help choosing a service?', answer: 'Yes. Describe the challenge you are trying to solve, and EdgeNova can discuss which service may fit.' },
  { id: 'website-pages', category: 'Websites', question: 'Can I request specific pages for my website?', answer: 'Yes. List the pages you need, such as home, about, services and contact, when requesting a website quote.' },
  { id: 'website-content', category: 'Websites', question: 'What content should I prepare for a website?', answer: 'Prepare your business description, service details, contact information, images and any text you want included. EdgeNova can confirm what is needed for your project.' },
  { id: 'website-redesign', category: 'Websites', question: 'Can EdgeNova update or redesign an existing website?', answer: 'Share your current website and explain the changes you want. The team can review the scope and confirm what can be done.' },
  { id: 'website-features', category: 'Websites', question: 'Can I request special features for my website?', answer: 'Describe the features you have in mind, such as a gallery or enquiry form. Availability and cost depend on the project scope.' },
  { id: 'website-domain', category: 'Websites', question: 'Can you help me with a domain name or hosting?', answer: 'Mention your domain or hosting needs in your enquiry so EdgeNova can confirm the available options and any related costs.' },
  { id: 'computer-device', category: 'IT support', question: 'Can I ask for help with a laptop as well as a desktop?', answer: 'EdgeNova lists computer repairs and support. Include your device type and the issue so the team can confirm the right support.' },
  { id: 'repair-cost', category: 'IT support', question: 'Why can repair prices vary?', answer: 'The cost depends on the fault, the work required and whether replacement parts are needed.' },
  { id: 'bring-device', category: 'IT support', question: 'What should I tell you about a computer problem?', answer: 'Share the device type, what you were doing when the problem started, any error message and steps you have already tried.' },
  { id: 'network-size', category: 'Networking', question: 'What details help you quote for a network setup?', answer: 'Describe the location, approximate number of users or devices, coverage needs and any equipment you already have.' },
  { id: 'brand-project', category: 'Graphic design', question: 'What should I share before requesting a logo?', answer: 'Share your business or project name, audience, preferred style, colours and any visual references.' },
  { id: 'flyer-details', category: 'Graphic design', question: 'What information should I provide for a flyer?', answer: 'Provide the event or offer details, date and location if relevant, contact information, final wording and any images or brand assets.' },
  { id: 'design-sizes', category: 'Graphic design', question: 'Can you make graphics for different platforms or sizes?', answer: 'EdgeNova creates social media graphics sized for different platforms. Name the platforms and sizes you need when you enquire.' },
  { id: 'design-references', category: 'Graphic design', question: 'Can I share examples of a design style I like?', answer: 'Yes. Send reference images or links and describe what you like about them. They help communicate your direction.' },
  { id: 'project-timeline', category: 'Working together', question: 'How long will my project take?', answer: 'Timing depends on the project scope and requirements. Share your target date when you enquire so the team can discuss a realistic schedule.' },
  { id: 'project-updates', category: 'Working together', question: 'Will I see progress while my project is being made?', answer: 'EdgeNova describes its process as collaborative and says progress is shared during the work. Confirm the update plan for your project with the team.' },
  { id: 'budget', category: 'Pricing', question: 'Should I include my budget when I ask for a quote?', answer: 'Including a budget range is helpful. It lets the team understand your priorities and discuss options that fit the project.' },
{ id: 'faq-scale', category: 'FAQs and chatbot', question: 'Can the website support 100 billion FAQs?', answer: 'The current website includes a small starter FAQ collection. Searching 100 billion FAQs requires a real searchable backend and data source. The page is ready to request one paginated result set at a time from an FAQ API, and the chatbot can answer questions using that connected FAQ data.' }
];
const faqQuestions = faqEntries.map(({ question, answer }) => ({ question, answer }));

const faqList = $('#faqList');
const faqSearch = $('#faqSearch');
const faqCategory = $('#faqCategory');
const faqState = { page: 1, pageSize: 6, total: faqEntries.length, requestId: 0 };
const faqApiUrl = window.EDGENOVA_FAQ_API_URL || '';
const textMatches = (entry, query) => !query || `${entry.question} ${entry.answer} ${entry.category}`.toLocaleLowerCase().includes(query.toLocaleLowerCase());
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const fillCategories = (select, values) => [...new Set(values)].sort().forEach((value) => {
  const option = document.createElement('option'); option.value = value; option.textContent = value; select.append(option);
});
fillCategories(faqCategory, faqEntries.map((entry) => entry.category));

const renderFaqs = async () => {
  const requestId = ++faqState.requestId;
  const query = faqSearch.value.trim();
  const category = faqCategory.value;
  const empty = $('#faqEmpty');
  const error = $('#faqError');
  const retry = $('#faqRetry');
  error.hidden = true; retry.hidden = true; empty.hidden = true;
  faqList.innerHTML = '<p class="library-loading">Loading FAQs…</p>';
  try {
    let result;
    if (faqApiUrl) {
      const url = new URL(faqApiUrl, window.location.href);
      url.searchParams.set('q', query);
      url.searchParams.set('category', category);
      url.searchParams.set('page', String(faqState.page));
      url.searchParams.set('pageSize', String(faqState.pageSize));
      const response = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`FAQ request failed (${response.status})`);
      result = await response.json();
      if (!Array.isArray(result.items) || !Number.isFinite(result.total)) throw new Error('Invalid FAQ response');
    } else {
      const matches = faqEntries.filter((entry) => (category === 'all' || entry.category === category) && textMatches(entry, query));
      const first = (faqState.page - 1) * faqState.pageSize;
      result = { items: matches.slice(first, first + faqState.pageSize), total: matches.length };
    }
    if (requestId !== faqState.requestId) return;
    faqState.total = result.total;
    faqList.innerHTML = result.items.map((entry) => `<article class="faq-card"><span class="library-tag">${escapeHtml(entry.category)}</span><h3>${escapeHtml(entry.question)}</h3><p>${escapeHtml(entry.answer)}</p></article>`).join('');
    empty.hidden = result.items.length > 0;
    const pages = Math.max(1, Math.ceil(result.total / faqState.pageSize));
    $('#faqMeta').textContent = faqApiUrl ? `${result.total.toLocaleString()} results` : `${result.total} sample FAQs`;
    $('#faqPageLabel').textContent = `Page ${faqState.page} of ${pages}`;
    $('#faqPrev').disabled = faqState.page <= 1;
    $('#faqNext').disabled = faqState.page >= pages;
  } catch (cause) {
    if (requestId !== faqState.requestId) return;
    console.error('Unable to load FAQs:', cause);
    faqList.replaceChildren(); error.hidden = false; retry.hidden = false;
    $('#faqMeta').textContent = 'FAQ results are unavailable.';
    $('#faqPageLabel').textContent = '';
    $('#faqPrev').disabled = true; $('#faqNext').disabled = true;
  }
};
let faqSearchTimer;
faqSearch.addEventListener('input', () => { faqState.page = 1; clearTimeout(faqSearchTimer); faqSearchTimer = setTimeout(renderFaqs, 220); });
faqCategory.addEventListener('change', () => { faqState.page = 1; renderFaqs(); });
$('#faqPrev').addEventListener('click', () => { if (faqState.page > 1) { faqState.page--; renderFaqs(); } });
$('#faqNext').addEventListener('click', () => { if (faqState.page < Math.ceil(faqState.total / faqState.pageSize)) { faqState.page++; renderFaqs(); } });
$('#faqRetry').addEventListener('click', renderFaqs);
renderFaqs();

// Ten greeting categories × ten distinct phrasings × five audiences = 500 entries.
// Each record keeps its greeting and suggested reply in separate fields.
const greetingAudiences = ['there', 'friend', 'colleague', 'team', 'everyone'];
const greetingCategories = [
  { name: 'Formal', replies: ['Thank you for your courteous greeting. How may I assist you today?', 'It is a pleasure to hear from you. How may I be of assistance?', 'Thank you. I hope everything is going well with you.', 'I appreciate your kind greeting. What may I help you with?', 'Thank you for reaching out. Please let me know how I can help.'], lines: ['Good day, {a}.', 'A very pleasant day to you, {a}.', 'Please accept my warm greetings, {a}.', 'It is a pleasure to greet you, {a}.', 'My best regards to you, {a}.', 'I hope this message finds you well, {a}.', 'Warm greetings and best wishes, {a}.', 'Allow me to extend my greetings, {a}.', 'Wishing you a pleasant day, {a}.', 'With respect, I greet you, {a}.'] },
  { name: 'Casual', replies: ['Hey! Great to hear from you. What’s new?', 'Hi! I’m doing well, thanks. How about you?', 'Good to see your message! What’s up?', 'Hey there! Hope your day is going smoothly.', 'Hi! Thanks for checking in. How can I help?'], lines: ['Hey, {a}!', 'Hi there, {a}!', 'Hello, {a} — how’s it going?', 'What’s up, {a}?', 'How are things, {a}?', 'Great to see you, {a}!', 'Hey! Hope you’re doing well, {a}.', 'Hi, {a} — good to hear from you!', 'A big hello to you, {a}!', 'It’s nice to catch up, {a}!'] },
  { name: 'Professional', replies: ['Thank you for getting in touch. I’m ready to discuss the next steps.', 'Thanks for your message. Please share how I can support your work.', 'I appreciate the introduction. I look forward to working together.', 'Thank you. I’m available to help move this forward.', 'It’s good to connect. What would you like to work on?'], lines: ['Hello, {a}. I’m glad we could connect.', 'Good to connect with you, {a}.', 'Thank you for reaching out, {a}.', 'I hope your work is going well, {a}.', 'It’s a pleasure to be in touch, {a}.', 'Wishing you a productive day, {a}.', 'I’m pleased to connect with you, {a}.', 'Warm professional regards, {a}.', 'I hope your week is off to a strong start, {a}.', 'I’m looking forward to our conversation, {a}.'] },
  { name: 'Welcome', replies: ['Thank you for the warm welcome. I’m happy to be here!', 'Thanks for having me. I’m looking forward to getting started.', 'I appreciate the welcome and can’t wait to join in.', 'Thank you! It’s lovely to be included.', 'Thanks for making me feel at home. What comes next?'], lines: ['Welcome! We’re glad you’re here, {a}.', 'A warm welcome to you, {a}!', 'It’s wonderful to have you with us, {a}.', 'Make yourself at home, {a}!', 'Welcome aboard, {a} — happy to have you.', 'We’re delighted you could join us, {a}.', 'A special welcome to our space, {a}.', 'We’re happy to have you here, {a}.', 'Step right in and feel welcome, {a}.', 'Welcome to the community, {a}!'] },
  { name: 'Celebration', replies: ['Thank you so much! I’m grateful you remembered.', 'That means a lot. Thanks for celebrating with me!', 'Thank you! I’m excited to mark the occasion.', 'I appreciate your kind wishes. Let’s celebrate!', 'Thanks for sharing in the good news with me.'], lines: ['Congratulations, {a} — this is worth celebrating!', 'Happy birthday, {a}! Wishing you a wonderful year.', 'Cheers to a special day, {a}!', 'Here’s to your success, {a} — well done!', 'Sending joyful wishes your way, {a}!', 'May today bring you plenty to celebrate, {a}.', 'A huge well done to you, {a}!', 'Wishing you a bright and happy celebration, {a}.', 'What a wonderful milestone, {a} — congratulations!', 'Celebrating you and all you’ve achieved, {a}!'] },
  { name: 'Support', replies: ['Thanks for checking in. I appreciate your support.', 'I’m grateful you reached out. I’ll let you know what would help.', 'Thank you for being here. Your message means a lot.', 'I appreciate your kindness. One step at a time.', 'Thanks for asking. I’m taking things day by day.'], lines: ['I’m here for you, {a}. How are you holding up?', 'Sending you support today, {a}.', 'You don’t have to handle everything alone, {a}.', 'Thinking of you and cheering you on, {a}.', 'I hope today feels a little easier, {a}.', 'Take things one step at a time, {a}.', 'I’m glad you reached out, {a}.', 'Wishing you strength and a calmer day, {a}.', 'You’ve got support here whenever you need it, {a}.', 'A gentle hello and some encouragement for you, {a}.'] },
  { name: 'Morning', replies: ['Good morning! Thank you — I hope yours is off to a good start too.', 'Morning! I’m ready for a fresh start. How are you?', 'Thank you! Wishing you a focused and happy day too.', 'Good morning! I appreciate the kind start to the day.', 'Morning! Hope something good finds you today.'], lines: ['Good morning, {a}! Hope you slept well.', 'Rise and shine, {a} — wishing you a lovely morning.', 'A fresh new morning is here, {a}!', 'Good morning! Sending bright wishes to you, {a}.', 'May your morning start peacefully, {a}.', 'Wishing you a cheerful morning, {a}.', 'Hello and happy morning, {a}!', 'Good morning, {a} — here’s to a promising day.', 'A sunny hello to you this morning, {a}.', 'Hope your day begins on a happy note, {a}.'] },
  { name: 'Afternoon', replies: ['Good afternoon! Thanks for the kind greeting. How is your day going?', 'Thank you! Hope the rest of your afternoon goes well too.', 'Afternoon! I’m glad to hear from you. How can I help?', 'Thanks for checking in. I hope your day is treating you well.', 'Good afternoon! Wishing you a smooth rest of the day too.'], lines: ['Good afternoon, {a} — how has your day been?', 'A bright afternoon hello to you, {a}!', 'Hope your afternoon is going smoothly, {a}.', 'Wishing you a peaceful afternoon, {a}.', 'Hello this afternoon, {a} — lovely to connect.', 'May the rest of your afternoon go well, {a}.', 'A cheerful afternoon greeting for you, {a}.', 'Good afternoon! Sending warm wishes, {a}.', 'Hope you’re enjoying a pleasant afternoon, {a}.', 'Taking a moment to say hello this afternoon, {a}.'] },
  { name: 'Evening', replies: ['Good evening! Thanks — I hope you have a relaxing evening too.', 'Thank you for the lovely greeting. How was your day?', 'Evening! I’m glad we could connect. How are things?', 'Thanks for reaching out. Wishing you a restful night as well.', 'Good evening! I hope you can unwind and enjoy your night.'], lines: ['Good evening, {a} — I hope your day went well.', 'A peaceful evening to you, {a}.', 'Hello this evening, {a}! How are you?', 'Wishing you a relaxing evening, {a}.', 'Good evening! I hope you can put your feet up, {a}.', 'Sending warm evening wishes your way, {a}.', 'Hope your evening is calm and pleasant, {a}.', 'A lovely evening hello to you, {a}.', 'May your night bring some well-earned rest, {a}.', 'Checking in with an evening greeting, {a}.'] },
  { name: 'Community', replies: ['Thanks for reaching out. It’s great to stay connected.', 'Hello! I’m glad to be part of this community too.', 'Thank you for the thoughtful message. Let’s keep in touch.', 'Hi! It’s always good to hear from you.', 'Thanks for saying hello. What’s happening in your world?'], lines: ['Hello again, {a} — it’s good to reconnect.', 'Sending a friendly hello to you, {a}.', 'It’s been a while, {a}! How have you been?', 'Just stopping by to say hello, {a}.', 'Good to see you around, {a}!', 'A little hello to brighten your day, {a}.', 'Hope all is well in your corner, {a}.', 'Thinking of you and saying hi, {a}.', 'Glad we’re staying connected, {a}.', 'Here’s a warm hello from my side, {a}.'] }
];
const greetingEntries = greetingCategories.flatMap((category) => category.lines.flatMap((line, lineIndex) => greetingAudiences.map((audience, audienceIndex) => ({
  id: `${category.name.toLowerCase()}-${lineIndex}-${audienceIndex}`,
  category: category.name,
  greeting: line.replace('{a}', audience),
  response: category.replies[audienceIndex]
}))));
const greetingCategory = $('#greetingCategory');
fillCategories(greetingCategory, greetingEntries.map((entry) => entry.category));
const greetingPageSize = 12;
let greetingPage = 1;
const renderGreetings = () => {
  const query = $('#greetingSearch').value.trim().toLocaleLowerCase();
  const category = greetingCategory.value;
  const matches = greetingEntries.filter((entry) => (category === 'all' || entry.category === category) && `${entry.greeting} ${entry.response} ${entry.category}`.toLocaleLowerCase().includes(query));
  const pages = Math.max(1, Math.ceil(matches.length / greetingPageSize));
  greetingPage = Math.min(greetingPage, pages);
  const visible = matches.slice((greetingPage - 1) * greetingPageSize, greetingPage * greetingPageSize);
  $('#greetingList').innerHTML = visible.map((entry) => `<article class="greeting-card"><span class="library-tag">${escapeHtml(entry.category)}</span><h3>Greeting</h3><p class="greeting-text">${escapeHtml(entry.greeting)}</p><h3>Suggested response</h3><p>${escapeHtml(entry.response)}</p><div class="copy-actions"><button class="text-button" type="button" data-copy="greeting" data-id="${entry.id}">Copy greeting</button><button class="text-button" type="button" data-copy="response" data-id="${entry.id}">Copy response</button></div></article>`).join('');
  $('#greetingMeta').textContent = `${matches.length} of ${greetingEntries.length} greetings`;
  $('#greetingPageLabel').textContent = `Page ${greetingPage} of ${pages}`;
  $('#greetingPrev').disabled = greetingPage <= 1;
  $('#greetingNext').disabled = greetingPage >= pages;
  $('#greetingEmpty').hidden = matches.length > 0;
};
$('#greetingSearch').addEventListener('input', () => { greetingPage = 1; renderGreetings(); });
greetingCategory.addEventListener('change', () => { greetingPage = 1; renderGreetings(); });
$('#greetingPrev').addEventListener('click', () => { if (greetingPage > 1) { greetingPage--; renderGreetings(); } });
$('#greetingNext').addEventListener('click', () => { greetingPage++; renderGreetings(); });
$('#greetingList').addEventListener('click', async (event) => {
  const button = event.target.closest('[data-copy]');
  if (!button) return;
  const entry = greetingEntries.find((item) => item.id === button.dataset.id);
  if (!entry) return;
  const content = entry[button.dataset.copy];
  try {
    await navigator.clipboard.writeText(content);
    $('#copyStatus').textContent = `${button.dataset.copy === 'greeting' ? 'Greeting' : 'Response'} copied.`;
  } catch {
    $('#copyStatus').textContent = 'Copy was unavailable. Select and copy the text manually.';
  }
});
renderGreetings();

const answerQuestion = (question) => {
  const q = question.toLowerCase();
  const normalizedQuestion = q.replace(/[^\p{L}\p{N}₵]+/gu, ' ').trim();
  const faqMatch = faqQuestions.find((entry) => entry.question.toLowerCase().replace(/[^\p{L}\p{N}₵]+/gu, ' ').trim() === normalizedQuestion);
  if (faqMatch) return faqMatch.answer;
  if (/\b(faq|faqs|frequently asked|100 billion)\b/.test(q)) {
    return 'This site currently has a small starter FAQ collection. Supporting 100 billion FAQs requires a searchable backend and real data source. The FAQ page can load paginated results from an API, and I can answer from that connected FAQ data once it is configured.';
  }  if (/\b(price|prices|cost|costs|how much|cedi|cedis|gh[₵c])\b/.test(q)) {
    return 'Our indicative starting prices are: starter website GH₵1,500; device diagnosis GH₵50; basic Wi-Fi/router setup GH₵150; software setup GH₵200 per computer; logo GH₵350; flyer or poster GH₵120; stationery design GH₵100 per item; and social media graphic GH₵80. Scope and extra costs can change the final quote.';
  }
  if (/\b(website|web design|web development|site)\b/.test(q)) {
    return 'We build responsive websites for businesses, organisations and personal brands. A starter website of up to 5 pages starts at GH₵1,500. Domain, hosting and extra features may cost more.';
  }
  if (/\b(repair|computer|laptop|virus|troubleshoot|support|upgrade)\b/.test(q)) {
    return 'Computer diagnosis starts at GH₵50 per device. Repair work and replacement parts are quoted after the issue is assessed.';
  }
  if (/\b(network|wifi|wi-fi|router|internet)\b/.test(q)) {
    return 'Basic Wi-Fi or router setup starts at GH₵150. Equipment, cabling and larger office networks are quoted separately.';
  }
  if (/\b(logo|branding|flyer|poster|graphic|design|social media|business card|stationery)\b/.test(q)) {
    return 'Design starting prices: logo GH₵350, flyer or poster GH₵120, stationery design GH₵100 per item, and social media graphic GH₵80. Printing and broader branding packages are additional or quoted by scope.';
  }
  if (/\b(software|install|installation|office app|operating system)\b/.test(q)) {
    return 'Software setup starts at GH₵200 per computer. Any required software licence is not included in that service price.';
  }
  if (/\b(service|services|offer|do you do|what do you)\b/.test(q)) {
    return 'We offer website development, computer repairs and IT support, networking, software setup, logo and brand design, flyers, posters, business stationery and social media graphics. Starting prices are shown on the service cards.';
  }
  if (/\b(contact|phone|call|whatsapp|email|quote|talk)\b/.test(q)) {
    return 'You can call us on 055 308 3792 or 055 608 7962, email mrfams62@gmail.com, or use the WhatsApp button on this page. Share a few project details for a precise quote.';
  }
  if (/\b(hello|hi|hey|good morning|good afternoon|good evening)\b/.test(q)) {
    return `${getTimeGreeting()}! Welcome to EdgeNova. I can help with websites, IT support, networking, graphic design and starting prices. What do you need?`;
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
  }, 900);
});




