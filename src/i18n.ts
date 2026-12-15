import { site } from './config';

export type Locale = 'en' | 'zh-CN';

const chineseSite = {
  ...site,
  title: '陈彦君',
  description: '陈彦君，伊利诺伊大学厄巴纳-香槟分校电气与计算机工程专业博士生，研究方向为人机交互、触觉技术与可穿戴感知。',
  url: 'https://chen-yanjun.cn',
  hero: {
    ...site.hero,
    name: '你好，我是陈彦君。',
    bio: `我目前是伊利诺伊大学厄巴纳-香槟分校<a href="https://ece.illinois.edu/" target="_blank" rel="noopener">电气与计算机工程</a>专业的博士生，在 <a href="https://www.interactivedisplaylab.com/" target="_blank" rel="noopener">Interactive Display Lab</a> 从事研究，导师是 <a href="https://www.craig-shultz.com/" target="_blank" rel="noopener">Craig Shultz 教授</a>。`,
    interests: '我的研究方向是人机交互（HCI），重点关注触觉技术与可穿戴感知。我设计并开发小型化的传感与触觉系统，用于捕捉触摸动作并提供触觉反馈。我尤其关注如何通过可穿戴界面，让人们更自然地与物理世界和数字环境交互。',
    background: `读博前，我曾在加拿大西蒙菲莎大学 <a href="https://www.sfu.ca/~xingdong/" target="_blank" rel="noopener">Xing-Dong Yang 教授</a>的课题组进行学术访问。此前，我在<a href="https://www.iscas.ac.cn/" target="_blank" rel="noopener">中国科学院软件研究所</a>担任研究助理，与<a href="https://scholar.google.co.jp/citations?user=kHKwQ9gAAAAJ&hl=en" target="_blank" rel="noopener">韩腾教授</a>合作。我在伊利诺伊大学厄巴纳-香槟分校获得理学硕士学位，在成都信息工程大学获得工学学士学位。`,
  },
  footer: `© ${new Date().getFullYear()} 陈彦君 | 最后更新：2026年12月`,
};

const messages = {
  en: {
    publications: 'Publications', demonstrations: 'Demonstrations',
    news: 'NEWS', newsScroll: 'Recent news. Scroll for more.',
    email: 'Email', emailTitle: 'Send Email', cv: 'CV', cvTitle: 'Download CV',
    scholar: 'Google Scholar', video: 'video', playVideo: 'Play video',
    pdf: 'pdf', doi: 'doi', pdfTitle: 'Download paper (PDF)', doiTitle: 'View publication (DOI)',
    pdfSoon: 'PDF coming soon', doiSoon: 'DOI coming soon',
    previewSoon: 'preview coming soon', soon: 'SOON',
    notFoundTitle: 'Page Not Found', notFound: 'Page not found.', backHome: '← Back to home',
  },
  'zh-CN': {
    publications: '学术论文', demonstrations: '项目展示',
    news: '最新动态', newsScroll: '最新动态，滚动查看更多。',
    email: '邮箱', emailTitle: '发送邮件', cv: '简历', cvTitle: '下载简历（英文）',
    scholar: 'Google 学术', video: '视频', playVideo: '播放视频',
    pdf: '论文', doi: '原文', pdfTitle: '下载论文（PDF）', doiTitle: '查看出版页面（DOI）',
    pdfSoon: '论文 PDF 即将公开', doiSoon: 'DOI 即将公开',
    previewSoon: '预览即将公开', soon: '敬请期待',
    notFoundTitle: '页面未找到', notFound: '抱歉，未找到此页面。', backHome: '← 返回首页',
  },
};

export function getSite(locale: Locale = 'en') {
  return locale === 'zh-CN' ? chineseSite : site;
}

export function getMessages(locale: Locale = 'en') {
  return messages[locale];
}

export function formatNewsDate(date: string, locale: Locale) {
  if (locale === 'en') return date;
  const [month, day, year] = date.split('/');
  return `${year}.${month.padStart(2, '0')}.${day.padStart(2, '0')}`;
}
