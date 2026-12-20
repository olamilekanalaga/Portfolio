const { links, markets, background, philosophy } = require('./content.cjs');
const { paragraph: p, heading: h, eyebrow, link, hero, panel, cta, navigationLinks } = require('./components.cjs');

function home() {
  return hero({ title: 'Better business through data.', label: 'OLAMILEKAN ALAGA · MSc DATA SCIENCE', description: 'I help businesses improve operations and build better systems, and Web3 teams understand their markets and grow adoption.', action: ['Explore my services', '#services'], style: 'home' }) +
    `<section class="market-section" id="services" data-section="markets" aria-labelledby="market-heading"><h2 id="market-heading">Choose the support you need</h2><div class="market-grid">` +
    [['sage', 'WEB2 · FOR BUSINESSES', 'Improve your business operations', 'Business systems, ERP, analytics and workflow automation.', 'Explore Web2 services →', '/web2'], ['lavender', 'WEB3 · FOR PROTOCOLS & FOUNDERS', 'Understand users. Grow adoption.', 'On-chain research, growth strategy, campaigns and partnerships.', 'Explore Web3 services →', '/web3']].map(([colour, label, title, copy, action, href]) => `<article class="panel market-card ${colour}">${eyebrow(label)}${h(title, 3)}${p(copy)}${link(action, href)}</article>`).join('') + '</div></section>' +
    cta('Have a business problem to solve?', 'Tell me what you want to improve. We can identify the right approach together.');
}
function market(key) {
  const m = markets[key];
  return hero({ title: m.title, description: m.description, label: m.eyebrow, colour: m.colour, action: [m.action, '/contact'], style: 'market' }) +
    `<section class="services-section" data-section="services" aria-labelledby="services-title"><h2 id="services-title">Services</h2><div class="service-grid">` +
    m.services.map(([title, problem, deliverable], i) => `<article class="panel service-card ${i % 2 ? m.alternate : m.colour}">${h(title, 3)}${p(problem)}${p('You get: ' + deliverable, 'deliverable')}</article>`).join('') + '</div></section>' +
    panel({ label: 'RELEVANT EXPERIENCE', title: m.evidenceTitle, body: p(m.evidence), className: 'evidence', attrs: 'data-section="evidence"' }) +
    cta(m.ctaTitle, m.ctaCopy, 'Start a conversation', m.colour);
}
function about() {
  return `<div class="about-intro" data-section="hero">` + hero({ title: 'Research-led. Business-focused.', label: 'ABOUT OLAMILEKAN ALAGA', description: 'I work at the intersection of Business Systems Analysis, Data Science, Software Development and Web3 Growth. I hold an MSc in Data Science from the University of Greenwich.', colour: 'peach' }) +
    `<aside class="panel identity-card blue" aria-label="Professional identity"><p class="identity-name">Olamilekan<br>Alaga</p><p class="identity-title">Data Scientist</p>${p('Business & Economic Intelligence')}</aside></div>` +
    panel({ label: 'THE QUESTIONS BEHIND MY WORK', title: 'I follow economic activity.', attrs: 'data-section="approach"', body: p('My approach is research-led: understand what people and businesses need, how they behave, and where better systems, data and partnerships can create value.') + p('I use data science, research and software to make those patterns easier to observe. I want the result to help someone make a better business decision—not simply produce another dashboard.') }) +
    `<section class="dbb-section" id="dbb" data-section="dbb" aria-labelledby="dbb-title">${eyebrow('THE PHILOSOPHY BEHIND MY WORK')}<h2 id="dbb-title">DBB: Desire. Behaviour. Business.</h2>${p('I study what people want, observe their behaviour and use data to discover business opportunities.')}<div class="dbb-grid">` +
    philosophy.map(([letter, title, copy, colour]) => `<article class="panel dbb-card ${colour}"><div class="dbb-heading"><span aria-hidden="true">${letter}</span>${h(title, 3)}</div>${p(copy)}</article>`).join('') +
    `</div>${p('Data science helps me observe behaviour. Economics helps me understand it. Software helps me capture it. Business turns that understanding into value.')}</section>` +
    panel({ label: 'PROFESSIONAL BACKGROUND', title: 'Learning, research and practice.', attrs: 'data-section="background"', className: 'background-panel', body: background.map(([title, copy]) => h(title, 3) + p(copy)).join('') }) +
    panel({ label: 'CAPABILITIES SUPPORTING THE SERVICES', title: 'The tools behind the thinking.', colour: 'sage', attrs: 'data-section="capabilities"', body: p('Business Systems Analysis · Data Science · Software Development · Web3 Growth · Economic Research · Predictive Analytics · Data Engineering · Strategic Partnerships'.replaceAll(' · ', ' \u200b· ')) }) +
    cta('Let’s work on a question that matters.', 'Open to Business Systems Analysis, Business Operations, Data Analytics, ERP and workflow projects, and research-led Web3 growth and partnerships.', 'Start a conversation', 'lavender');
}
function insights() {
  return hero({ title: 'Better questions. More useful answers.', label: 'RESEARCH & INSIGHTS', description: 'Research reports, methods and the economic questions behind my work. Read the evidence alongside its limits.', colour: 'lavender' }) +
    panel({ label: 'EXISTING RESEARCH REPORT · 5 PAGES', title: 'What happens after an alert?', colour: 'blue', className: 'report-panel', attrs: 'data-section="report"', body: p('The Aladdin Alert Bot report examines token outcomes, observation windows and data quality. It documents 11,142 unique alerted tokens in a supplied export.') + '<hr>' + p('Snapshot: 15 September 2026. Observed outcomes are not executed trading returns. The report covers the bot, not the terminal.', 'evidence-note') + link('Read the report →', links.report) }) +
    panel({ label: 'THE LENS BEHIND THE RESEARCH', title: 'Observe before assuming.', attrs: 'data-section="method"', body: p('A transaction tells us something happened. Understanding why takes context, better questions and careful interpretation. DBB connects what people want, what they repeatedly do and the opportunities to solve their problems.') + link('Read about DBB →', '/about#dbb') }) +
    cta('Have a question worth investigating?', 'Discuss a research brief, collaboration or employment opportunity.', 'Request research support', 'lavender');
}
function contact() {
  return hero({ title: 'Tell me what you need.', label: 'LET’S WORK TOGETHER', description: 'Share your business problem, research question or growth opportunity. We’ll discuss the right scope and approach.', action: ['Book a conversation', links.meeting] }) +
    `<section class="enquiry-section" data-section="enquiries" aria-labelledby="enquiry-title">${eyebrow('WORK WITH ME')}<h2 id="enquiry-title">Choose the conversation.</h2><div class="enquiry-grid">` +
    [['Web2', 'sage', 'Systems, data & operations', 'Tell me about the workflow, data or business problem you want to solve.'], ['Web3', 'lavender', 'Research, growth & partnerships', 'Tell me about your product, users or ecosystem goals.']].map(([market, colour, title, copy]) => `<article class="panel enquiry-card ${colour}">${eyebrow(market.toUpperCase() + ' SERVICES')}${h(title, 3)}${p(copy)}${link('Enquire about ' + market + ' →', 'mailto:' + links.email + '?subject=' + encodeURIComponent(market + ' services enquiry'))}</article>`).join('') + '</div></section>' +
    panel({ label: 'GET IN TOUCH', title: 'A direct line.', colour: 'blue', className: 'contact-links', attrs: 'data-section="contact-links"', body: [[links.email, 'mailto:' + links.email], ['LinkedIn →', links.linkedin], ['X / Twitter →', links.x], ['Telegram →', links.telegram], ['GitHub →', links.github], ['Digital business card →', '/connect']].map(([label, href]) => link(label, href)).join('') });
}
function menu() {
  return `<main class="navigation-menu" id="main"><h1>Olamilekan Alaga</h1><nav aria-label="All pages">${navigationLinks('/menu')}</nav></main>`;
}
module.exports = { home, web2: () => market('web2'), web3: () => market('web3'), about, insights, contact, menu };
