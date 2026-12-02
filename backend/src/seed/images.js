'use strict';

const sharp = require('sharp');

const escape = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const shapes = {
  laptop: `
    <rect x="250" y="190" width="300" height="200" rx="14" fill="#0b1020" stroke="#e5e7eb" stroke-width="10"/>
    <rect x="272" y="212" width="256" height="156" rx="4" fill="url(#screen)"/>
    <path d="M200 400 H600 L570 430 H230 Z" fill="#e5e7eb"/>`,
  phone: `
    <rect x="320" y="150" width="160" height="300" rx="28" fill="#0b1020" stroke="#e5e7eb" stroke-width="10"/>
    <rect x="336" y="172" width="128" height="256" rx="14" fill="url(#screen)"/>
    <rect x="375" y="160" width="50" height="10" rx="5" fill="#e5e7eb"/>`,
  tablet: `
    <rect x="270" y="150" width="260" height="320" rx="26" fill="#0b1020" stroke="#e5e7eb" stroke-width="10"/>
    <rect x="290" y="172" width="220" height="276" rx="10" fill="url(#screen)"/>`,
  headphones: `
    <path d="M280 340 V290 a120 120 0 0 1 240 0 V340" fill="none" stroke="#e5e7eb" stroke-width="22" stroke-linecap="round"/>
    <rect x="252" y="320" width="64" height="110" rx="26" fill="#e5e7eb"/>
    <rect x="484" y="320" width="64" height="110" rx="26" fill="#e5e7eb"/>`,
  monitor: `
    <rect x="220" y="160" width="360" height="230" rx="12" fill="#0b1020" stroke="#e5e7eb" stroke-width="10"/>
    <rect x="240" y="180" width="320" height="190" rx="4" fill="url(#screen)"/>
    <rect x="385" y="395" width="30" height="45" fill="#e5e7eb"/>
    <rect x="320" y="438" width="160" height="14" rx="7" fill="#e5e7eb"/>`,
  keyboard: `
    <rect x="200" y="250" width="400" height="150" rx="18" fill="#e5e7eb"/>
    ${Array.from({ length: 3 }, (_, r) =>
      Array.from({ length: 10 }, (_, c) =>
        `<rect x="${218 + c * 37}" y="${268 + r * 36}" width="30" height="28" rx="5" fill="#334155"/>`
      ).join('')
    ).join('')}
    <rect x="290" y="372" width="220" height="18" rx="5" fill="#334155"/>`,
  watch: `
    <rect x="355" y="140" width="90" height="320" rx="20" fill="#e5e7eb" opacity="0.85"/>
    <rect x="320" y="220" width="160" height="170" rx="40" fill="#0b1020" stroke="#e5e7eb" stroke-width="10"/>
    <circle cx="400" cy="305" r="50" fill="url(#screen)"/>`,
  gamepad: `
    <path d="M260 280 Q400 240 540 280 Q600 300 600 380 Q600 450 545 440 Q500 430 470 390 H330 Q300 430 255 440 Q200 450 200 380 Q200 300 260 280 Z" fill="#e5e7eb"/>
    <rect x="270" y="330" width="60" height="18" rx="4" fill="#334155"/>
    <rect x="291" y="309" width="18" height="60" rx="4" fill="#334155"/>
    <circle cx="500" cy="320" r="11" fill="#334155"/><circle cx="530" cy="345" r="11" fill="#334155"/>
    <circle cx="470" cy="345" r="11" fill="#334155"/><circle cx="500" cy="370" r="11" fill="#334155"/>`,
};

const buildSvg = ({ title, subtitle, colors, shape, variant }) => {
  const [c1, c2] = variant ? [colors[1], colors[0]] : colors;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>
    </linearGradient>
    <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${colors[1]}"/><stop offset="1" stop-color="#111827"/>
    </linearGradient>
  </defs>
  <rect width="800" height="800" fill="url(#bg)"/>
  <circle cx="${variant ? 650 : 140}" cy="${variant ? 140 : 650}" r="220" fill="#ffffff" opacity="0.06"/>
  <g transform="${variant ? 'translate(400 300) rotate(-8) translate(-400 -300)' : ''}">${shapes[shape] || shapes.laptop}</g>
  <text x="400" y="580" text-anchor="middle" font-family="DejaVu Sans, Ubuntu, sans-serif" font-size="44" font-weight="bold" fill="#ffffff">${escape(title)}</text>
  <text x="400" y="635" text-anchor="middle" font-family="DejaVu Sans, Ubuntu, sans-serif" font-size="30" fill="#e5e7eb" opacity="0.9">${escape(subtitle)}</text>
</svg>`;
};

const renderPng = (opts) => sharp(Buffer.from(buildSvg(opts))).png().toBuffer();

module.exports = { renderPng };
