import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import localizedWorker, { isChineseDomain } from '../worker/localized.js';

function createAssets() {
  const requests = [];
  return {
    requests,
    async fetch(request) {
      const url = new URL(request.url);
      requests.push({ path: url.pathname, search: url.search, method: request.method });
      const files = {
        '/': { body: '<html lang="en">English homepage</html>', type: 'text/html' },
        '/zh/': { body: '<html lang="zh-CN">中文首页</html>', type: 'text/html' },
        '/zh/404/': { body: '<html lang="zh-CN">页面未找到</html>', type: 'text/html' },
        '/uploads/video.mp4': { body: 'video-data', type: 'video/mp4' },
        '/uploads/CV.pdf': { body: 'pdf-data', type: 'application/pdf' },
        '/_astro/styles.css': { body: 'body{}', type: 'text/css' },
      };
      const file = files[url.pathname];
      return new Response(request.method === 'HEAD' ? null : file?.body ?? '<html>Not found</html>', {
        status: file ? 200 : 404,
        headers: { 'content-type': file?.type ?? 'text/html', 'cache-control': 'public, max-age=60' },
      });
    },
  };
}

test('Chinese locale is limited to the exact .cn domains', () => {
  assert.equal(isChineseDomain('chen-yanjun.cn'), true);
  assert.equal(isChineseDomain('www.chen-yanjun.cn'), true);
  for (const hostname of ['chen-yanjun.com', 'www.chen-yanjun.com', 'evilchen-yanjun.cn', 'chen-yanjun.cn.evil.test']) {
    assert.equal(isChineseDomain(hostname), false);
  }
});

for (const hostname of ['chen-yanjun.cn', 'www.chen-yanjun.cn']) {
  test(`${hostname} serves Chinese at the root without redirecting`, async () => {
    const assets = createAssets();
    const response = await localizedWorker.fetch(new Request(`https://${hostname}/?ref=home`), { ASSETS: assets });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('location'), null);
    assert.equal(response.headers.get('content-language'), 'zh-CN');
    assert.match(await response.text(), /中文首页/);
    assert.deepEqual(assets.requests, [{ path: '/zh/', search: '?ref=home', method: 'GET' }]);
  });
}

test('.com stays English even with a Chinese browser preference', async () => {
  const assets = createAssets();
  const response = await localizedWorker.fetch(new Request('https://chen-yanjun.com/', {
    headers: { 'accept-language': 'zh-CN' },
  }), { ASSETS: assets });
  assert.equal(response.headers.get('content-language'), 'en');
  assert.match(await response.text(), /English homepage/);
});

test('an explicit Chinese preview path works without domain rewriting', async () => {
  const assets = createAssets();
  const response = await localizedWorker.fetch(new Request('https://chen-yanjun.com/zh/'), { ASSETS: assets });
  assert.equal(response.headers.get('content-language'), 'zh-CN');
  assert.match(await response.text(), /中文首页/);
});

test('HEAD and index.html aliases preserve their request semantics', async () => {
  const assets = createAssets();
  const response = await localizedWorker.fetch(new Request('https://chen-yanjun.cn/index.html', { method: 'HEAD' }), { ASSETS: assets });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-language'), 'zh-CN');
  assert.equal(await response.text(), '');
  assert.deepEqual(assets.requests, [{ path: '/zh/', search: '', method: 'HEAD' }]);
});

test('media, CV downloads, and stylesheets are not localized', async () => {
  for (const path of ['/uploads/video.mp4', '/uploads/CV.pdf', '/_astro/styles.css']) {
    const assets = createAssets();
    const response = await localizedWorker.fetch(new Request(`https://chen-yanjun.cn${path}`), { ASSETS: assets });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-language'), null);
    assert.equal(assets.requests[0].path, path);
    assert.equal(response.headers.get('cache-control'), 'public, max-age=60');
  }
});

test('Chinese error pages retain HTTP 404 rather than becoming soft 404s', async () => {
  const assets = createAssets();
  const response = await localizedWorker.fetch(new Request('https://chen-yanjun.cn/missing-page'), { ASSETS: assets });
  assert.equal(response.status, 404);
  assert.equal(response.headers.get('content-language'), 'zh-CN');
  assert.match(await response.text(), /页面未找到/);
  assert.deepEqual(assets.requests.map(request => request.path), ['/missing-page', '/zh/404/']);
});

