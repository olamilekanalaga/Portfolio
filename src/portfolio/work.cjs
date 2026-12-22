// Sources: archived production homepage and docs/CAMPAIGN_CONTENT_NOTES.md.
// Programme figures must never be presented as personally attributable results.
const { destinations: urls } = require('../../docs/card-links.json');
const campaigns = [
  {
    id: 'send', name: 'SEND', title: 'A creator and community programme', colour: 'blue', logo: '/assets/logos/send-app.jpeg', url: urls.send,
    question: 'How can creators and community activity help people discover a wallet?',
    role: 'Campaign coordination. Role context: Lead Ambassador / KOL Growth, June 2023–November 2024. This role period is separate from the programme duration.',
    metrics: [['Programme duration', '12 months'], ['Estimated contributors', '200–300'], ['Community members', '≈ 5,000'], ['Sendtags', '20,000'], ['Estimated annual token reward value', '≈ $200,000']],
    note: 'Token reward value is not verified cash distribution.',
    details: ['Rewards were in $SEND tokens and varied with activity and team assessment. The valuation price and date were not supplied.', 'Contributors, community members and Sendtags are different measures; they are not added together.', 'An earlier record gave a 3,000–5,000 community range. The owner’s later clarification of approximately 5,000 is used here.'],
  },
  {
    id: 'breshna', name: 'Breshna', title: 'Helping creators introduce a game-making product', colour: 'peach', logo: '/assets/logos/breshna.jpeg', url: urls.breshna,
    question: 'What could encourage a referred user to create their first game?',
    role: 'Campaign coordination. Role context: Lead Ambassador / Web3 Gaming Community Growth, January–April 2023. These role dates are not asserted as exact campaign dates.',
    metrics: [['Campaign duration', '6 months'], ['Reported participants', '1,000'], ['Referred game-creating users', '100,000'], ['Campaign budget', '$100,000'], ['Reward per qualifying referral', '$1']],
    note: 'Campaign budget is not a verified payout total.',
    details: ['The 100,000 figure is an aggregate across participating creators, not a result attributed to one person.', 'The $1 reward applied to a referred user’s qualifying first-game creation. Registration alone did not qualify.', 'Campaign-specific payout records were not supplied. Wider company growth posts do not independently verify these campaign results.', 'The current owner-supplied record reports 1,000 participants; an older evidence note says the creator count was not supplied.'],
  },
  {
    id: 'print3r', name: 'PRINT3R', title: 'Creator programme and product participation', colour: 'lavender', logo: '/assets/logos/print3r-logo.jpeg', url: urls.print3r,
    question: 'How can a creator programme introduce people to a product?',
    role: 'Campaign coordination. Role context: Lead Ambassador, March 2023–January 2024. Role tenure is not the campaign duration.',
    metrics: [['Reported participants', '150'], ['Reported campaign spend', '$25,000']],
    note: 'Spend is not verified creator-reward distribution.',
    details: ['The creator programme and the Goblin Mode competition are separate. A competition payout cap is not money actually paid.', 'Actual competition rewards, attributable new users and participant profitability are not established. No campaign duration is claimed.', 'An older note estimated approximately 25 ambassadors; the current owner-supplied record reports 150 participants. Supporting documentation is incomplete.', 'This is historical work, not an IFAGRITHM client engagement.'],
  },
];
const projects = [
  {
    id: 'debridge', name: 'deBridge', logo: '/assets/logos/debridge.jpeg', colour: 'sage', status: 'Completed internship · November 2025–February 2026',
    question: 'Which products do people use to move money between blockchains?',
    description: 'During my blockchain data analyst internship, I supported competitor and market research using records of transactions and money moving between blockchains.',
    note: 'Research details are withheld under NDA. No private report or unsupported business result is published.',
    action: 'deBridge on X →', url: urls.debridge,
  },
  {
    id: 'nansen', name: 'Nansen / AlphaTrail', logo: '/assets/logos/nansen-ai.jpeg', colour: 'blue', status: 'Research demo · offline',
    question: 'Which apps do people use before and after moving their funds?',
    description: 'A research demo using Nansen data to follow wallet activity before and after a bridge transaction. The patterns can help identify applications worth investigating for a possible partnership.',
    note: 'API/product-demo work, not employment at Nansen. The demo is offline; possible partnerships are research leads, not confirmed relationships.',
    action: 'Nansen on X →', url: urls.nansen,
  },
  {
    id: 'superteam', name: 'Superteam UK', logo: '/assets/logos/superteam-uk.jpeg', colour: 'blue', status: 'Startup directory & analytics dashboard',
    question: 'Which startups are being built, and what stage have they reached?',
    description: 'A startup directory and dashboard that make it easier to explore the Superteam UK ecosystem and compare stages of startup development.',
    image: '/assets/previews/superteam-uk-light-preview.png', imageWidth: 1280, imageHeight: 521, alt: 'Original Superteam UK startup analytics dashboard',
    note: 'Supplied project snapshot, not current live counts.', action: 'Open the startup directory →', url: urls.superteam,
  },
  {
    id: 'aladdin-terminal', name: 'Aladdin Research Lab / Terminal', logo: '/assets/identity/aladdin-logo.jpeg', colour: 'lavender', status: 'Research prototype · live demo unavailable',
    question: 'What can wallet activity tell us about how people use a product?',
    description: 'A research tool for exploring wallet activity, token patterns and questions about blockchain use. Data science and machine-learning experiments support the research.',
    image: '/assets/previews/aladdin-research-terminal.jpg', imageWidth: 1280, imageHeight: 590, alt: 'Original Aladdin research terminal showing wallet behaviour labels',
    note: 'The screenshot contains demo data. Trained-model capabilities are not presented as verified. This terminal is separate from the alert bot.', action: 'View the original screenshot →', url: '/assets/previews/aladdin-research-terminal.jpg', originalUrl: urls['aladdin-terminal'],
  },
  {
    id: 'aladdin-alert-bot', name: 'Aladdin Alert Bot', logo: '/assets/identity/aladdin-logo.jpeg', colour: 'peach', status: 'Separate alert-bot case study',
    question: 'What happened to tokens after the bot sent an alert?',
    description: 'Token monitoring and Telegram alerts, followed by an analysis of observed outcomes. The report covers 11,142 unique alerted tokens in a supplied export.',
    image: '/assets/previews/aladdin-bot-results-landscape.png', imageWidth: 1672, imageHeight: 941, alt: 'Original Aladdin Alert Bot visual report with observed token milestones and charts',
    note: 'Snapshot: 15 September 2026. Baseline and observation gaps apply. These are export-based observations, not executed trading returns, profits or win rates. The report covers the bot, not the terminal.', action: 'Read the five-page report →', url: '/' + urls['aladdin-bot-report'], secondary: ['Telegram community →', urls['aladdin-bot']],
  },
  {
    id: 'ifagrithm', name: 'IFAGRITHM', logo: '/assets/ifagrithm/ifagrithm-logo.jpg', colour: 'sage', status: 'Prototype · live demo unavailable',
    question: 'How can research help founders and creators plan better campaigns?',
    description: 'A research and campaign-planning prototype exploring products, markets and user behaviour. My role is Lead Researcher.',
    image: '/assets/previews/ifagrithm-access.png', imageWidth: 1280, imageHeight: 843, alt: 'Original IFAGRITHM access page with Creator, Founder and Demo workspaces',
    note: 'Historical campaign records are kept separate from fictional or illustrative product examples. This is a prototype, not proof of paying clients or product adoption.', action: 'View the original screenshot →', url: '/assets/previews/ifagrithm-access.png', originalUrl: urls['ifagrithm-prototype'],
  },
];
const otherWork = [
  ['Mode Network', 'mode-network.jpeg', 'mode'], ['Kaito', 'kaito-ai.jpeg', 'kaito'], ['Caldera', 'caldera.jpeg', 'caldera'], ['Huma Finance', 'huma-finance.jpeg', 'huma'], ['Loudio', 'loudio.jpeg', 'loudio'], ['SOON', 'soon.png', 'soon'], ['Sonic', 'sonic-svm.jpeg', 'sonic'], ['Notcoin', 'notcoin.jpeg', 'notcoin'], ['Wallchain', 'wallchain.jpeg', 'wallchain'], ['Hey Elsa', 'hey-elsa.jpeg', 'elsa'], ['Klout', 'klout.jpeg', 'klout'], ['MultiBank Group', 'mbg.jpeg', 'mbg'], ['EdenFi', 'edenfi.jpg', 'edenfi'], ['idOS', 'idos.jpg', 'idos'], ['Anoma', 'anoma.jpg', 'anoma'], ['Axis Robotics', 'axis-robotics.jpg', 'axis-robotics'],
].map(([name, image, key]) => ({ name, logo: '/assets/logos/' + image, url: urls[key] }));
module.exports = { campaigns, projects, otherWork };
