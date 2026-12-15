import sharp from "sharp";
import fs from "fs";

const texturePath = "static/models/tools/whiteboard_low_poly/textures/M_Lavagna_baseColor.png";
const backupPath = "static/models/tools/whiteboard_low_poly/textures/M_Lavagna_baseColor.orig.png";

if (!fs.existsSync(backupPath)) {
  fs.copyFileSync(texturePath, backupPath);
}

const W = 2048;
const boardH = 1146;

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${boardH}" viewBox="0 0 ${W} ${boardH}">
  <text x="200" y="72" font-family="Segoe Print, Ink Free, Comic Sans MS, cursive" font-size="42" fill="#2a2a2a" transform="rotate(-2 200 72)">14.12</text>

  <text x="720" y="95" font-family="Segoe Print, Ink Free, Comic Sans MS, cursive" font-size="52" fill="#1e3a8a" transform="rotate(-1 720 95)">Двигатель / диагностика</text>
  <path d="M710 108 Q980 118 1280 105" stroke="#1e3a8a" stroke-width="3" fill="none" stroke-linecap="round"/>

  <g transform="translate(180,220)" fill="none" stroke="#222" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M40 180 L40 320 L420 320 L420 180 L360 120 L100 120 Z"/>
    <rect x="90" y="80" width="55" height="90" rx="4"/>
    <rect x="170" y="70" width="55" height="100" rx="4"/>
    <rect x="250" y="80" width="55" height="90" rx="4"/>
    <rect x="330" y="75" width="55" height="95" rx="4"/>
    <path d="M85 70 Q117 40 150 70"/>
    <path d="M165 60 Q197 28 230 60"/>
    <path d="M245 70 Q277 38 310 70"/>
    <path d="M325 65 Q357 32 390 65"/>
    <circle cx="480" cy="250" r="42"/>
    <circle cx="480" cy="250" r="22"/>
    <path d="M480 208 L480 180"/>
    <path d="M420 280 Q470 300 480 250" stroke-dasharray="10 8"/>
    <path d="M100 160 Q60 150 50 120 Q80 100 120 110"/>
    <path d="M200 150 Q160 130 150 100"/>
    <circle cx="70" cy="200" r="6"/><circle cx="70" cy="280" r="6"/>
    <circle cx="390" cy="200" r="6"/><circle cx="390" cy="280" r="6"/>
  </g>

  <g font-family="Segoe Print, Ink Free, Comic Sans MS, cursive" fill="#1a1a1a">
    <path d="M520 200 L430 160" stroke="#1e3a8a" stroke-width="4" fill="none"/>
    <polygon points="430,160 448,158 440,176" fill="#1e3a8a"/>
    <text x="530" y="195" font-size="36" transform="rotate(-8 530 195)">цилиндры</text>

    <path d="M720 360 L640 430" stroke="#b91c1c" stroke-width="4" fill="none"/>
    <polygon points="640,430 656,420 658,442" fill="#b91c1c"/>
    <text x="730" y="355" font-size="34" fill="#b91c1c" transform="rotate(4 730 355)">фильтр масла</text>

    <path d="M300 520 L420 470" stroke="#222" stroke-width="4" fill="none"/>
    <polygon points="420,470 404,478 408,456" fill="#222"/>
    <text x="160" y="545" font-size="34">ремень / ГРМ?</text>

    <path d="M120 480 L180 420" stroke="#1e3a8a" stroke-width="4" fill="none"/>
    <polygon points="180,420 162,424 168,406" fill="#1e3a8a"/>
    <text x="40" y="520" font-size="34" fill="#1e3a8a">блок</text>
  </g>

  <g font-family="Segoe Print, Ink Free, Comic Sans MS, cursive">
    <ellipse cx="620" cy="560" rx="150" ry="70" fill="none" stroke="#222" stroke-width="3" transform="rotate(-6 620 560)"/>
    <text x="520" y="545" font-size="30" fill="#222">стук на холодную?</text>
    <text x="545" y="585" font-size="28" fill="#b91c1c">проверить</text>
  </g>

  <g transform="translate(1180,180)" font-family="Segoe Print, Ink Free, Comic Sans MS, cursive">
    <text x="0" y="0" font-size="44" fill="#1e3a8a">To-do</text>
    <path d="M0 12 L140 18" stroke="#1e3a8a" stroke-width="3" fill="none"/>
    <g stroke="#222" stroke-width="4" fill="none" stroke-linecap="round">
      <rect x="0" y="50" width="34" height="34" rx="3"/>
      <path d="M6 66 L14 76 L30 54" stroke="#15803d" stroke-width="5"/>
      <rect x="0" y="110" width="34" height="34" rx="3"/>
      <rect x="0" y="170" width="34" height="34" rx="3"/>
      <rect x="0" y="230" width="34" height="34" rx="3"/>
      <rect x="0" y="290" width="34" height="34" rx="3"/>
      <rect x="0" y="350" width="34" height="34" rx="3"/>
      <rect x="0" y="410" width="34" height="34" rx="3"/>
    </g>
    <g font-size="34" fill="#222">
      <text x="55" y="78">проверить масло</text>
      <text x="55" y="138">затянуть болты</text>
      <text x="55" y="198">диагностика ГРМ</text>
      <text x="55" y="258">заказать фильтр</text>
      <text x="55" y="318" fill="#b91c1c">срочно: течь</text>
      <text x="55" y="378">протереть доску</text>
      <text x="55" y="438" fill="#666" text-decoration="line-through">купить кофе</text>
    </g>
  </g>

  <g font-family="Segoe Print, Ink Free, Comic Sans MS, cursive" fill="#333">
    <text x="1600" y="700" font-size="32" transform="rotate(8 1600 700)">момент: 25 Н·м</text>
    <text x="1550" y="780" font-size="30" fill="#1e3a8a" transform="rotate(-4 1550 780)">не забыть прокладку</text>
    <path d="M1500 820 Q1600 860 1750 830" stroke="#222" stroke-width="3" fill="none"/>
    <text x="1520" y="900" font-size="36" fill="#b91c1c" transform="rotate(3 1520 900)">!!!</text>
  </g>

  <path d="M80 980 Q400 1010 700 970 T1300 990 T1900 975" stroke="#444" stroke-width="2.5" fill="none" opacity="0.55"/>
  <text x="90" y="1060" font-family="Segoe Print, Ink Free, Comic Sans MS, cursive" font-size="28" fill="#555" transform="rotate(-1 90 1060)">смена: утро · пост: ЦОДД garage</text>
</svg>`;

const overlay = await sharp(Buffer.from(svg)).png().toBuffer();

await sharp(backupPath)
  .composite([{ input: overlay, top: 0, left: 0 }])
  .png()
  .toFile(texturePath);

const meta = await sharp(texturePath).metadata();
console.log("written", texturePath, meta.width, "x", meta.height);