test('English error pages stay English', async () => {
  const assets = createAssets();
  const response = await localizedWorker.fetch(new Request('https://chen-yanjun.com/missing-page'), { ASSETS: assets });
  assert.equal(response.status, 404);
  assert.equal(response.headers.get('content-language'), 'en');
  assert.match(await response.text(), /Not found/);
  assert.equal(assets.requests.length, 1);
});

test('country-specific media handling stays independent of domain language', async () => {
  const originalRewriter = globalThis.HTMLRewriter;
  let transforms = 0;
  globalThis.HTMLRewriter = class {
    on() { return this; }
    transform(response) { transforms++; return response; }
  };
  try {
    for (const [hostname, country, language] of [
      ['chen-yanjun.cn', 'US', 'zh-CN'],
      ['chen-yanjun.cn', 'CN', 'zh-CN'],
      ['chen-yanjun.com', 'CN', 'en'],
    ]) {
      const request = new Request(`https://${hostname}/`);
      Object.defineProperty(request, 'cf', { value: { country } });
      const response = await localizedWorker.fetch(request, { ASSETS: createAssets() });
      assert.equal(response.headers.get('content-language'), language);
    }
    assert.equal(transforms, 2);
  } finally {
    if (originalRewriter === undefined) delete globalThis.HTMLRewriter;
    else globalThis.HTMLRewriter = originalRewriter;
  }
});

