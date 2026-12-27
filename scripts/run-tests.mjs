import { spawn } from 'node:child_process';
import { mkdtemp, rm, access } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Run with Node 22+ and Chrome. Set CHROME_PATH to use a different executable.
const candidates = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean);
let executable;
for (const candidate of candidates) {
  try { await access(candidate); executable = candidate; break; } catch {}
}
if (!executable) throw new Error('Chrome was not found. Set CHROME_PATH to its executable.');
const profile = await mkdtemp(join(tmpdir(), 'mp2-test-'));
const chrome = spawn(executable, ['--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
let socket;
const timeout = (message, ms = 15000) => new Promise((_, reject) => setTimeout(() => reject(new Error(message)), ms).unref());
let failures = 0, passed = 0;
try {
  const endpoint = await Promise.race([new Promise((resolve, reject) => {
    let log = '';
    chrome.stderr.on('data', chunk => {
      log += chunk;
      const match = log.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) resolve(match[1]);
    });
    chrome.on('error', reject);
    chrome.on('exit', code => reject(new Error(`Chrome exited with code ${code}: ${log.slice(-1000)}`)));
  }), timeout('Chrome did not start')]);
  const origin = new URL(endpoint);
  const pages = await (await fetch(`http://${origin.host}/json/list`)).json();
  socket = new WebSocket(pages.find(p => p.type === 'page').webSocketDebuggerUrl);
  await Promise.race([new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; }), timeout('Chrome connection failed')]);
  let id = 0;
  const pending = new Map();
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message)); else resolve(message.result);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const requestId = ++id;
    pending.set(requestId, { resolve, reject });
    socket.send(JSON.stringify({ id: requestId, method, params }));
  });
  const evaluate = async expression => {
    const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text);
    return response.result.value;
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Page.navigate', { url: pathToFileURL(resolve('index.html')).href });
  await Promise.race([(async () => {
    while (!(await evaluate("document.readyState === 'complete' && !!document.querySelector('#summary strong')"))) await new Promise(r => setTimeout(r, 100));
  })(), timeout('Calculator did not load')]);
  const run = async (name, fn, ...args) => {
    try {
      const result = await evaluate(`(${fn.toString()})(...${JSON.stringify(args)})`);
      if (result !== true) throw new Error(typeof result === 'string' ? result : JSON.stringify(result));
      passed++; console.log(`PASS ${name}`);
    } catch (error) { failures++; console.log(`FAIL ${name} — ${error.message.split('\n')[0]}`); }
  };
  // These helpers live only in the isolated test browser.
  await evaluate(`window.testSetup = (mode, initial = 50000, monthly = 5000, rate = 7.12, end = '2029-12', frequency = 12, start = '2025-01-01') => {
    const byId = id => document.getElementById(id);
    document.querySelector('[data-mode="' + mode + '"]').click();
    const set = (id, value) => { byId(id).value = value; byId(id).dispatchEvent(new Event('input', {bubbles:true})); };
    set('start', start); set('initial', initial); set('monthly', monthly); set('rate', rate);
    if (mode === 'ladder') { set('freq', frequency); set('endMonth', end); }
  }; window.testMetrics = () => [...document.querySelectorAll('#summary .metric strong')].map(e => e.textContent);`);
  await run('S-01 invalid initial', () => { testSetup('single', 0, 0); return testMetrics()[0] === 'Check your assumptions' || testMetrics().join() === 'Check your assumptions'; });
  await run('S-02 small deposit', () => { testSetup('single', 500, 0, 3); return JSON.stringify(testMetrics()) === JSON.stringify(['₱580','₱500','₱80','1']) || testMetrics(); });
  await run('S-03 standard calculation', () => { testSetup('single'); return JSON.stringify(testMetrics()) === JSON.stringify(['₱422,680','₱345,000','₱77,680','1']) || testMetrics(); });
  await run('S-04/S-06 single term and optional input', () => { testSetup('single', 50000, '', 7.12); return testMetrics()[1] === '₱50,000' && document.querySelector('#periodBox').classList.contains('hidden'); });
  await run('S-05 zero monthly', () => { testSetup('single', 50000, 0); return testMetrics()[1] === '₱50,000' && testMetrics()[0] !== '₱50,000'; });
  await run('S-07 invalid ranges', () => { for (const [i,m,r] of [[499,0,7],[500,-1,7],[500,30001,7],[500,0,2],[500,0,11]]) { testSetup('single',i,m,r); if (testMetrics()[0] !== 'Check your assumptions') return [i,m,r,testMetrics()]; } return true; });
  await run('S-08 boundaries', () => { for (const [i,m,r] of [[500,0,3],[200000,30000,10]]) { testSetup('single',i,m,r); if (testMetrics().length !== 4) return testMetrics(); } return true; });
  await run('L-01 annual openings', () => { testSetup('ladder'); return JSON.stringify(testMetrics()) === JSON.stringify(['₱447,620','₱345,000','₱102,620','5']) || testMetrics(); });
  await run('L-02 monthly allocation', () => { testSetup('ladder'); const rows = [...document.querySelectorAll('#schedules table')[1].rows]; return rows[12]?.cells[1].textContent === '2' && rows[12]?.cells[2].textContent === '₱2,500' && rows.slice(1).every(r => r.cells[3].textContent === '₱5,000'); });
  await run('L-03 zero monthly', () => { testSetup('ladder',50000,0); return testMetrics()[1] === '₱50,000' && testMetrics()[3] === '5'; });
  await run('L-04/L-05 frequency counts', () => { const frequencies = [6,12,18,24,30,36,42,48,54,60]; for (const [end,counts] of [['2029-12',[10,5,4,3,2,2,2,2,2,1]],['2034-12',[20,10,7,5,4,4,3,3,3,2]]]) { for (let i=0;i<frequencies.length;i++) { testSetup('ladder',500,0,3,end,frequencies[i]); if (+testMetrics()[3] !== counts[i]) return [end,frequencies[i],testMetrics()]; } } return true; });
  await run('L-06 maturity and splitting', () => { testSetup('ladder',50000,5000,7.12,'2034-12',48); const rows = [...document.querySelectorAll('#schedules table')[1].rows]; return rows[60].cells[1].textContent === '1' && rows[96].cells[1].textContent === '2'; });
  await run('L-07/L-08 state and schedule', () => { testSetup('ladder'); document.querySelector('[data-mode="single"]').click(); document.querySelector('[data-mode="ladder"]').click(); return document.querySelector('#freq').value === '12' && document.querySelectorAll('#schedules details').length === 5; });
  await run('L-09 month end', () => { testSetup('ladder',50000,5000,7.12,'2030-02',6,'2025-03-31'); return testMetrics()[1] === '₱345,000' && testMetrics()[3] === '10' || testMetrics(); });
  await run('L-10 end month and 50 year limit', () => { testSetup('ladder',50000,5000,7.12,'2027-06',12); const help = document.querySelector('#endMonthHelp').textContent; if (testMetrics()[3] !== '3' || !help.includes('2032')) return [testMetrics(),help]; testSetup('ladder',500,0,3,'2074-12',60); if (testMetrics().length !== 4) return testMetrics(); testSetup('ladder',500,0,3,'2075-01',60); return testMetrics()[0] === 'Check your assumptions'; });
  await run('C-01/C-02 save and compare', () => { testSetup('single'); document.querySelector('#saveScenario').click(); testSetup('ladder'); document.querySelector('#saveScenario').click(); document.querySelector('#compareTab').click(); const cards = [...document.querySelectorAll('.planSelect')]; cards[1].click(); return cards.length === 2 && !!document.querySelector('#compareResults #chart') && document.querySelector('#compareResults .metric strong').textContent === '₱447,620'; });
  await run('C-03/C-04/C-05 switching and delete', () => { document.querySelector('[data-mode="single"]').click(); document.querySelector('#compareTab').click(); document.querySelector('.deletePlan').click(); if (document.querySelectorAll('.planSelect').length !== 1) return false; document.querySelector('.planSelect').click(); document.querySelector('.deletePlan').click(); return !document.querySelector('#compareResults #summary') && document.querySelectorAll('.planSelect').length === 0; });
  await run('C-08 empty compare', () => document.querySelector('#compareCards').textContent.includes('No saved plans') && !document.querySelector('#comparePage').textContent.includes('null'));
  await run('S-04 legacy single plan', () => {
    localStorage.setItem('mp2-scenarios', JSON.stringify([{name:'Legacy',data:{mode:'growth',initial:50000,monthly:5000,rate:7.12,start:'2025-01-01',years:10,frequency:12}}]));
    document.querySelector('#compareTab').click(); document.querySelector('.planSelect').click();
    const ok = document.querySelector('#compareResults .metric strong')?.textContent === '₱422,680' && document.querySelector('.planSelect').textContent.includes('5 years');
    localStorage.removeItem('mp2-scenarios');
    return ok;
  });
  await send('Page.reload');
  await Promise.race([(async () => { while (!(await evaluate("document.readyState === 'complete' && typeof window.testSetup === 'undefined' && !!document.querySelector('#summary strong')"))) await new Promise(r => setTimeout(r, 100)); })(), timeout('Reload did not finish')]);
  await evaluate(`window.testSetup = (mode, initial=50000, monthly=5000, rate=7.12, end='2029-12', frequency=12, start='2025-01-01') => { const set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));}; document.querySelector('[data-mode="'+mode+'"]').click(); set('start',start);set('initial',initial);set('monthly',monthly);set('rate',rate);if(mode==='ladder'){set('freq',frequency);set('endMonth',end);} }; window.testMetrics=()=>[...document.querySelectorAll('#summary .metric strong')].map(e=>e.textContent);`);
  await run('C-06 reorder cards', () => {
    testSetup('single'); document.querySelector('#saveScenario').click(); testSetup('ladder'); document.querySelector('#saveScenario').click(); document.querySelector('#compareTab').click();
    const cards = [...document.querySelectorAll('.planCard')]; cards[1].dispatchEvent(new Event('dragstart')); cards[0].dispatchEvent(new Event('drop', {cancelable:true}));
    return document.querySelector('.planSelect').textContent.includes('Plan 2') && JSON.parse(localStorage.getItem('mp2-scenarios'))[0].data.mode === 'ladder';
  });
  await send('Page.reload');
  await Promise.race([(async () => { while (!(await evaluate("document.readyState === 'complete' && typeof window.testSetup === 'undefined' && !!document.querySelector('#summary strong') && !!document.querySelector('.planSelect')"))) await new Promise(r => setTimeout(r, 100)); })(), timeout('Saved plans did not reload')]);
  await run('C-07 saved plans persist after reload', () => { document.querySelector('#compareTab').click(); return document.querySelectorAll('.planSelect').length === 2 && document.querySelector('.planSelect').textContent.includes('Plan 2'); });
  await evaluate(`window.testSetup = (mode, initial=50000, monthly=5000, rate=7.12, end='2029-12', frequency=12, start='2025-01-01') => { const set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));}; document.querySelector('[data-mode="'+mode+'"]').click(); set('start',start);set('initial',initial);set('monthly',monthly);set('rate',rate);if(mode==='ladder'){set('freq',frequency);set('endMonth',end);} }; window.testMetrics=()=>[...document.querySelectorAll('#summary .metric strong')].map(e=>e.textContent);`);
  await run('H-01/H-03/H-04/H-05/H-07 guide navigation', () => { document.querySelector('[data-mode="ladder"]').click(); document.querySelector('#learnLadderLink').click(); const visible = !document.querySelector('#guidePage').classList.contains('hidden'); const detail = document.querySelector('#guidePage details'); detail.querySelector('summary').click(); document.querySelector('[data-mode="single"]').click(); return visible && detail.open && !document.querySelector('#calculator').classList.contains('hidden'); });
  await run('H-08 save placement', () => document.querySelector('#saveScenario').parentElement.previousElementSibling.id === 'summary');
  for (const width of [1100,375]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 850, deviceScaleFactor: 1, mobile: false });
    await run(`UI ${width}px layout and content`, () => { testSetup('ladder',50000,5000,7.12,'2025-12'); const root = document.documentElement; const chart = document.querySelector('#chart'); const summary = document.querySelector('#summary'); const visible = getComputedStyle(summary).display !== 'none' && chart.getBoundingClientRect().width > 0; const bad = /\b(null|undefined|NaN|Infinity)\b/.test(document.querySelector('#calculator').innerText); return root.scrollWidth <= root.clientWidth + 1 && visible && !bad || {scrollWidth:root.scrollWidth,clientWidth:root.clientWidth,visible,bad,overflow:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>root.clientWidth+1).slice(0,12).map(e=>[e.tagName,e.id,e.className?.toString(),Math.round(e.getBoundingClientRect().right)])}; });
    await run(`H-06 guide ${width}px`, () => { document.querySelector('#guideTab').click(); const root=document.documentElement; return !document.querySelector('#guidePage').classList.contains('hidden') && root.scrollWidth <= root.clientWidth + 1; });
  }
  await send('Emulation.clearDeviceMetricsOverride');
  console.log(`\n${passed} passed, ${failures} failed. Visual appearance, drag gestures, hover, and keyboard use still require manual review.`);
  if (failures) process.exitCode = 1;
} finally {
  socket?.close();
  chrome.kill();
  await new Promise(resolve => { if (chrome.exitCode !== null || chrome.signalCode !== null) resolve(); else chrome.once('exit', resolve); });
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
