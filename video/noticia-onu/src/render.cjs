// Captura os quadros em N processos: node src/render.cjs saida.mp4 [N]
const { chromium } = require('playwright'); const { spawn, execFileSync } = require('child_process'); const fs = require('fs'), path = require('path');
const raiz = path.resolve(__dirname, '..'), out = path.resolve(process.argv[2]), N = +(process.argv[3] || 4), MAX = +(process.argv[4] || 1e9), tmp = out + '.partes'; fs.mkdirSync(tmp, { recursive: true });
const dur = +fs.readFileSync(raiz + '/index.html', 'utf8').match(/id="root".*?data-duration="([\d.]+)"/)[1], F = Math.min(MAX, Math.round(dur * 30));
async function parte(k) {
  const a = Math.floor(F * k / N), z = Math.floor(F * (k + 1) / N), arq = `${tmp}/${k}.mp4`;
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); const erros = []; p.on('pageerror', (e) => erros.push(e.message));
  await p.goto('file://' + raiz + '/index.html'); await p.evaluate(() => document.fonts.ready);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'fast', '-crf', '17', '-threads', '1', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', arq], { stdio: ['pipe', 'inherit', 'inherit'] });
  const fim = new Promise((ok) => ff.on('close', ok));
  for (let f = a; f < z; f++) {
    await p.evaluate((t) => { window.__timelines.main.seek(t, true); desenhar(t); document.querySelectorAll('.clip').forEach((e) => { const s = +e.dataset.start; e.style.visibility = t >= s && t < s + +e.dataset.duration ? 'visible' : 'hidden'; }); }, f / 30 + 1e-4);
    const j = await p.screenshot({ type: 'jpeg', quality: 97 }); if (!ff.stdin.write(j)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); if (await fim) throw Error('ffmpeg'); await b.close(); if (erros.length) throw Error(erros[0]); return arq;
}
(async () => {
  const t0 = Date.now(), L = await Promise.all([...Array(N).keys()].map(parte)); fs.writeFileSync(tmp + '/l.txt', L.map((x) => `file '${x}'`).join('\n'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', tmp + '/l.txt', '-i', raiz + '/assets/som.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
  fs.rmSync(tmp, { recursive: true }); console.log(F, 'quadros', ((Date.now() - t0) / 1000).toFixed(1) + 's');
})().catch((e) => { console.error(e); process.exit(1); });
