// Mermaid SVG를 3배 해상도 PNG로 바꾸고 흰 여백을 잘라 10px 테두리를 둔다.
// 실행(저장소 루트에서): node figures/tools/rasterize.cjs figures/.out/<이름>.svg src/assets/<시리즈>/<이름>.png
const sharp = require(require.resolve('sharp', { paths: [process.cwd()] }));
const fs = require('fs');
const [src, out, scale = '3'] = process.argv.slice(2);
let svg = fs.readFileSync(src, 'utf8');
const vb = svg.match(/viewBox="([\d.\-]+) ([\d.\-]+) ([\d.]+) ([\d.]+)"/);
const w = Math.ceil(+vb[3]), h = Math.ceil(+vb[4]);
svg = svg.replace(/<svg([^>]*?)width="100%"/, `<svg$1width="${w}" height="${h}"`).replace(/max-width:\s*[\d.]+px;?/, '');
const s = +scale, pad = 10 * s;
sharp(Buffer.from(svg), { density: 72 * s })
  .flatten({ background: '#ffffff' })
  .trim({ background: '#ffffff', threshold: 4 })
  .extend({ top: pad, bottom: pad, left: pad, right: pad, background: '#ffffff' })
  .png({ compressionLevel: 9 })
  .toFile(out)
  .then((i) => console.log(out, i.width + 'x' + i.height, `(viewBox ${w}x${h})`));
