// Plain-language services; original identity and destinations are retained.
const profile = require('../../data/connect-defaults.json');
const original = require('../../docs/card-links.json');
const links = { ...profile, ...original.identity_links, photo: '/assets/identity/olamilekan-portrait.jpeg', cv: '/' + original.destinations['technical-cv'], report: '/' + original.destinations['aladdin-bot-report'] };
// The owner confirmed this direct event and its 30-minute duration.
const homepageBooking = { label: 'Book a free 30-minute session', url: 'https://calendly.com/ola_crrypt/ola' };
const brand = { name: 'Olamilekan Alaga', alias: '⭕️La_Crrypt💰₿', handle: '@Ola_Crrypt', avatar: '/assets/identity/ola-crrypt-azuki.jpeg' };
const navigation = [['Home', '/'], ['Web2', '/web2'], ['Web3', '/web3'], ['Selected Work', '/work'], ['About', '/about'], ['Insights', '/insights'], ['Contact', '/contact']];
const markets = {
  web2: {
    colour: 'sage', alternate: 'peach', eyebrow: 'WEB2 · FOR BUSINESS OWNERS & TEAMS',
    title: 'Less guesswork. A better-run business.',
    description: 'Whether you run a restaurant, a construction company or another business, I can help you keep better records, understand your costs and make everyday work easier.',
    action: 'Discuss your business needs',
    services: [
      ['Get your records organised', 'Are orders, deliveries and payments scattered across paper, messages and spreadsheets? I help you plan a clear way to keep them together.', 'a plan for how your records, staff and day-to-day tasks fit together.'],
      ['Understand your money and customers', 'Which jobs or products make money? What do customers buy most? I turn your records into clear reports that help you answer these questions.', 'easy-to-read reports showing sales, costs and the numbers that matter to your business.'],
      ['Make everyday work easier', 'Does your team spend hours copying information or chasing updates? I build tools that help people record information once and find it when they need it.', 'a working tool or an early version to try, built around an agreed business task.'],
      ['Plan your next move', 'Should you order more stock, hire more people or offer a new service? I study your records and market to help you make a better-informed decision.', 'research findings, practical recommendations and a clear account of what is still uncertain.'],
    ],
    ctaTitle: 'What would make your business easier to run?',
    ctaCopy: 'Tell me what takes too much time, costs too much or is difficult to keep track of.',
  },
  web3: {
    colour: 'lavender', alternate: 'blue', eyebrow: 'WEB3 · FOR FOUNDERS, PROTOCOLS & ECOSYSTEMS',
    title: 'Understand your users. Help your product grow.',
    description: 'I help Web3 founders find out what users need, why they stay or leave, and how research, campaigns and partnerships can support growth.',
    action: 'Discuss your growth needs',
    services: [
      ['User & market research', 'Who uses your product, what do they do and where do they go next? I study blockchain activity, competing products and user behaviour.', 'a research report explaining the patterns, the evidence and what they could mean for your product.'],
      ['Growth planning', 'Is the problem awareness, getting started or giving people a reason to return? I help you find what is holding growth back.', 'a focused plan for reaching the right users and testing what helps them use your product.'],
      ['Campaigns & community', 'Do you need creators, community activities or a launch campaign? I plan and coordinate work around the people your product is meant to serve.', 'a campaign plan with audiences, activities, responsibilities and ways to measure progress.'],
      ['Partnership research', 'Which businesses could become customers, partners or useful providers? I research possible connections and explain why they may make sense.', 'a shortlist of relevant businesses, the reasons to approach them and questions to check first.'],
    ],
    ctaTitle: 'What is holding your product back?',
    ctaCopy: 'Let’s talk about your users, your next campaign or a partnership you want to explore.',
  },
};
const background = [
  ['MSc Data Science', 'University of Greenwich'],
  ['BSc Chemistry Education', 'University of Ilorin'],
  ['Blockchain Data Analyst internship', 'deBridge · November 2025–February 2026. Competitor and market research; private research details remain under NDA.'],
  ['Web3 experience since 2022', 'Community work, campaign coordination and partnerships, including Breshna, SEND and PRINT3R.'],
  ['Independent research & product development', 'Building practical tools and studying how people and businesses use them.'],
];
const philosophy = [
  ['D', 'Desire', 'What people want.', 'peach'],
  ['B', 'Behaviour', 'What people repeatedly do, ask for or struggle with.', 'lavender'],
  ['B', 'Business', 'Opportunities to solve their problems.', 'sage'],
];
const metadata = {
  home: ['I help products grow through community, data and research.', 'Olamilekan Alaga · Data Scientist · Web3 Growth · On-chain Research. Hear from an EdenFi founder and book a conversation about your project.'],
  web2: ['Services for business owners', 'Organise your records, understand your costs and customers, make everyday work easier and plan your next move.'],
  web3: ['Services for Web3 founders', 'User research, growth planning, campaigns, community and partnership research from Olamilekan Alaga.'],
  work: ['Selected Work', 'Campaign records, research, dashboards and prototypes. See the work, my contribution and the limits of the evidence.'],
  about: ['About Olamilekan', 'Data Scientist and business researcher Olamilekan Alaga, also known as ⭕️La_Crrypt💰₿. Desire, Behaviour, Business guides the work.'],
  insights: ['Research & Insights', 'Research reports and practical questions about people, products and business. Read the findings alongside their limits.'],
  contact: ['Contact · Let’s work together', 'Discuss a business problem, research project, Web3 campaign or partnership. Employment, consulting and contract enquiries welcome.'],
  menu: ['Navigation', 'Explore services, selected work, research and contact options from Olamilekan Alaga.'],
};
module.exports = { links, homepageBooking, brand, navigation, markets, background, philosophy, metadata };
