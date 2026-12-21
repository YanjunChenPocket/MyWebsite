// English site-wide content lives here; Chinese copy is in src/i18n.ts.
// Edit the bio, title, or links without changing component code.

export const site = {
  // <head> metadata
  title: 'Yanjun Chen',
  description:
    'Yanjun Chen — Ph.D. student in Electrical and Computer Engineering at the University of Illinois Urbana-Champaign. Research in human-computer interaction, haptics, and wearable sensing.',
  url: 'https://chen-yanjun.com',

  // Header
  brand: 'Yanjun Chen',

  // Header logo image (placed in public/uploads/). Set to '' to use brand text instead.
  logoImage: '/uploads/title_LOGO.png',

  // Hero / About section
  hero: {
    name: 'Hi, I am Yanjun Chen.',
    photo: '/uploads/yanjun-portrait.webp',
    cvUrl: '/uploads/Yanjun_Chen.pdf?v=20261031',
    googleScholarUrl: 'https://scholar.google.com/citations?user=EvPrj_QAAAAJ',
    linkedinUrl: 'https://www.linkedin.com/in/yanjunc/',
    githubUrl: 'https://github.com/YanjunChenPocket',
    email: 'yanjunc2@illinois.edu',
    bio: `I am a Ph.D. student in <a href="https://ece.illinois.edu/" target="_blank" rel="noopener">Electrical and Computer Engineering</a> at the University of Illinois Urbana-Champaign, advised by <a href="https://www.craig-shultz.com/" target="_blank" rel="noopener">Prof. Craig Shultz</a> in the <a href="https://www.interactivedisplaylab.com/" target="_blank" rel="noopener">Interactive Display Lab</a>.`,
    interests: `My research focuses on human-computer interaction (HCI), particularly haptics and wearable sensing. I design and develop compact sensing and haptic systems that capture human touch and deliver tactile feedback. I am especially interested in creating wearable interfaces that enable natural interactions with both physical and digital environments.`,
    background: `Before starting my Ph.D., I was an academic visitor in <a href="https://www.sfu.ca/~xingdong/" target="_blank" rel="noopener">Prof. Xing-Dong Yang’s</a> group at Simon Fraser University. Prior to that, I worked as a research assistant with <a href="https://scholar.google.co.jp/citations?user=kHKwQ9gAAAAJ&hl=en" target="_blank" rel="noopener">Prof. Teng Han</a> at the Institute of Software, Chinese Academy of Sciences. I received my M.S. from the University of Illinois Urbana-Champaign and my B.E. from Chengdu University of Information Technology.`,
    collaboration: 'Let’s collaborate on haptics, wearables, or robotics!',
  },

  // Footer
  footer: `© ${new Date().getFullYear()} by Yanjun Chen | Last updated: 12/2026`,
};