test('pre-rendered languages have correct content, metadata, and shared links', async () => {
  const english = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
  const chinese = await readFile(new URL('../dist/zh/index.html', import.meta.url), 'utf8');
  assert.match(english, /<html lang="en">/);
  assert.match(chinese, /<html lang="zh-CN">/);
  const tabIcon = html => html.match(/<link rel="icon"[^>]*href="([^"]+)"/)?.[1];
  assert.match(tabIcon(english), /^\/_astro\/favicon\.[\w-]+\.png$/);
  assert.equal(tabIcon(chinese), tabIcon(english));
  assert.match(english, /rel="canonical" href="https:\/\/chen-yanjun.com"/);
  assert.match(chinese, /rel="canonical" href="https:\/\/chen-yanjun.cn"/);
  assert.match(english, /My research focuses on human-computer interaction/);
  assert.match(chinese, /我的研究方向为人机交互/);
  assert.match(chinese, /我重点关注如何通过可穿戴界面/);
  assert.match(chinese, /<title>陈彦君<\/title>/);
  assert.match(chinese, /你好，我叫陈彦君。/);
  assert.match(chinese, /韩腾教授/);
  assert.match(chinese, /我在中国科学院软件研究所担任研究助理/);
  assert.match(chinese, /欢迎与我合作，探索触觉、可穿戴设备和机器人技术！/);
  assert.match(english, /Hi, I am Yanjun Chen./);
  assert.match(english, /Prof. Teng Han/);
  assert.match(english, /at the Institute of Software, Chinese Academy of Sciences\./);
  assert.match(english, /Let’s collaborate on haptics, wearables, or robotics!/);
  assert.match(chinese, /下载简历（英文）/);
  assert.match(english, /<h2 class="section-title">Fun Projects<\/h2>/);
  assert.match(chinese, /<h2 class="section-title">趣味项目<\/h2>/);
  assert.match(chinese, /<span>视频<\/span>/);
  assert.match(chinese, /下载论文（PDF）/);
  assert.match(chinese, /查看出版页面（DOI）/);
  assert.doesNotMatch(chinese, /<span>(论文|原文)<\/span>/);
  assert.match(chinese, /NailBender: Exploring Nail Flexion for Haptic Input and Output/);
  assert.match(chinese, /Chutian Jiang\*/);
  assert.match(chinese, /<strong>Yanjun Chen<\/strong>\*/);
  assert.match(english, /<strong>Yanjun Chen<\/strong>\*/);
  const citationFields = html => [...html.matchAll(/<(?:h3|p) class="entry-(?:title|authors|venue|award)">([\s\S]*?)<\/(?:h3|p)>/g)]
    .map(match => match[0]);
  assert.ok(citationFields(chinese).length > 0);
  assert.deepEqual(citationFields(chinese), citationFields(english));
  assert.doesNotMatch(citationFields(chinese).join(''), /陈彦君|韩腾/);
  assert.match(chinese, /2026.10.07/);
  assert.match(chinese, /发表 NailBender 主题演讲/);
  assert.doesNotMatch(chinese, /活动中介绍 NailBender/);
  for (const html of [english, chinese]) {
    assert.match(html, /<span>pdf<\/span>/);
    assert.match(html, /<span>doi<\/span>/);
    assert.match(html, /<img src="\/uploads\/title_LOGO.png" alt="Yanjun Chen" class="brand-logo"/);
    assert.equal([...html.matchAll(/<p class="hero-bio"/g)].length, 3);
    assert.doesNotMatch(html, /href="https?:\/\/(?:english\.is\.cas\.cn|www\.iscas\.ac\.cn)\//);
    assert.match(html, /<p class="hero-collaboration">[^<]+<\/p>\s*<div class="hero-links">/);
    assert.equal([...html.matchAll(/<li class="news-item"/g)].length, 9);
    assert.match(html, /hreflang="zh-CN" href="https:\/\/chen-yanjun.cn\/"/);
    const news = html.match(/<aside class="news-sidebar"[\s\S]*?<\/aside>/)[0];
    assert.doesNotMatch(news, /<a\s/);
  }
  const links = html => [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map(match => match[1]).sort();
  assert.deepEqual(links(english), links(chinese));
});

test('the bilingual introduction keeps both research roles and degrees in the last paragraph', async () => {
  for (const [page, role, research, experience, degrees] of [
    ['index.html', 'I am a Ph.D. student', 'capture human touch and deliver tactile feedback',
      /^Before starting my Ph\.D\., I was an academic visitor in Prof\. Xing-Dong Yang’s group at Simon Fraser University.*research assistant with Prof\. Teng Han at the Institute of Software, Chinese Academy of Sciences/,
      'I received my M.S. from the University of Illinois Urbana-Champaign and my B.E. from Chengdu University of Information Technology.'],
    ['zh/index.html', '电气与计算机工程专业的博士生', '捕捉触摸动作并提供触觉反馈',
      /^此前，我曾在加拿大西蒙菲莎大学 Xing-Dong Yang 教授的实验室进行学术访问。访学前，我在中国科学院软件研究所担任研究助理.*韩腾教授/,
      '我在伊利诺伊大学厄巴纳-香槟分校获得理学硕士学位，在成都信息工程大学获得工学学士学位。'],
  ]) {
    const html = await readFile(new URL('../dist/' + page, import.meta.url), 'utf8');
    assert.doesNotMatch(html, /third-year|博士三年级/i);
    const paragraphs = [...html.matchAll(/<p class="hero-bio">([\s\S]*?)<\/p>/g)].map(m => m[1]);
    const [current, interests, background] = paragraphs.map(p => p.replace(/<[^>]+>/g, ''));
    assert.doesNotMatch(paragraphs.join(''), /UIUC/);
    assert.ok(current.includes(role));
    assert.ok(interests.includes(research));
    assert.match(background, experience);
    assert.ok(background.endsWith(degrees));
    assert.ok(paragraphs[2].includes('href="https://www.sfu.ca/~xingdong/"'));
    assert.ok(paragraphs[2].includes('href="https://scholar.google.co.jp/citations?user=kHKwQ9gAAAAJ&hl=en"'));
  }
});

test('News distinguishes the heading from muted semibold dates and left-aligned text', async () => {
  const css = await readFile(new URL('../src/styles/global.css', import.meta.url), 'utf8');
  const rule = name => css.match(new RegExp('(?:^|\\n)\\.' + name + '\\s*\\{([^}]*)\\}'))?.[1] ?? '';
  for (const name of ['hero-bio', 'news-date', 'news-text']) {
    assert.match(rule(name), /font-size:\s*1rem\s*;/, name);
  }
  assert.match(rule('news-title'), /font-size:\s*1\.125rem\s*;/);
  assert.match(rule('news-title'), /font-weight:\s*700\s*;/);
  assert.match(rule('news-title'), /border-bottom:\s*1px solid/);
  assert.match(rule('news-date'), /font-weight:\s*600\s*;/);
  assert.match(css, /--color-text-muted:\s*#64748b\s*;/);
  assert.match(rule('news-date'), /color:\s*var\(--color-text-muted\)\s*;/);
  assert.match(rule('news-text'), /color:\s*#475569\s*;/);
  assert.match(rule('news-text'), /line-height:\s*1\.6\s*;/);
  assert.match(rule('news-text'), /text-align:\s*left\s*;/);
  assert.match(rule('news-item'), /grid-template-columns:\s*minmax\(0,\s*1fr\)\s*;/);
  assert.doesNotMatch(css, /html:lang\(zh-CN\) \.news-item\s*\{[^}]*grid-template-columns/);
});

test('the December 8 qualifying exam milestone is the newest news in both languages', async () => {
  for (const [page, date, text, footer] of [
    ['index.html', '12/8/2026', 'Passed the ECE qualifying exam for Ph.D. candidacy at UIUC!', 'Last updated: 12/2026'],
    ['zh/index.html', '2026.12.08', '顺利通过了 UIUC 电气与计算机工程系的博士资格考试！', '最后更新：2026年12月'],
  ]) {
    const html = await readFile(new URL(`../dist/${page}`, import.meta.url), 'utf8');
    const firstNews = html.match(/<li class="news-item">[\s\S]*?<\/li>/)?.[0];
    assert.ok(firstNews?.includes(`<span class="news-date">${date}</span>`));
    assert.ok(firstNews.includes(`<span class="news-text">${text}</span>`));
    assert.ok(html.includes(footer));
  }
});

test('the earlier demo and presentation remain in order beneath the exam milestone', async () => {
  for (const [page, entries] of [
    ['index.html', [
      ['12/1/2026', 'Presented a demo at the XR Community Demo Day at UIUC.'],
      ['11/4/2026', 'Presented NailBender at UIST 2026.'],
    ]],
    ['zh/index.html', [
      ['2026.12.01', '在 UIUC 的 XR Community Demo Day 活动中进行了现场演示。'],
      ['2026.11.04', '在 UIST 2026 会议上发表 NailBender 主题演讲。'],
    ]],
  ]) {
    const html = await readFile(new URL(`../dist/${page}`, import.meta.url), 'utf8');
    const newsItems = [...html.matchAll(/<li class="news-item">[\s\S]*?<\/li>/g)];
    for (const [index, [date, text]] of entries.entries()) {
      assert.ok(newsItems[index + 1]?.[0].includes(`<span class="news-date">${date}</span>`));
      assert.ok(newsItems[index + 1][0].includes(`<span class="news-text">${text}</span>`));
    }
    assert.doesNotMatch(newsItems[1][0], /Strain2Force|NailBender/i);
  }
});

test('the August 10 M.S. conferral precedes the August 9 acceptance in both News lists', async () => {
  for (const [page, date, acceptanceDate, text] of [
    ['index.html', '8/10/2026', '8/9/2026', 'Earned my M.S. in Electrical and Computer Engineering from UIUC!'],
    ['zh/index.html', '2026.08.10', '2026.08.09', '获得 UIUC 电气与计算机工程专业的理学硕士学位！'],
  ]) {
    const html = await readFile(new URL(`../dist/${page}`, import.meta.url), 'utf8');
    const items = html.match(/<li class="news-item">[\s\S]*?<\/li>/g);
    const degree = items.findIndex(row => row.includes(text));
    assert.ok(degree >= 0 && items[degree].includes(`<span class="news-date">${date}</span>`));
    assert.ok(items.findIndex(row => row.includes(`<span class="news-date">${acceptanceDate}</span>`)) > degree);
  }
});

test('headers keep only the signature and language links; section anchors still work', async () => {
  for (const [path, locale] of [['../dist/index.html', 'en'], ['../dist/zh/index.html', 'zh-CN']]) {
    const html = await readFile(new URL(path, import.meta.url), 'utf8');
    const header = html.match(/<header\b[\s\S]*?<\/header>/)[0];
    assert.match(header, /<a href="\/" class="brand">/);
    assert.equal([...header.matchAll(/<a\s/g)].length, 3);
    assert.doesNotMatch(header, /site-nav|href="#/);
    assert.match(html, /<section id="home"/);
    assert.match(html, /<section id="publication"/);
    const languageSwitch = header.match(/<nav class="language-switch"[\s\S]*?<\/nav>/)[0];
    assert.match(languageSwitch, new RegExp(`data-language="${locale}"`));
    assert.match(languageSwitch, /href="https:\/\/chen-yanjun.com\/" lang="en" hreflang="en"/);
    assert.match(languageSwitch, /href="https:\/\/chen-yanjun.cn\/" lang="zh-CN" hreflang="zh-CN"/);
    assert.match(languageSwitch, new RegExp(`data-language="${locale}" aria-label="[^"]+" aria-current="true"`));
    assert.equal([...languageSwitch.matchAll(/aria-current="true"/g)].length, 1);
    assert.doesNotMatch(languageSwitch, /language-switch-indicator/);
    assert.match(languageSwitch, /class="language-switch-divider" aria-hidden="true">\/<\/span>/);
    assert.match(languageSwitch, />EN<\/a>/);
    assert.match(languageSwitch, />中<\/a>/);
  }
});
