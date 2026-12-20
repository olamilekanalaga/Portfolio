// Copy and ordering transcribed from the owner's latest Figma frames.
const profile = require('../../data/connect-defaults.json');
const links = { ...profile, github: 'https://github.com/olamilekanalaga', report: '/assets/reports/Aladdin_Bot_Results_Report.pdf' };
const navigation = [['Home', '/'], ['Web2', '/web2'], ['Web3', '/web3'], ['About', '/about'], ['Insights', '/insights'], ['Contact', '/contact']];
const markets = {
  web2: {
    colour: 'sage', alternate: 'peach', eyebrow: 'WEB2 · BUSINESS SYSTEMS & DATA',
    title: 'Better systems. Better business decisions.',
    description: 'I help business owners and management teams connect their records, understand performance and design software that improves operations.',
    action: 'Discuss your business needs',
    services: [
      ['Business Systems & ERP', 'Replace fragmented records and manual handovers with a connected workflow.', 'process maps, requirements, role definitions and an ERP workflow design.'],
      ['Data Analytics & Reporting', 'Understand what is happening across revenue, costs and operations.', 'KPI definitions, dashboards and analysis your team can use.'],
      ['Software & Workflow Automation', 'Reduce repetitive administration and build tools around real business needs.', 'a scoped application, prototype or automation implementation.'],
      ['Market & Operational Research', 'Understand customer demand, operating costs and opportunities before investing.', 'research findings, practical recommendations and testable next steps.'],
    ],
    evidenceTitle: 'DJ Civils · multi-site operations',
    evidence: 'Independently built a delivery-recording application used by site teams. The wider construction ERP workflows are currently in design.',
    ctaTitle: 'Let’s improve how your business operates.',
    ctaCopy: 'Share the process, data or recurring problem you want to improve.',
  },
  web3: {
    colour: 'lavender', alternate: 'blue', eyebrow: 'WEB3 · RESEARCH, GROWTH & PARTNERSHIPS',
    title: 'Understand users. Grow adoption.',
    description: 'I help protocols, founders and ecosystem teams turn research into growth, effective campaigns and relevant partnerships.',
    action: 'Discuss your growth needs',
    services: [
      ['On-chain & Market Research', 'Understand wallets, transactions, user activity and competitor behaviour.', 'SQL-based analysis, research reports and actionable market insights.'],
      ['Growth & Adoption Strategy', 'Find what is limiting product adoption and where new users can come from.', 'audience research, growth priorities and a distribution plan.'],
      ['Campaigns & Community', 'Plan campaigns around the people who are most likely to use your product.', 'campaign strategy, creator or ambassador plans and measurement.'],
      ['Partnerships & Ecosystem Research', 'Find complementary founders, projects and distribution partners.', 'ecosystem mapping, opportunity research and partnership outreach strategy.'],
    ],
    evidence: 'deBridge blockchain data analysis internship; Web3 growth and campaign work since 2022, including Breshna, SEND and PRINT3R.',
    ctaTitle: 'Let’s find the next growth opportunity.',
    ctaCopy: 'Share your product, audience or growth challenge.',
  },
};
const background = [
  ['MSc Data Science', 'University of Greenwich'],
  ['BSc Chemistry Education', 'University of Ilorin'],
  ['Blockchain Data Analyst internship', 'deBridge · NDA-safe competitor and market research'],
  ['Web3 experience since 2022', 'Community growth, campaign strategy and partnerships'],
  ['Independent research & product development', 'Exploring economic questions through data and practical systems'],
];
const philosophy = [
  ['D', 'Desire', 'What people want.', 'peach'],
  ['B', 'Behaviour', 'What people repeatedly do, ask for or struggle with.', 'lavender'],
  ['B', 'Business', 'Opportunities to solve their problems.', 'sage'],
];
const metadata = {
  home: ['Better business through data.', 'Business Systems Analysis, Data Science, Software Development and Web3 Growth. Research-led services from Olamilekan Alaga.'],
  web2: ['Web2 · Business Systems & Data', 'Business systems and ERP, data analytics, workflow automation, and market research for businesses and management teams.'],
  web3: ['Web3 · Research, Growth & Partnerships', 'On-chain research, growth and adoption strategy, campaigns, community and ecosystem partnerships for Web3 teams.'],
  about: ['About · Research-led. Business-focused.', 'Meet Olamilekan Alaga: Data Scientist, business systems analyst and software developer guided by Desire, Behaviour, Business.'],
  insights: ['Research & Insights', 'Research reports, analytical methods and economic thinking. Explore the evidence and the DBB philosophy behind the work.'],
  contact: ['Contact · Let’s work together', 'Discuss business systems, data, software or Web3 growth. Employment, consulting, contracts and partnership enquiries.'],
  menu: ['Navigation', 'Explore services, research and contact options from Olamilekan Alaga.'],
};
module.exports = { links, navigation, markets, background, philosophy, metadata };
