const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const context = await browser.newContext({viewport:{width:390,height:844}});
  const page = await context.newPage();
  const baseUrl = process.env.SERENA_TEST_URL || 'http://localhost:8080/';
  const errors = [];
  const failed = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.url().startsWith(baseUrl) && r.status() >= 400) failed.push(r.url() + ':' + r.status()); });
  await page.goto(baseUrl, {waitUntil:'load'});
  await page.waitForFunction(() => window.__mochiLoaded?.includes('mobile-adapt.js'));
  const state = await page.evaluate(() => ({title:document.title,loaded:window.__mochiLoaded,scriptErrors:window.__jsErrors,bootErrors:window.__mochiErrLoaded,categories:Object.keys(window.DEFAULT_CARD_DATA),groups:window.getDefaultCardGroups('main').length,lib:window.getLibPool('fish', window.DEFAULT_CARD_DATA.fish[0][0], []).length,appLock:document.querySelector('#applock-en'), cardLock:document.querySelector('#splash-cardlock'), passwordFns:typeof window.cardLockTryUnlock, quiz:typeof window.mochiEntryQuizGate}));
  assert.equal(state.title, 'Serena字卡 · 基于 Mochi');
  assert(state.groups > 0 && state.lib > 0);
  assert.equal(state.appLock, null); assert.equal(state.cardLock, null);
  assert.equal(state.passwordFns, 'undefined'); assert.equal(state.quiz, 'undefined');
  assert.deepEqual(errors, []); assert.deepEqual(failed, []);
  assert.deepEqual(state.bootErrors, []);
  await page.locator('#splash-age-check').check();
  await page.locator('#splash-box').evaluate(el => { el.scrollTop = el.scrollHeight; el.dispatchEvent(new Event('scroll')); });
  await page.locator('#splash-enter').click();
  if (await page.locator('#splash-mandatory-enter').count()) {
    await page.locator('#splash-mandatory-scroll').evaluate(el => { el.scrollTop = el.scrollHeight; el.dispatchEvent(new Event('scroll')); });
    await page.locator('#splash-mandatory-enter').click();
  }
  await page.waitForFunction(() => document.querySelector('#splash').classList.contains('hide'));
  const cards = await page.evaluate(() => {
    const store = window.activeStore();
    store.set('dc-enabled','1'); store.set('dc-overall-chat','100'); store.set('reply-dcp-all','100');
    const draws = Array.from({length:10}, () => window.getDefaultCards('chat'));
    // Imported legacy lock values must never disable cards or recreate a lock.
    localStorage.setItem('xy-home-v2:cardlock-state','locked');
    localStorage.setItem('xy-home-v2:applock-en','1');
    document.dispatchEvent(new Event('mochi-restore-done'));
    return draws;
  });
  assert(cards.every(card => typeof card.text === 'string' && card.text.length > 0));
  fs.mkdirSync('artifacts',{recursive:true});
  await page.screenshot({path:'artifacts/mobile.png'});
  await page.setViewportSize({width:1440,height:900});
  await page.screenshot({path:'artifacts/desktop.png'});
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(() => window.__mochiLoaded?.includes('mobile-adapt.js'));
  assert(await page.evaluate(() => window.getDefaultCards('chat').text.length > 0 && !document.querySelector('#applock-mask')));
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(async () => { const keys = await caches.keys(); for (const key of keys) { const c = await caches.open(key); if (await c.match('./index.html')) return true; } return false; });
  await context.setOffline(true);
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(() => window.__mochiLoaded?.includes('mobile-adapt.js'));
  assert(await page.evaluate(() => window.getDefaultCardGroups('main').length > 0));
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({url:baseUrl,errors,failed, loaded:state.loaded.length,categories:state.categories.length,mainGroups:state.groups,functionCards:state.lib,chatDraws:cards.length,enteredWithoutPassword:true,legacyLocksIgnored:true,offlineReload:true},null,2));
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
