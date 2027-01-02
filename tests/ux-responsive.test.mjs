import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html=readFileSync('index.html','utf8'),css=readFileSync('assets/site.css','utf8');
test('landing semantic headings, image dimensions and conversion copy', () => {
  assert.doesNotMatch(html,/<h[56](?:>|\s)/);
  assert.match(html,/>Pedir demonstração<\/a>/);
  for(const name of ['gestor','musculacao','treino','recepcao'])assert.ok(html.includes('src="assets/img/iron-fit/'+name+'.webp" width="1004" height="750"'));
  assert.match(css,/#fmchat-invite\{display:none\}/);
  assert.match(css,/\.ii-top\{grid-template-columns:minmax\(0,1fr\)\}/);
});
test('public commercial path preserves distinct plan intent, current policy and early demo', () => {
  for(const tier of ['start','growth','scale','enterprise']) assert.ok(html.includes('https://app.ironfitcore.com.br/?plano='+tier));
  assert.ok(html.indexOf('id="demo"') < html.indexOf('id="recursos"'));
  assert.ok(html.indexOf('id="planos"') < html.indexOf('id="recursos"'));
  assert.match(html, /<track kind="captions" src="assets\/video\/demo-pt-br.vtt" srclang="pt-BR"/);
  const captions=readFileSync('assets/video/demo-pt-br.vtt','utf8');
  assert.match(captions,/^WEBVTT/);
  assert.match(captions,/30 dias de teste grátis, sem cartão, até 15 alunos ativos/);
  assert.doesNotMatch(captions,/15 dias de teste grátis/);
});
