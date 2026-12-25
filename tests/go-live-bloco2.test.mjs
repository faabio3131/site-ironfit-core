import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Go-Live Bloco 2 (24/12/2026): política comercial travada pelo proprietário,
// alinhada aos Termos de Uso 2026-11-28.
const TRIAL = '30 dias grátis, sem cartão, até 15 alunos ativos';
const APP_TRIAL = 'https://app.ironfitcore.com.br/?iniciar-teste=1';
const WHATSAPP = '5511978350851';
const html = readFileSync('index.html', 'utf8');
const css = readFileSync('assets/site.css', 'utf8');
const widget = readFileSync('assets/fm-chat-widget.js', 'utf8');

function textFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (name === '.git' || name === 'node_modules') return [];
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return textFiles(full);
    return /\.(html|js|mjs|css|md|txt|xml|json)$/.test(name) ? [full] : [];
  });
}

test('nenhuma menção residual ao prazo antigo do teste em todo o site', () => {
  for (const file of textFiles('.').filter((f) => !f.endsWith('go-live-bloco2.test.mjs'))) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /\b(14|catorze|quatorze)\s*(dias|days)\b/i, file);
  }
});

test('hero, como começar, planos, FAQ e CTA final dizem 30 dias grátis, sem cartão, até 15 alunos ativos', () => {
  const sections = {
    hero: html.match(/<section class="phero">[\s\S]*?<\/section>/)?.[0],
    comoComecar: html.match(/<section class="sec soft" id="como-comecar">[\s\S]*?<\/section>/)?.[0],
    planos: html.match(/<section class="sec soft" id="planos">[\s\S]*?<\/section>/)?.[0],
    faq: html.match(/<section class="sec " id="duvidas">[\s\S]*?<\/section>/)?.[0],
    ctaFinal: html.match(/<div class="cta">[\s\S]*?<\/div>\s*<\/div>\s*<\/section>/)?.[0],
  };
  for (const [name, section] of Object.entries(sections)) {
    assert.ok(section, 'seção ausente: ' + name);
    assert.ok(section.includes(TRIAL), 'texto do teste ausente em ' + name);
  }
  assert.match(sections.faq, /<summary>Como funciona o teste grátis\?<\/summary>/);
  assert.match(sections.faq, /10 gerações de treino por IA e 20 assistências de IA por mês/);
  assert.match(html, /<meta name="description" content="[^"]*30 dias grátis, sem cartão, até 15 alunos ativos/);
});

test('quatro planos oficiais, em ordem, com valores mensais, anuais e limites', () => {
  const plans = [...html.matchAll(/<h3>(Start|Growth|Scale|Enterprise)<\/h3>\s*<div class="v">([^<]+)<\/div>\s*<p class="note" style="margin-top:4px">([^<]+)<\/p>\s*<p class="note">([^<]+)<\/p>/g)]
    .map((m) => [m[1], m[2], m[3], m[4]]);
  assert.deepEqual(plans, [
    ['Start', 'R$ 147/mês', 'ou R$ 1.428/ano', 'Até 100 alunos · 50 treinos IA/mês · 1 unidade'],
    ['Growth', 'R$ 297/mês', 'ou R$ 2.964/ano', 'Até 300 alunos · 200 treinos IA/mês · 1 unidade'],
    ['Scale', 'R$ 497/mês', 'ou R$ 5.004/ano', 'Até 700 alunos · 500 treinos IA/mês · 1 unidade'],
    ['Enterprise', 'R$ 897/mês', 'ou R$ 8.964/ano', 'Até 1.500 alunos · 750 treinos IA/mês · redes e múltiplas unidades sob consulta'],
  ]);
});

test('todo botão de teste grátis abre o cadastro oficial do teste no app', () => {
  const trialButtons = [...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>(Testar grátis|Começar teste grátis)<\/a>/g)];
  assert.ok(trialButtons.length >= 4);
  for (const [, href] of trialButtons) assert.equal(href, APP_TRIAL);
});

