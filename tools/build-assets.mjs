#!/usr/bin/env node
/**
 * build-assets.mjs
 * Gera os SVGs animados do README e o próprio README.md
 * a partir de um único arquivo de dados (assets/data/profile.json).
 *
 *   node tools/build-assets.mjs
 *
 * Sem dependências. Os SVGs usam SMIL (animate), que funciona
 * dentro de <img> no GitHub.
 */

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "assets");

/* Fonte única da verdade: o JSON do repositório do site. */
const CANDIDATES = [
  join(ROOT, "assets", "data", "profile.json"),
  join(ROOT, "..", "diegobelarmino.github.io", "assets", "data", "profile.json"),
];

const P = {
  bg: "#08090c",
  bg2: "#0b0e13",
  line: "#1b222c",
  line2: "#12171e",
  ink: "#e9edf2",
  muted: "#8a94a3",
  dim: "#5b6673",
  accent: "#c8f751",
  accent2: "#3ee8c4",
  display: "'Arial Black', 'Arial Bold', Helvetica, sans-serif",
  sans: "Inter, 'Segoe UI', Helvetica, Arial, sans-serif",
  mono: "'JetBrains Mono', Consolas, 'Liberation Mono', monospace",
};

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const wrap = (text, max) => {
  const lines = [];
  let line = "";
  for (const word of String(text).split(/\s+/)) {
    if ((line + " " + word).trim().length > max && line) {
      lines.push(line);
      line = word;
    } else {
      line = (line + " " + word).trim();
    }
  }
  if (line) lines.push(line);
  return lines;
};

const defsBase = () => `
  <defs>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M48 0H0V48" fill="none" stroke="#ffffff" stroke-opacity="0.024" stroke-width="1"/>
    </pattern>
    <radialGradient id="glowA" cx="14%" cy="0%" r="70%">
      <stop offset="0%" stop-color="${P.accent}" stop-opacity="0.13"/>
      <stop offset="100%" stop-color="${P.accent}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowB" cx="92%" cy="10%" r="60%">
      <stop offset="0%" stop-color="${P.accent2}" stop-opacity="0.09"/>
      <stop offset="100%" stop-color="${P.accent2}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${P.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${P.accent}" stop-opacity="0.05"/>
      <stop offset="100%" stop-color="${P.accent}" stop-opacity="0"/>
    </linearGradient>
  </defs>`;

