const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); await p.setContent('<body></body>'); await p.addScriptTag({ path: path.resolve(__dirname, '../out/logo/logo.js') });
  const d = await p.evaluate(() => { window.TRANSP = 1; logo(4, 'laranja'); return document.querySelector('canvas').toDataURL('image/png'); }); await b.close();
  const t = path.resolve(__dirname, '../out/logo/t.png'); fs.writeFileSync(t, Buffer.from(d.split(',')[1], 'base64'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', t, '-vf', 'crop=1880:1580:120:290,scale=940:-1', path.resolve(__dirname, 'logo-dc.png')]); })();