test('WhatsApp oficial e links de Termos e Privacidade', () => {
  const wa = [...html.matchAll(/https:\/\/wa\.me\/(\d+)/g)].map((m) => m[1]);
  assert.ok(wa.length >= 2);
  assert.ok(wa.every((n) => n === WHATSAPP));
  assert.match(html, /whatsappNumber:"5511978350851"/);
  assert.match(html, /<a href="termos\/">Termos de uso<\/a>/);
  assert.match(html, /<a href="privacidade\/">Privacidade<\/a>/);
  assert.ok(existsSync('termos/index.html') && existsSync('privacidade/index.html'));
});

test('SEO técnico: robots, sitemap, canonical e metadados de compartilhamento', () => {
  const robots = readFileSync('robots.txt', 'utf8');
  assert.match(robots, /^User-agent: \*$/m);
  assert.match(robots, /^Allow: \/$/m);
  assert.match(robots, /^Sitemap: https:\/\/ironfitcore\.com\.br\/sitemap\.xml$/m);
  const sitemap = readFileSync('sitemap.xml', 'utf8');
  assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(locs, [
    'https://ironfitcore.com.br/',
    'https://ironfitcore.com.br/termos/',
    'https://ironfitcore.com.br/privacidade/',
    'https://ironfitcore.com.br/assets/manuais/manual-iron-fit.html',
  ]);
  for (const [page, canonical] of [
    ['index.html', 'https://ironfitcore.com.br/'],
    ['termos/index.html', 'https://ironfitcore.com.br/termos/'],
    ['privacidade/index.html', 'https://ironfitcore.com.br/privacidade/'],
    ['assets/manuais/manual-iron-fit.html', 'https://ironfitcore.com.br/assets/manuais/manual-iron-fit.html'],
  ]) {
    const source = readFileSync(page, 'utf8');
    assert.ok(source.includes(`<link rel="canonical" href="${canonical}">`), page);
    assert.match(source, /<title>[^<]+<\/title>/, page);
    assert.match(source, /<meta name="description" content="[^"]{40,}">/, page);
  }
  for (const property of ['og:title', 'og:description', 'og:url', 'og:image', 'og:locale', 'og:site_name']) {
    assert.match(html, new RegExp(`<meta property="${property}" content="[^"]+">`), property);
  }
  assert.ok(existsSync('assets/img/og-iron-fit-core.jpg'));
  assert.match(html, /<meta property="og:image" content="https:\/\/ironfitcore\.com\.br\/assets\/img\/og-iron-fit-core\.jpg">/);
});

test('logo do cabeçalho tem tamanho próprio e não herda o chip das marcas de integração', () => {
  for (const page of ['index.html', 'termos/index.html', 'privacidade/index.html']) {
    assert.match(readFileSync(page, 'utf8'), /<a class="brand" href="[^"]+" aria-label="Iron Fit Core"><img src="[^"]*iron-fit-core\.webp" width="75" height="44" alt="Iron Fit Core"><\/a>/, page);
  }
  const header = css.slice(css.lastIndexOf('/* Cabeçalho: logo do Iron Fit Core'));
  assert.match(header, /\.nav \.brand\{[^}]*height:100%[^}]*padding:0[^}]*border:0[^}]*background:none/);
  assert.match(header, /\.nav \.brand img\{[^}]*height:44px;width:auto/);
  assert.match(header, /@media\(max-width:700px\)\{\.nav \.brand img\{height:38px\}/);
});

test('widget de chat: textos sem depender do charset do servidor, botão de fechar em SVG e texto puro', () => {
  const runtime = widget.split('\n').filter((line) => !/^\s*(\*|\/\*|\/\/)/.test(line)).join('\n');
  assert.doesNotMatch(runtime, /[^\x00-\x7F]/, 'texto não ASCII fora de comentários');
  assert.match(widget, /<button id="fmchat-close" type="button" aria-label="Fechar"><svg /);
  assert.doesNotMatch(widget, /\u2715|>✕</);
  assert.match(widget, /el\.textContent = text;/);
  assert.doesNotMatch(widget, /el\.innerHTML = text/);
  assert.match(html, /<script src="assets\/fm-chat-widget\.js" charset="utf-8" defer><\/script>/);
});