/* ── banner ──────────────────────────────────────────────── */
function banner(d) {
  const W = 1000;
  const H = 440;
  const roles = [
    "CONSTRUO AUTOMAÇÕES COM AGENTES DE IA",
    "DESENVOLVO FULL STACK COM NEXT.JS E PYTHON",
    "ADMINISTRO VPS LINUX DO BANCO AO NGINX",
    "INTEGRO LLMS EM FLUXOS DE N8N",
  ];

  const CW = 7.15; // avanço aproximado da mono em 11.9px
  const RX = 48;
  const RY = 330;
  const CYCLE = 16;

  let typed = "";
  roles.forEach((role, i) => {
    const w = Math.round(role.length * CW);
    const begin = i * (CYCLE / roles.length);
    const gate =
      `<animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.24;0.25;1" ` +
      `calcMode="discrete" dur="${CYCLE}s" begin="${begin}s" repeatCount="indefinite"/>`;

    typed += `
    <g opacity="0">
      ${gate}
      <clipPath id="type${i}">
        <rect x="${RX}" y="${RY - 14}" width="0" height="22">
          <animate attributeName="width" values="0;${w};${w};0;0" keyTimes="0;0.085;0.24;0.245;1"
            dur="${CYCLE}s" begin="${begin}s" repeatCount="indefinite"/>
        </rect>
      </clipPath>
      <g clip-path="url(#type${i})">
        <text x="${RX}" y="${RY}" font-family="${P.mono}" font-size="11.9" fill="${P.ink}"
          letter-spacing="0.4">${esc(role)}</text>
      </g>
      <rect x="${RX + w + 4}" y="${RY - 11}" width="7" height="13" fill="${P.accent}">
        <animate attributeName="opacity" values="1;0;1" dur="1.05s" repeatCount="indefinite"/>
      </rect>
    </g>`;
  });

  const boxLines = [
    ["$ whoami", P.accent2],
    ["diego belarmino", P.muted],
    ["$ cat stack.txt", P.accent2],
    ["next.js · react · python", P.muted],
    ["flask · mysql · n8n · llms", P.muted],
    ["$ systemctl status", P.accent2],
  ];

  const boxRows = boxLines
    .map(
      ([line, color], i) =>
        `<text x="672" y="${176 + i * 20}" font-family="${P.mono}" font-size="10.5" fill="${color}" letter-spacing="0.3">${esc(line)}</text>`
    )
    .join("\n      ");

  const stats = [
    ["10+", "ANOS DE CÓDIGO"],
    ["4", "CERTIFICAÇÕES"],
    ["4", "PROJETOS PÚBLICOS"],
    ["1", "EMPRESA FUNDADA"],
  ];

  const statsSvg = stats
    .map(([value, label], i) => {
      const x = 48 + i * 232;
      const sep =
        i === 0
          ? ""
          : `<line x1="${x - 20}" y1="374" x2="${x - 20}" y2="424" stroke="${P.line2}" stroke-width="1"/>`;
      return `${sep}
    <text x="${x}" y="386" font-family="${P.mono}" font-size="8.6" fill="${P.dim}" letter-spacing="1.3">${esc(label)}</text>
    <text x="${x}" y="420" font-family="${P.display}" font-size="26" fill="${P.accent}" letter-spacing="-0.4">${esc(value)}</text>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Diego Belarmino — Senior Full Stack Engineer">
  <title>Diego Belarmino — Senior Full Stack Engineer</title>
  ${defsBase()}
  <clipPath id="round"><rect width="${W}" height="${H}" rx="14"/></clipPath>
  <g clip-path="url(#round)">
    <rect width="${W}" height="${H}" fill="${P.bg}"/>
    <rect width="${W}" height="${H}" fill="url(#grid)"/>
    <rect width="${W}" height="${H}" fill="url(#glowA)"/>
    <rect width="${W}" height="${H}" fill="url(#glowB)"/>

    <rect x="-300" y="-120" width="200" height="700" fill="url(#sweep)" transform="skewX(-16)">
      <animate attributeName="x" values="-300;1150" dur="9s" begin="1.5s" repeatCount="indefinite"/>
    </rect>

    <!-- barra superior -->
    <text x="48" y="40" font-family="${P.mono}" font-size="10.5" fill="${P.dim}" letter-spacing="1.2">DIEGOBELARMINO.README.MD</text>
    <text x="952" y="40" text-anchor="end" font-family="${P.mono}" font-size="10.5" fill="${P.dim}" letter-spacing="1.2">DIEGOBELARMINO.GITHUB.IO</text>
    <line x1="40" y1="56" x2="960" y2="56" stroke="${P.line2}" stroke-width="1"/>

    <!-- texto principal -->
    <text x="48" y="94" font-family="${P.mono}" font-size="11" fill="${P.accent}" letter-spacing="2.2">[[01_00_BEM_VINDO]]</text>

    <g opacity="0">
      <animate attributeName="opacity" from="0" to="1" dur="0.9s" begin="0.15s" fill="freeze"/>
      <text x="46" y="182" font-family="${P.display}" font-size="88" fill="${P.ink}" letter-spacing="-2" transform="scale(0.84 1)">DIEGO</text>
      <text x="46" y="258" font-family="${P.display}" font-size="88" fill="${P.ink}" letter-spacing="-2" transform="scale(0.84 1)">BELARMINO</text>
    </g>

    <text x="48" y="288" font-family="${P.mono}" font-size="10.5" fill="${P.muted}" letter-spacing="1.6">SENIOR FULL STACK ENGINEER / SYSTEMS ANALYST</text>

    <text x="${RX}" y="${RY}" font-family="${P.mono}" font-size="11.9" fill="${P.accent}" letter-spacing="0.4">&gt;</text>
    <g transform="translate(16 0)">${typed}
    </g>

    <!-- cartão terminal -->
    <g opacity="0">
      <animate attributeName="opacity" from="0" to="1" dur="1s" begin="0.5s" fill="freeze"/>
      <rect x="648" y="120" width="304" height="224" rx="10" fill="${P.bg2}" stroke="${P.line}"/>
      <circle cx="668" cy="138" r="4" fill="#ff5f57" opacity="0.7"/>
      <circle cx="682" cy="138" r="4" fill="#febc2e" opacity="0.7"/>
      <circle cx="696" cy="138" r="4" fill="#28c840" opacity="0.7"/>
      <line x1="648" y1="152" x2="952" y2="152" stroke="${P.line2}"/>
      ${boxRows}
      <text x="672" y="306" font-family="${P.mono}" font-size="10.5" fill="${P.muted}" letter-spacing="0.3">● prefeitura de catanduva</text>
      <text x="888" y="306" font-family="${P.mono}" font-size="10.5" fill="${P.accent}" letter-spacing="0.3">active</text>
      <text x="672" y="326" font-family="${P.mono}" font-size="10.5" fill="${P.muted}" letter-spacing="0.3">● actus sistemas</text>
      <text x="888" y="326" font-family="${P.mono}" font-size="10.5" fill="${P.accent}" letter-spacing="0.3">active</text>
    </g>

    <!-- rodapé com números -->
    <line x1="40" y1="356" x2="960" y2="356" stroke="${P.line}" stroke-width="1"/>
    ${statsSvg}

    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${P.line}"/>
  </g>
</svg>`;
}

/* ── títulos de seção ────────────────────────────────────── */
function sectionTitle(label, line1, line2 = "") {
  const W = 1000;
  const H = line2 ? 210 : 156;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(line1 + " " + line2)}">
  <title>${esc((line1 + " " + line2).trim())}</title>
  <defs>
    <radialGradient id="g" cx="10%" cy="0%" r="80%">
      <stop offset="0%" stop-color="${P.accent}" stop-opacity="0.07"/>
      <stop offset="100%" stop-color="${P.accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="${P.bg}"/>
  <rect width="${W}" height="${H}" fill="url(#g)"/>

  <text x="4" y="34" font-family="${P.mono}" font-size="11" fill="${P.accent}" letter-spacing="2.4">${esc(label)}</text>

  <text x="3" y="114" font-family="${P.display}" font-size="60" fill="${P.ink}" letter-spacing="-2" transform="scale(0.86 1)">${esc(line1)}</text>
  ${
    line2
      ? `<text x="3" y="174" font-family="${P.display}" font-size="60" fill="${P.ink}" letter-spacing="-2" transform="scale(0.86 1)">${esc(line2)}</text>`
      : ""
  }

  <rect x="4" y="${H - 14}" width="0" height="3" fill="${P.accent}">
    <animate attributeName="width" values="0;120;120" keyTimes="0;0.5;1" dur="1.4s" begin="0.1s" fill="freeze"/>
  </rect>
  <line x1="4" y1="${H - 12.5}" x2="${W}" y2="${H - 12.5}" stroke="${P.line2}"/>
</svg>`;
}

/* ── faixa que passa ─────────────────────────────────────── */
function marqueeStrip() {
  const W0 = 1000;
  const H = 96;
  const perChar = 8.6;

  const rows = [
    {
      y: 34,
      text:
        "$ python -m flask run   ·   $ mysql -u root -p   ·   $ nginx -s reload   ·   " +
        "$ systemctl restart actus   ·   $ n8n start   ·   $ git push origin main   ·   ",
      dur: 30,
      reverse: false,
    },
    {
      y: 76,
      text:
        "NEXT.JS · REACT · PYTHON · FLASK · MYSQL · N8N · AGENTES DE IA · LLMS · LINUX · NGINX · VPS · ",
      dur: 38,
      reverse: true,
    },
  ];

  const rowsSvg = rows
    .map((row) => {
      const W = Math.round(row.text.length * perChar);
      const copies = Math.ceil((W0 + W) / W) + 1;

      const parts = row.text.split(/(\$)/).map((part) =>
        part === "$"
          ? `<tspan fill="${P.accent}">$</tspan>`
          : `<tspan fill="${P.muted}">${esc(part)}</tspan>`
      );

      const texts = Array.from(
        { length: copies },
        (_, k) =>
          `<text x="${k * W}" y="${row.y}" font-family="${P.mono}" font-size="11" ` +
          `letter-spacing="1.2" textLength="${W}" lengthAdjust="spacing">` +
          `${parts.join("")}</text>`
      ).join("\n        ");

      const from = row.reverse ? `-${W} 0` : "0 0";
      const to = row.reverse ? "0 0" : `-${W} 0`;

      return `
    <g>
      <animateTransform attributeName="transform" type="translate" from="${from}" to="${to}"
        dur="${row.dur}s" repeatCount="indefinite"/>
      ${texts}
    </g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W0}" height="${H}" viewBox="0 0 ${W0} ${H}" role="img" aria-label="Stack e comandos">
  <title>Stack e comandos</title>
  <defs>
    <linearGradient id="fadeH" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${P.bg}" stop-opacity="1"/>
      <stop offset="12%" stop-color="${P.bg}" stop-opacity="0"/>
      <stop offset="88%" stop-color="${P.bg}" stop-opacity="0"/>
      <stop offset="100%" stop-color="${P.bg}" stop-opacity="1"/>
    </linearGradient>
    <clipPath id="stripClip"><rect width="${W0}" height="${H}"/></clipPath>
  </defs>
  <g clip-path="url(#stripClip)">
    <rect width="${W0}" height="${H}" fill="${P.bg}"/>
    <line x1="0" y1="20" x2="${W0}" y2="20" stroke="${P.line2}"/>
    <line x1="0" y1="54" x2="${W0}" y2="54" stroke="${P.line2}"/>
    <line x1="0" y1="94" x2="${W0}" y2="94" stroke="${P.line2}"/>
    ${rowsSvg}
    <rect width="${W0}" height="${H}" fill="url(#fadeH)"/>
  </g>
</svg>`;
}

/* ── cobrinha que come a stack ───────────────────────────── */
function snakeGame() {
  const W = 1000;
  const H = 240;
  const T = 11; // duração de um ciclo, em segundos

  const x0 = -60;
  const x1 = 1060;
  const mid = 148;
  const amp = 30;
  const period = 380;
  const step = 6;

  /* caminho: senoide que cruza o eixo exatamente nos itens */
  const samples = [];
  for (let x = x0; x <= x1; x += step) {
    const y = mid + amp * Math.sin(((x - 110) / period) * Math.PI * 2);
    samples.push({ x, y });
  }

  /* comprimento de arco acumulado, para acertar o instante da mordida */
  const cum = [0];
  for (let i = 1; i < samples.length; i++) {
    const dx = samples[i].x - samples[i - 1].x;
    const dy = samples[i].y - samples[i - 1].y;
    cum.push(cum[i - 1] + Math.hypot(dx, dy));
  }
  const total = cum[cum.length - 1];

  const fracAt = (x) => {
    let best = 0;
    let dist = Infinity;
    samples.forEach((s, i) => {
      const d = Math.abs(s.x - x);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    return cum[best] / total;
  };

  const path = `M ${samples.map((s) => `${s.x} ${s.y.toFixed(1)}`).join(" L ")}`;
  const items = [
    { x: 110, label: "FULL STACK" },
    { x: 300, label: "PYTHON" },
    { x: 490, label: "N8N" },
    { x: 680, label: "LLMS" },
    { x: 870, label: "LINUX" },
  ];

  const eats = items.map((it) => fracAt(it.x));

  /* cada item some no instante em que a cabeça chega */
  const itemSvg = items
    .map((it, i) => {
      const f = eats[i];
      const w = Math.round(it.label.length * 8.4 + 26);
      const x = it.x - w / 2;
      const fade = Math.min(f + 0.012, 0.999);

      return `
    <g>
      <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;${f.toFixed(4)};${fade.toFixed(4)};1"
        dur="${T}s" repeatCount="indefinite"/>
      <rect x="${x}" y="132" width="${w}" height="30" rx="15" fill="${P.bg2}" stroke="${P.line}"/>
      <text x="${it.x}" y="152" text-anchor="middle" font-family="${P.mono}" font-size="11.5"
        letter-spacing="1.4" fill="${P.muted}">${esc(it.label)}</text>
    </g>`;
    })
    .join("");

  /* estouro no momento da mordida */
  const bursts = items
    .map((it, i) => {
      const f = eats[i];
      const a = f.toFixed(4);
      const b = Math.min(f + 0.006, 0.998).toFixed(4);
      const c = Math.min(f + 0.05, 0.999).toFixed(4);

      return `
    <g opacity="0">
      <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;${a};${b};${c};1"
        dur="${T}s" repeatCount="indefinite"/>
      <rect x="${it.x - 5}" y="${145}" width="10" height="10" fill="${P.accent}"/>
      <rect x="${it.x - 14}" y="${150}" width="5" height="5" fill="${P.accent2}"/>
      <rect x="${it.x + 9}" y="${150}" width="5" height="5" fill="${P.accent2}"/>
    </g>`;
    })
    .join("");

  /* placar: cada número fica visível até a próxima mordida */
  const scores = Array.from({ length: items.length + 1 }, (_, k) => {
    const start = k === 0 ? 0 : eats[k - 1];
    const isLast = k === items.length;
    const end = isLast ? 1 : eats[k];
    const value = String(k).padStart(3, "0");
    const s = start.toFixed(4);

    let values;
    let keyTimes;

    if (k === 0) {
      values = "1;1;0;0";
      keyTimes = `0;${end.toFixed(4)};${Math.min(end + 0.004, 0.999).toFixed(4)};1`;
    } else if (isLast) {
      values = "0;0;1;1";
      keyTimes = `0;${s};${s};1`;
    } else {
      values = "0;0;1;1;0;0";
      keyTimes = `0;${s};${s};${end.toFixed(4)};${Math.min(end + 0.004, 0.999).toFixed(4)};1`;
    }

    return `<text x="952" y="40" text-anchor="end" font-family="${P.mono}" font-size="11"
      letter-spacing="1.6" fill="${P.accent}" opacity="0">
      <animate attributeName="opacity" values="${values}" keyTimes="${keyTimes}"
        dur="${T}s" repeatCount="indefinite"/>
      ${value}
    </text>`;
  }).join("");

  /* corpo: cada segmento segue o mesmo caminho com atraso */
  const segments = Array.from({ length: 15 }, (_, i) => {
    const head = i === 0;
    const size = head ? 13 : 9.5;
    const delay = (-i * 0.16).toFixed(2);
    const opacity = Math.max(0.35, 1 - i * 0.045).toFixed(2);

    return `
    <g>
      <rect x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" rx="2.5"
        fill="${head ? P.accent : "#93cf3e"}" opacity="${opacity}"/>
      ${head ? `<circle cx="2.5" cy="-2.2" r="1.7" fill="${P.bg}"/>` : ""}
      <animateMotion dur="${T}s" repeatCount="indefinite" rotate="auto" begin="${delay}s">
        <mpath xlink:href="#snakePath" href="#snakePath"/>
      </animateMotion>
    </g>`;
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Cobrinha comendo a stack: full stack, python, n8n, llms, linux">
  <title>Cobrinha comendo a stack</title>
  <defs>
    <radialGradient id="sg" cx="18%" cy="0%" r="80%">
      <stop offset="0%" stop-color="${P.accent}" stop-opacity="0.09"/>
      <stop offset="100%" stop-color="${P.accent}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="sgrid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" stroke="#ffffff" stroke-opacity="0.022" stroke-width="1"/>
    </pattern>
    <path id="snakePath" d="${path}" fill="none"/>
  </defs>

  <rect width="${W}" height="${H}" fill="${P.bg}"/>
  <rect width="${W}" height="${H}" fill="url(#sgrid)"/>
  <rect width="${W}" height="${H}" fill="url(#sg)"/>

  <text x="28" y="40" font-family="${P.mono}" font-size="10" fill="${P.dim}" letter-spacing="1.8">[[MINIGAME]]</text>
  <text x="130" y="40" font-family="${P.mono}" font-size="10" fill="${P.dim}" letter-spacing="1.8">PONTOS</text>
  ${scores}

  <line x1="28" y1="60" x2="972" y2="60" stroke="${P.line2}"/>
  <line x1="28" y1="214" x2="972" y2="214" stroke="${P.line2}"/>

  ${itemSvg}
  ${bursts}
  ${segments}

  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="none" stroke="${P.line}"/>
</svg>`;
}

