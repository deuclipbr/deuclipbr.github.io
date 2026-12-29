// node render.cjs PASTA            -> PASTA/video.mp4 + PASTA/capa.jpg
// node render.cjs PASTA 0 3.5 12   -> PASTA/folha.jpg só com esses instantes, para conferir
const { chromium } = require('playwright'), { spawn, execFileSync, spawnSync } = require('child_process'), fs = require('fs'), path = require('path');
const P = path.resolve(process.argv[2]), T = process.argv.slice(3).map(Number), KIT = __dirname, FPS = 24, N = 4;
const le = (f) => fs.readFileSync(path.join(P, f), 'utf8');
fs.writeFileSync(P + '/index.html', `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>@font-face{font-family:AB;src:url(file://${KIT}/fontes/archivo-black-latin-400-normal.woff2)}@font-face{font-family:IN;font-weight:800;src:url(file://${KIT}/fontes/inter-latin-800-normal.woff2)}body{margin:0}canvas{display:block}</style><canvas id="c" width="1080" height="1920"></canvas><script>window.KIT='file://${KIT}'</script><script src="mapa.js"></script><script src="dados.js"></script><script src="file://${KIT}/kit.js"></script><script src="filme.js"></script><script>iniciar()</script></html>`);
const DUR = +le('dados.js').match(/DUR=([\d.]+)/)[1];
async function pagina() {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }), erros = [];
  p.on('pageerror', (e) => erros.push(e.message)); await p.goto('file://' + P + '/index.html');
  await p.waitForFunction('window.READY', null, { timeout: 40000 }).catch(() => { throw Error('página não ficou pronta: ' + erros.join('; ')); });
  return { b, foto: async (t) => { await p.evaluate((t) => render(t), t); if (erros.length) throw Error(erros[0]); return p.screenshot({ type: 'jpeg', quality: 95 }); } };
}
async function parte(k, F, tmp) {
  const q = await pagina(), arq = `${tmp}/${k}.mp4`;
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'fast', '-crf', '21', '-maxrate', '6M', '-bufsize', '12M', '-threads', '1', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', arq], { stdio: ['pipe', 'inherit', 'inherit'] });
  const fim = new Promise((ok) => ff.on('close', ok));
  for (let f = Math.floor(F * k / N); f < Math.floor(F * (k + 1) / N); f++) if (!ff.stdin.write(await q.foto(f / FPS))) await new Promise((r) => ff.stdin.once('drain', r));
  ff.stdin.end(); if (await fim) throw Error('ffmpeg falhou'); await q.b.close(); return arq;
}
(async () => {
  const tmp = P + '/.partes'; fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp);
  if (T.length) {
    const q = await pagina(); for (const [i, t] of T.entries()) fs.writeFileSync(`${tmp}/${String(i).padStart(3, 0)}.jpg`, await q.foto(t)); await q.b.close();
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', tmp + '/%03d.jpg', '-vf', `scale=320:-1,tile=6x${Math.ceil(T.length / 6)}`, '-frames:v', '1', P + '/folha.jpg']); console.log('folha.jpg');
  } else {
    const L = await Promise.all([...Array(N).keys()].map((k) => parte(k, Math.round(DUR * FPS), tmp))); fs.writeFileSync(tmp + '/l.txt', L.map((x) => `file '${x}'`).join('\n'));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', tmp + '/l.txt', '-i', P + '/som.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', P + '/video.mp4']);
    const q = await pagina(); fs.writeFileSync(P + '/capa.jpg', await q.foto(+(le('filme.js').match(/CAPA\s*=\s*([\d.]+)/) || [0, 1])[1])); await q.b.close();
    console.log(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,width,height,duration', '-of', 'csv=p=0', P + '/video.mp4']).toString().trim());
    console.log(spawnSync('ffmpeg', ['-hide_banner', '-i', P + '/video.mp4', '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr.toString().split('Summary:')[1].match(/(I|Peak):.*/g).join(' | '));
  }
  fs.rmSync(tmp, { recursive: true });
})().catch((e) => { console.error(e.message); process.exit(1); });