/* ── tabela de stack ─────────────────────────────────────── */
function stackTable(stack) {
  const W = 1000;
  const rowH = 54;
  const H = 66 + stack.length * rowH + 14;

  const rows = stack
    .map((group, i) => {
      const y = 66 + i * rowH;
      return `
    <g opacity="0">
      <animate attributeName="opacity" from="0" to="1" dur="0.5s" begin="${0.15 + i * 0.08}s" fill="freeze"/>
      <line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${P.line2}"/>
      <text x="3" y="${y + 32}" font-family="${P.mono}" font-size="11" fill="${P.accent}" letter-spacing="1.8">${esc(group.layer)}</text>
      <text x="233" y="${y + 32}" font-family="${P.sans}" font-size="14.5" fill="${P.muted}">${esc(group.items.join(" · "))}</text>
    </g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Stack">
  <title>Stack</title>
  <rect width="${W}" height="${H}" fill="${P.bg}"/>
  <text x="3" y="26" font-family="${P.mono}" font-size="10" fill="${P.dim}" letter-spacing="1.8">CAMADA</text>
  <text x="233" y="26" font-family="${P.mono}" font-size="10" fill="${P.dim}" letter-spacing="1.8">FERRAMENTAS</text>
  ${rows}
  <line x1="0" y1="${H - 12}" x2="${W}" y2="${H - 12}" stroke="${P.line2}"/>
</svg>`;
}

/* ── card de projeto ─────────────────────────────────────── */
function projectCard(p) {
  const W = 480;
  const H = 268;
  const lines = wrap(p.description, 56).slice(0, 4);

  const tags = p.tags
    .map((t, i) => {
      const x = 26 + i * 0; // posicionado abaixo, calculado em sequência
      return { t, x };
    })
    .reduce((acc, { t }) => {
      const prev = acc[acc.length - 1];
      const x = prev ? prev.x + prev.w + 8 : 26;
      const w = Math.round(t.length * 6.1 + 20);
      acc.push({ t, x, w });
      return acc;
    }, []);

  const tagSvg = tags
    .map(
      ({ t, x, w }) => `
      <rect x="${x}" y="212" width="${w}" height="22" rx="11" fill="none" stroke="${P.line}"/>
      <text x="${x + w / 2}" y="227" text-anchor="middle" font-family="${P.mono}" font-size="9" fill="${P.muted}" letter-spacing="0.8">${esc(t.toUpperCase())}</text>`
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(p.title)} — ${esc(p.subtitle)}">
  <title>${esc(p.title)}</title>
  <defs>
    <linearGradient id="h" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${P.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${P.accent}" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="${P.accent}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10" fill="${P.bg2}" stroke="${P.line}"/>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10" fill="none" stroke="url(#h)" stroke-width="1.5" opacity="0.6">
    <animate attributeName="opacity" values="0.15;0.55;0.15" dur="5s" repeatCount="indefinite"/>
  </rect>

  <text x="${W - 26}" y="38" text-anchor="end" font-family="${P.mono}" font-size="10" fill="${P.dim}" letter-spacing="1.4">${esc(p.index)}</text>

  <text x="26" y="66" font-family="${P.display}" font-size="28" fill="${P.ink}" letter-spacing="-0.6" transform="scale(0.95 1)">${esc(p.title.toUpperCase())}</text>
  <text x="26" y="88" font-family="${P.mono}" font-size="9.5" fill="${P.accent2}" letter-spacing="1.6">${esc(p.subtitle.toUpperCase())}</text>

  ${lines.map((l, i) => `<text x="26" y="${114 + i * 19}" font-family="${P.sans}" font-size="11.5" fill="${P.muted}">${esc(l)}</text>`).join("\n  ")}
  ${tagSvg}

  <text x="26" y="254" font-family="${P.mono}" font-size="9" fill="${P.dim}" letter-spacing="1.2">${esc(p.status.toUpperCase())}</text>
</svg>`;
}

/* ── README ──────────────────────────────────────────────── */
function readme(d) {
  const cards = d.projects
    .map(
      (p) => `<a href="${p.url}"><img src="assets/projeto-${p.slug}.svg" alt="${esc(p.title)} — ${esc(p.subtitle)}" width="440"></a>`
    );

  const rows = [];
  for (let i = 0; i < cards.length; i += 2) {
    rows.push(
      `<tr>\n  <td width="50%" align="center">${cards[i] ?? ""}</td>\n  <td width="50%" align="center">${cards[i + 1] ?? ""}</td>\n</tr>`
    );
  }

  const certs = d.certifications
    .map(
      (c) =>
        `| **${esc(c.title)}** | ${esc(c.issuer)} | ${esc(c.date)} | \`${esc(c.code)}\` |`
    )
    .join("\n");

  return `<div align="center">

[![Diego Belarmino — Senior Full Stack Engineer](assets/banner.svg)](https://diegobelarmino.github.io)

</div>

[![Sobre](assets/titulo-sobre.svg)](https://diegobelarmino.github.io/#sobre)

Desenvolvedor full stack e analista de sistemas com **10+ anos** de código em produção. Atuo na área de Tecnologia da Informação da **Prefeitura Municipal de Catanduva** e sou fundador da **Actus Sistemas**, onde entrego software sob medida para organizações públicas e privadas.

Trabalho as duas pontas: interfaces em **Next.js e React** na frente, **APIs em Python/Flask e Node.js** no back, **MySQL** no dado e **Linux/VPS** no deploy. Nos últimos anos o foco virou **automação com IA**: fluxos em **n8n**, **agentes** que integram sistemas e **LLMs** para decidir, resumir e executar.

\`\`\`python
diego = {
    "papel": "Senior Full Stack Engineer & Systems Analyst",
    "front": ["Next.js", "React", "TypeScript"],
    "back": ["Python", "Flask", "Node.js", "APIs REST"],
    "dados": ["MySQL", "Pandas"],
    "ia": ["n8n", "agentes de IA", "LLMs", "Azure AI"],
    "infra": ["Linux", "VPS", "Nginx", "GitHub Actions"],
    "onde": "Catanduva, SP · remoto",
    "empresa": "Actus Sistemas",
    "sitio": "https://diegobelarmino.github.io",
}
\`\`\`

<div align="center">

![Comandos e stack](assets/faixa.svg)

</div>

[![Stack](assets/titulo-stack.svg)](https://diegobelarmino.github.io/#stack)

<div align="center">

![Stack](assets/stack.svg)

</div>

[![Projetos](assets/titulo-projetos.svg)](https://diegobelarmino.github.io/#projetos)

<div align="center">

<table>
${rows.join("\n")}
</table>

</div>

[![Credenciais](assets/titulo-credenciais.svg)](https://diegobelarmino.github.io/#certificacoes)

| Certificação | Emissor | Data | Credencial |
| --- | --- | --- | --- |
${certs}

![Cobrinha](assets/titulo-cobrinha.svg)

<div align="center">

![A cobrinha comendo a stack](assets/cobrinha.svg)

</div>

[![Contato](assets/titulo-contato.svg)](https://diegobelarmino.github.io/#contato)

<div align="center">

[**site**](https://diegobelarmino.github.io)  ·  [**github**](https://github.com/diegobelarmino)  ·  [**pypi / inspecao**](https://pypi.org/project/inspecao/)

<sub>HTML · CSS · JS · SVG animado · sem framework</sub>

</div>
`;
}

/* ── execução ────────────────────────────────────────────── */
async function load() {
  for (const path of CANDIDATES) {
    try {
      return JSON.parse(await readFile(path, "utf8"));
    } catch {
      /* tenta o próximo */
    }
  }
  throw new Error(
    "profile.json não encontrado. Esperado em assets/data/ ou no repositório do site."
  );
}

const d = await load();

await mkdir(OUT, { recursive: true });

const files = {
  "banner.svg": banner(d),
  "titulo-sobre.svg": sectionTitle("[[02_00_SOBRE]]", "QUEM ESTÁ", "DO OUTRO LADO"),
  "titulo-stack.svg": sectionTitle("[[03_00_STACK]]", "COM O QUE", "EU TRABALHO"),
  "titulo-projetos.svg": sectionTitle("[[04_00_PROJETOS]]", "COISAS QUE", "EU CONSTRUÍ"),
  "titulo-credenciais.svg": sectionTitle("[[05_00_CREDENCIAIS]]", "O QUE EU", "PROVEI SABER"),
  "titulo-cobrinha.svg": sectionTitle("[[MINIGAME]]", "A COBRINHA", "COME A STACK"),
  "titulo-contato.svg": sectionTitle("[[06_00_CONTATO]]", "VAMOS", "CONVERSAR"),
  "stack.svg": stackTable(d.stack),
  "faixa.svg": marqueeStrip(),
  "cobrinha.svg": snakeGame(),
};

for (const p of d.projects) {
  files[`projeto-${p.slug}.svg`] = projectCard(p);
}

for (const [name, content] of Object.entries(files)) {
  await writeFile(join(OUT, name), content, "utf8");
}

await writeFile(join(ROOT, "README.md"), readme(d), "utf8");

const kb = (s) => (Buffer.byteLength(s, "utf8") / 1024).toFixed(1) + " KB";
for (const [name, content] of Object.entries(files)) {
  console.log(`  ${name.padEnd(28)} ${kb(content)}`);
}
console.log(`  README.md gerado`);
console.log(`\n${Object.keys(files).length + 1} arquivos em ${OUT}`);
