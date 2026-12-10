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

/* badges de tecnologia do shields.io: [rótulo, slug do simple-icons] */
const BADGES = [
  ["Python", "python"],
  ["TypeScript", "typescript"],
  ["JavaScript", "javascript"],
  ["React", "react"],
  ["Next.js", "nextdotjs"],
  ["Node.js", "nodedotjs"],
  ["Flask", "flask"],
  ["FastAPI", "fastapi"],
  ["PostgreSQL", "postgresql"],
  ["MySQL", "mysql"],
  ["Redis", "redis"],
  ["Docker", "docker"],
  ["Kubernetes", "kubernetes"],
  ["Linux", "linux"],
  ["Nginx", "nginx"],
  ["GitHub%20Actions", "githubactions"],
  ["Git", "git"],
  ["GitHub", "github"],
  ["OpenAPI", "openapiinitiative"],
  ["JWT", "jsonwebtokens"],
  ["PWA", "pwa"],
  ["HTML5", "html5"],
  ["CSS3", "css"],
  ["Bash", "gnubash"],
  ["Pandas", "pandas"],
  ["Scikit--Learn", "scikitlearn"],
  ["Matplotlib", null],
  ["Streamlit", "streamlit"],
  ["pytest", "pytest"],
  ["Ruff", "ruff"],
  ["PyPI", "pypi"],
  ["npm", "npm"],
  ["OWASP", "owasp"],
  ["n8n", "n8n"],
  ["Azure%20AI", null],
  ["Swift", "swift"],
  ["SwiftUI", null],
  ["Xcode", "xcode"],
  ["iOS", "ios"],
  ["MCP", null],
];

const badge = ([label, logo]) => {
  const alt = label.replace(/%20/g, " ").replace(/--/g, "-");
  if (logo && logo.endsWith(".svg")) return `![${alt}](${logo})`;
  const icon = logo ? `&logo=${logo}` : "";
  return `![${alt}](https://img.shields.io/badge/-${label}-000?style=flat${icon})`;
};

const badgeRow = () => {
  const rows = [];
  for (let i = 0; i < BADGES.length; i += 7) rows.push(BADGES.slice(i, i + 7));

  return rows.map((row) => row.map(badge).join(" ")).join("<br>\n");
};

/* ferramentas de desenvolvimento assistido por IA */
const AI_BADGES = [
  ["OpenCode", "opencode"],
  ["Claude", "claude"],
  ["GitHub%20Copilot", "githubcopilot"],
  ["Codex", "assets/badge-codex.svg"],
  ["Cursor", "cursor"],
];

const aiRow = () => AI_BADGES.map(badge).join(" ");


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
  const roles = d.roles.map((role) => role.toUpperCase());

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
      <text x="${RX}" y="${RY}" font-family="${P.mono}" font-size="11.9" fill="${P.ink}"
        letter-spacing="0.4">${esc(role)}</text>
      <rect x="${RX + w + 4}" y="${RY - 11}" width="7" height="13" fill="${P.accent}">
        <animate attributeName="opacity" values="1;0;1" dur="1.05s" repeatCount="indefinite"/>
      </rect>
    </g>`;
  });

  const boxLines = [
    ["$ whoami", P.accent2],
    ["diego belarmino", P.muted],
    ["$ cat stack.txt", P.accent2],
    ["next.js · react · ts · python", P.muted],
    ["flask · fastapi · node · postgres", P.muted],
    ["$ docker ps", P.accent2],
    ["k8s · nginx · linux · ci/cd", P.muted],
  ];

  const boxRows = boxLines
    .map(
      ([line, color], i) =>
        `<text x="672" y="${176 + i * 20}" font-family="${P.mono}" font-size="10.5" fill="${color}" letter-spacing="0.3">${esc(line)}</text>`
    )
    .join("\n      ");

  const stats = d.stats.map((s) => [
    `${s.value}${s.suffix ?? ""}`,
    s.label.toUpperCase(),
  ]);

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

    <g>
      <text x="46" y="182" font-family="${P.display}" font-size="88" fill="${P.ink}" letter-spacing="-2" transform="scale(0.84 1)">DIEGO</text>
      <text x="46" y="258" font-family="${P.display}" font-size="88" fill="${P.ink}" letter-spacing="-2" transform="scale(0.84 1)">BELARMINO</text>
    </g>

    <text x="48" y="288" font-family="${P.mono}" font-size="10.5" fill="${P.muted}" letter-spacing="1.6">SENIOR FULL STACK ENGINEER / SYSTEMS ANALYST</text>

    <text x="${RX}" y="${RY}" font-family="${P.mono}" font-size="11.9" fill="${P.accent}" letter-spacing="0.4">&gt;</text>
    <g transform="translate(16 0)">${typed}
    </g>

    <!-- cartão terminal -->
    <g>
      <rect x="648" y="120" width="304" height="224" rx="10" fill="${P.bg2}" stroke="${P.line}"/>
      <circle cx="668" cy="138" r="4" fill="#ff5f57" opacity="0.7"/>
      <circle cx="682" cy="138" r="4" fill="#febc2e" opacity="0.7"/>
      <circle cx="696" cy="138" r="4" fill="#28c840" opacity="0.7"/>
      <text x="938" y="142" text-anchor="end" font-family="${P.mono}" font-size="9" fill="${P.dim}" letter-spacing="0.8">diego@actus — zsh</text>
      <line x1="648" y1="152" x2="952" y2="152" stroke="${P.line2}"/>
      ${boxRows}
      <line x1="672" y1="304" x2="928" y2="304" stroke="${P.line2}"/>
      <text x="672" y="322" font-family="${P.mono}" font-size="10.5" fill="${P.muted}" letter-spacing="0.3">● actus sistemas</text>
      <text x="928" y="322" text-anchor="end" font-family="${P.mono}" font-size="10.5" fill="${P.accent}" letter-spacing="0.3">active</text>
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
        "$ docker compose up -d   ·   $ kubectl get pods   ·   $ nginx -s reload   ·   " +
        "$ systemctl status actus   ·   $ n8n start   ·   $ swift build   ·   $ git push origin main   ·   ",
      dur: 32,
      reverse: false,
    },
    {
      y: 76,
      text:
        "NEXT.JS · REACT · TYPESCRIPT · PYTHON · FLASK · FASTAPI · NODE.JS · MYSQL · POSTGRESQL · REDIS · DOCKER · KUBERNETES · LINUX · NGINX · N8N · LLMS · OWASP · JWT · LGPD · SWIFT · ",
      dur: 58,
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
  const H = 236;

  /* grade de contribuições: 53 semanas × 7 dias */
  const CELL = 13;
  const PITCH = 16;
  const COLS = 53;
  const ROWS = 7;

  const gridX = 80;
  const gridY = 84;
  const gridW = COLS * PITCH - 3;
  const gridH = ROWS * PITCH - 3;

  const rowY = (r) => gridY + r * PITCH + CELL / 2;
  const leftX = gridX + CELL / 2;
  const rightX = gridX + (COLS - 1) * PITCH + CELL / 2;

  /* fonte 4×7 desenhada em quadradinhos */
  const GLYPHS = {
    A: ["0110", "1001", "1001", "1111", "1001", "1001", "1001"],
    B: ["1110", "1001", "1001", "1110", "1001", "1001", "1110"],
    C: ["0111", "1000", "1000", "1000", "1000", "1000", "0111"],
    D: ["1110", "1001", "1001", "1001", "1001", "1001", "1110"],
    E: ["1111", "1000", "1000", "1110", "1000", "1000", "1111"],
    F: ["1111", "1000", "1000", "1110", "1000", "1000", "1000"],
    G: ["0111", "1000", "1000", "1011", "1001", "1001", "0111"],
    H: ["1001", "1001", "1001", "1111", "1001", "1001", "1001"],
    I: ["1110", "0100", "0100", "0100", "0100", "0100", "1110"],
    J: ["0011", "0010", "0010", "0010", "0010", "1010", "0100"],
    K: ["1001", "1010", "1010", "1100", "1010", "1010", "1001"],
    L: ["1000", "1000", "1000", "1000", "1000", "1000", "1111"],
    M: ["1001", "1111", "1111", "1001", "1001", "1001", "1001"],
    N: ["1001", "1101", "1101", "1011", "1011", "1001", "1001"],
    O: ["0110", "1001", "1001", "1001", "1001", "1001", "0110"],
    P: ["1110", "1001", "1001", "1110", "1000", "1000", "1000"],
    Q: ["0110", "1001", "1001", "1001", "1011", "0110", "0011"],
    R: ["1110", "1001", "1001", "1110", "1010", "1010", "1001"],
    S: ["0111", "1000", "1000", "0110", "0001", "0001", "1110"],
    T: ["1111", "0100", "0100", "0100", "0100", "0100", "0100"],
    U: ["1001", "1001", "1001", "1001", "1001", "1001", "0110"],
    V: ["1001", "1001", "1001", "1001", "1001", "0110", "0110"],
    W: ["1001", "1001", "1001", "1011", "1111", "1111", "1001"],
    X: ["1001", "1001", "0110", "0110", "0110", "1001", "1001"],
    Y: ["1001", "1001", "0110", "0110", "0100", "0100", "0100"],
    Z: ["1111", "0001", "0010", "0110", "1000", "1000", "1111"],
    ".": ["0000", "0000", "0000", "0000", "0000", "0110", "0110"],
    " ": ["0000", "0000", "0000", "0000", "0000", "0000", "0000"],
  };

  /* quadradinhos acesos escrevem o nome, centralizado na grade */
  const wordCells = (word) => {
    const width = word.length * 5 - 1;
    let col = Math.floor((COLS - width) / 2);
    const cells = [];

    for (const ch of word) {
      const glyph = GLYPHS[ch] ?? GLYPHS[" "];
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < 4; c++) {
          if (glyph[r][c] === "1") cells.push({ c: col + c, r });
        }
      }
      col += 5;
    }

    return cells;
  };

  const words = ["NEXT.JS", "PYTHON", "DOCKER", "KUBERNETES", "SWIFT"];
  const T = 100; /* ciclo completo, em segundos */

  /* caminho único: entra, come um nome linha por linha, sai e volta fora do quadro */
  const BODY = 26;
  const LEAD = 240;

  const pathSegs = [];
  const addSeg = (seg) => pathSegs.push(seg);

  let cx = leftX - LEAD;

  words.forEach((_, k) => {
    if (k > 0) {
      const exitY = rowY(ROWS - 1);
      const underY = H + 48;
      const backX = -LEAD - 30;

      addSeg({ x1: rightX + LEAD, y1: exitY, x2: rightX + LEAD, y2: underY });
      addSeg({ x1: rightX + LEAD, y1: underY, x2: backX, y2: underY });
      addSeg({ x1: backX, y1: underY, x2: backX, y2: rowY(0) });
      addSeg({ x1: backX, y1: rowY(0), x2: leftX - LEAD, y2: rowY(0) });

      cx = leftX - LEAD;
    }

    for (let r = 0; r < ROWS; r++) {
      const endX = r % 2 === 0 ? rightX : leftX;
      addSeg({ x1: cx, y1: rowY(r), x2: endX, y2: rowY(r), word: k, row: r });
      cx = endX;
      if (r < ROWS - 1) {
        addSeg({ x1: cx, y1: rowY(r), x2: cx, y2: rowY(r + 1) });
      }
    }

    addSeg({
      x1: rightX,
      y1: rowY(ROWS - 1),
      x2: rightX + LEAD,
      y2: rowY(ROWS - 1),
    });

    cx = rightX + LEAD;
  });

  /* trecho extra fora do quadro para a cauda sair antes do loop reiniciar */
  addSeg({
    x1: rightX + LEAD,
    y1: rowY(ROWS - 1),
    x2: rightX + LEAD + 900,
    y2: rowY(ROWS - 1),
  });

  const lens = pathSegs.map((s) => Math.hypot(s.x2 - s.x1, s.y2 - s.y1));
  const prefix = [];
  let total = 0;
  lens.forEach((len, i) => {
    prefix[i] = total;
    total += len;
  });

  const perSecond = total / T;
  const LAG = PITCH / perSecond;

  /* instante em que a cabeça começa a serpentina de cada nome */
  const wordStart = words.map((_, k) => {
    const i = pathSegs.findIndex((s) => s.word === k);
    return prefix[i] / perSecond;
  });

  /* fração do caminho em que a cabeça passa pelo centro do quadradinho */
  const fracAt = (word, row, xc) => {
    const i = pathSegs.findIndex((s) => s.word === word && s.row === row);
    return (prefix[i] + Math.abs(xc - pathSegs[i].x1)) / total;
  };

  const path =
    `M ${pathSegs[0].x1} ${pathSegs[0].y1} ` +
    pathSegs
      .slice(1)
      .map((s) => `L ${s.x2} ${s.y2}`)
      .join(" ");

  /* níveis de contribuição */
  const LEVEL = ["#245c36", "#2f7a44", "#3ea757", "#63d97f"];
  const levelOf = (c, r) => {
    const h = (c * 5 + r * 11) % 13;
    return LEVEL[h === 0 ? 0 : h < 3 ? 1 : h < 8 ? 2 : 3];
  };

  /* cada quadradinho: pinta antes da cobra chegar, some quando ela morde */
  const cellSvg = words
    .map((word, k) => {
      const paintStart = k === 0 ? 0 : Math.max(0, wordStart[k] - 1.2);

      return wordCells(word)
        .map(({ c, r }) => {
          const f = fracAt(k, r, gridX + c * PITCH + CELL / 2);
          const eat = f;
          const eatEnd = Math.min(eat + 0.06 / T, 0.9999);

          let values;
          let keyTimes;

          if (k === 0) {
            values = "1;1;0;0";
            keyTimes = `0;${eat.toFixed(4)};${eatEnd.toFixed(4)};1`;
          } else {
            const paint = (paintStart + c * 0.008) / T;
            const paintEnd = Math.min(paint + 0.12 / T, eat - 0.001);
            values = "0;0;1;1;0;0";
            keyTimes = `0;${paint.toFixed(4)};${paintEnd.toFixed(4)};${eat.toFixed(
              4
            )};${eatEnd.toFixed(4)};1`;
          }

          return `
    <rect x="${gridX + c * PITCH}" y="${gridY + r * PITCH}" width="${CELL}" height="${CELL}"
      rx="2.6" fill="${levelOf(c, r)}">
      <animate attributeName="opacity" values="${values}" keyTimes="${keyTimes}"
        dur="${T}s" repeatCount="indefinite"/>
    </rect>`;
        })
        .join("");
    })
    .join("");

  /* corpo: quadradinhos de contribuição atrás da cabeça */
  const snakeSvg = Array.from({ length: BODY }, (_, i) => {
    const head = i === 0;
    const delay = (i * LAG).toFixed(3);
    const fill = head ? P.accent : "#8fe03c";

    return `
    <g opacity="0">
      <animate attributeName="opacity" from="0" to="1" dur="0.2s" begin="${delay}s" fill="freeze"/>
      <rect x="${-CELL / 2}" y="${-CELL / 2}" width="${CELL}" height="${CELL}" rx="2.6" fill="${fill}"/>
      ${head ? `<circle cx="3.4" cy="-3.2" r="1.7" fill="#0a0f14"/>` : ""}
      <animateMotion dur="${T}s" repeatCount="indefinite" begin="${delay}s" rotate="auto">
        <mpath xlink:href="#snakePath" href="#snakePath"/>
      </animateMotion>
    </g>`;
  }).join("");

  /* rótulos de mês e dia, como no gráfico de contribuições */
  const MONTHS = [
    ["DEZ", 0],
    ["JAN", 4],
    ["FEV", 9],
    ["MAR", 13],
    ["ABR", 17],
    ["MAI", 22],
    ["JUN", 26],
    ["JUL", 30],
    ["AGO", 35],
    ["SET", 39],
    ["OUT", 43],
    ["NOV", 48],
  ];

  const monthSvg = MONTHS.map(
    ([label, c]) =>
      `<text x="${gridX + c * PITCH}" y="${gridY - 12}" font-family="${P.mono}" font-size="9.4" fill="${P.dim}" letter-spacing="0.8">${label}</text>`
  ).join("\n  ");

  const daySvg = [
    ["SEG", 1],
    ["QUA", 3],
    ["SEX", 5],
  ]
    .map(
      ([label, r]) =>
        `<text x="${gridX - 10}" y="${rowY(r) + 3.3}" text-anchor="end" font-family="${P.mono}" font-size="9.2" fill="${P.dim}" letter-spacing="0.8">${label}</text>`
    )
    .join("\n  ");

  /* legenda menos/mais */
  const legend = ["#12171e", ...LEVEL];
  const legendSvg = legend
    .map(
      (fill, i) =>
        `<rect x="${879 + i * 15}" y="${H - 31}" width="11" height="11" rx="2.4" fill="${fill}"/>`
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="A cobrinha comendo a stack linha por linha: Next.js, Python, Docker, Kubernetes e Swift, escritos em quadradinhos de contribuição">
  <title>A cobrinha come a stack</title>
  <defs>
    <pattern id="scells" width="${PITCH}" height="${PITCH}" patternUnits="userSpaceOnUse" x="${gridX}" y="${gridY}">
      <rect width="${CELL}" height="${CELL}" rx="2.6" fill="#12171e"/>
    </pattern>
    <path id="snakePath" d="${path}" fill="none"/>
  </defs>

  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="${P.bg}" stroke="${P.line}"/>

  <text x="24" y="34" font-family="${P.sans}" font-size="14.5" fill="${P.ink}">A stack pintada no último ano</text>
  <text x="976" y="33" text-anchor="end" font-family="${P.mono}" font-size="9.4" fill="${P.dim}" letter-spacing="1.4">MINIGAME · LINHA POR LINHA</text>

  ${monthSvg}
  ${daySvg}

  <rect x="${gridX}" y="${gridY}" width="${gridW}" height="${gridH}" fill="url(#scells)"/>

  ${cellSvg}

  ${snakeSvg}

  <text x="24" y="${H - 22}" font-family="${P.sans}" font-size="9.6" fill="${P.muted}">Cada quadradinho pintado é uma letra · a cobrinha come linha por linha</text>
  <text x="864" y="${H - 22}" text-anchor="end" font-family="${P.sans}" font-size="9.6" fill="${P.muted}">Menos</text>
  ${legendSvg}
  <text x="976" y="${H - 22}" text-anchor="end" font-family="${P.sans}" font-size="9.6" fill="${P.muted}">Mais</text>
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
    <g>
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

/* ── vertentes ───────────────────────────────────────────── */
function pillarsGrid(pillars) {
  const W = 1000;
  const cols = 2;
  const cardW = 488;
  const cardH = 168;
  const gap = 16;
  const rows = Math.ceil(pillars.length / cols);
  const H = rows * cardH + (rows - 1) * gap;

  const cards = pillars
    .map((p, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = col * (cardW + gap);
      const y = row * (cardH + gap);
      const desc = wrap(p.description, 62).slice(0, 3);

      let cursor = x + 24;
      const chips = p.tags
        .map((t) => {
          const w = Math.round(t.length * 5.9 + 20);
          const chip = `
      <rect x="${cursor}" y="${y + 128}" width="${w}" height="20" rx="10" fill="none" stroke="${P.line}"/>
      <text x="${cursor + w / 2}" y="${y + 142}" text-anchor="middle" font-family="${P.mono}" font-size="8.6" fill="${P.muted}" letter-spacing="0.6">${esc(t.toUpperCase())}</text>`;
          cursor += w + 7;
          return chip;
        })
        .join("");

      return `
    <g>
      <rect x="${x + 0.5}" y="${y + 0.5}" width="${cardW - 1}" height="${cardH - 1}" rx="10" fill="${P.bg2}" stroke="${P.line}"/>
      <rect x="${x}" y="${y + 16}" width="3" height="${cardH - 32}" fill="${P.accent}"/>

      <text x="${x + cardW - 22}" y="${y + 30}" text-anchor="end" font-family="${P.mono}" font-size="10" fill="${P.dim}" letter-spacing="1.4">${esc(p.index)}</text>
      <text x="${x + 24}" y="${y + 36}" font-family="${P.display}" font-size="23" fill="${P.ink}" letter-spacing="-0.4">${esc(p.title)}</text>
      <text x="${x + 24}" y="${y + 54}" font-family="${P.mono}" font-size="8.8" fill="${P.accent2}" letter-spacing="1.5">${esc(p.subtitle.toUpperCase())}</text>

      ${desc.map((l, k) => `<text x="${x + 24}" y="${y + 82 + k * 16}" font-family="${P.sans}" font-size="11.4" fill="${P.muted}">${esc(l)}</text>`).join("\n      ")}
      ${chips}
    </g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Vertentes de trabalho">
  <title>Vertentes de trabalho</title>
  <rect width="${W}" height="${H}" fill="${P.bg}"/>
  ${cards}
</svg>`;
}

/* ── arquitetura em camadas ──────────────────────────────── */
function architectureDiagram(layers) {
  const W = 1000;
  const bandH = 64;
  const gap = 14;
  const top = 50;
  const H = top + layers.length * (bandH + gap) - gap + 34;

  const bands = layers
    .map((layer, i) => {
      const y = top + i * (bandH + gap);

      let cursor = 182;
      const chips = layer.items
        .map((t) => {
          const w = Math.round(t.length * 6.6 + 24);
          const chip = `
      <rect x="${cursor}" y="${y + 18}" width="${w}" height="28" rx="6" fill="${P.bg}" stroke="${P.line}"/>
      <text x="${cursor + w / 2}" y="${y + 36}" text-anchor="middle" font-family="${P.mono}" font-size="9.6" fill="${P.muted}" letter-spacing="0.6">${esc(t.toUpperCase())}</text>`;
          cursor += w + 8;
          return chip;
        })
        .join("");

      const connector =
        i === layers.length - 1
          ? ""
          : `<path d="M166 ${y + bandH + 1} v${gap - 2}" stroke="${P.accent}" stroke-width="1" opacity="0.35"/>`;

      return `
    <g>
      <rect x="0.5" y="${y + 0.5}" width="${W - 1}" height="${bandH - 1}" rx="8" fill="${P.bg2}" stroke="${P.line}"/>
      <rect x="0" y="${y + 14}" width="3" height="${bandH - 28}" fill="${P.accent2}"/>
      <text x="20" y="${y + 30}" font-family="${P.mono}" font-size="10" fill="${P.accent}" letter-spacing="1.6">${esc(layer.layer)}</text>
      <text x="20" y="${y + 47}" font-family="${P.mono}" font-size="8.4" fill="${P.dim}" letter-spacing="1.2">L${String(i).padStart(2, "0")}</text>
      <line x1="168" y1="${y + 12}" x2="168" y2="${y + bandH - 12}" stroke="${P.line2}"/>
      ${chips}
      ${connector}
    </g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Arquitetura em camadas: experiência, aplicação, dados, plataforma e segurança">
  <title>Arquitetura em camadas</title>
  <rect width="${W}" height="${H}" fill="${P.bg}"/>
  <text x="3" y="28" font-family="${P.mono}" font-size="10" fill="${P.dim}" letter-spacing="1.8">CAMADA</text>
  <text x="182" y="28" font-family="${P.mono}" font-size="10" fill="${P.dim}" letter-spacing="1.8">TECNOLOGIAS</text>
  ${bands}
  <text x="3" y="${H - 8}" font-family="${P.mono}" font-size="8.6" fill="${P.dim}" letter-spacing="1.2">SEGURANÇA ATRAVESSA TODAS AS CAMADAS · NÃO É UMA ETAPA NO FIM</text>
</svg>`;
}

/* ── segurança em profundidade ───────────────────────────── */
function securityTable(layers) {
  const W = 1000;
  const rowH = 76;
  const top = 62;
  const H = top + layers.length * rowH + 34;

  const rows = layers
    .map((layer, i) => {
      const y = top + i * rowH;

      let cursor = 230;
      const chips = layer.items
        .map((t) => {
          const label = t.toUpperCase();
          const w = Math.round(label.length * 6.2 + 22);
          const chip = `
      <rect x="${cursor}" y="${y + 16}" width="${w}" height="26" rx="6" fill="${P.bg}" stroke="${P.line}"/>
      <text x="${cursor + w / 2}" y="${y + 33}" text-anchor="middle" textLength="${w - 14}" lengthAdjust="spacingAndGlyphs" font-family="${P.mono}" font-size="9.2" fill="${P.muted}" letter-spacing="0.4">${esc(label)}</text>`;
          cursor += w + 8;
          return chip;
        })
        .join("");

      return `
    <g>
      <line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${P.line2}"/>
      <rect x="0" y="${y + 14}" width="2.5" height="${rowH - 28}" fill="${P.accent2}"/>
      <text x="14" y="${y + 32}" font-family="${P.mono}" font-size="10.4" fill="${P.accent}" letter-spacing="1.4">${esc(layer.layer)}</text>
      <text x="14" y="${y + 50}" font-family="${P.mono}" font-size="8.4" fill="${P.dim}" letter-spacing="1.2">S${String(i + 1).padStart(2, "0")}</text>
      ${chips}
    </g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Segurança em profundidade: identidade, aplicação, API, infraestrutura e monitoramento">
  <title>Segurança em profundidade</title>
  <rect width="${W}" height="${H}" fill="${P.bg}"/>
  <text x="14" y="26" font-family="${P.mono}" font-size="10" fill="${P.dim}" letter-spacing="1.8">CAMADA</text>
  <text x="230" y="26" font-family="${P.mono}" font-size="10" fill="${P.dim}" letter-spacing="1.8">CONTROLES</text>
  ${rows}
  <text x="14" y="${H - 10}" font-family="${P.mono}" font-size="8.6" fill="${P.dim}" letter-spacing="1.1">DEFESA EM PROFUNDIDADE · NENHUM CONTROLE SOZINHO CARREGA O SISTEMA</text>
</svg>`;
}

/* ── em formação ─────────────────────────────────────────── */
function studyCard(s) {
  const W = 1000;
  const H = 168;
  const lines = wrap(s.note, 72).slice(0, 2);

  let cursor = 610;
  const chips = s.items
    .map((t) => {
      const w = Math.round(t.length * 7.4 + 24);
      const chip = `
      <rect x="${cursor}" y="${58}" width="${w}" height="28" rx="6" fill="${P.bg}" stroke="${P.line}"/>
      <text x="${cursor + w / 2}" y="${76}" text-anchor="middle" font-family="${P.mono}" font-size="9.6" fill="${P.muted}" letter-spacing="0.5">${esc(t.toUpperCase())}</text>`;
      cursor += w + 8;
      return chip;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Em formação: ${esc(s.title)}">
  <title>Em formação: ${esc(s.title)}</title>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10" fill="${P.bg2}" stroke="${P.line}"/>
  <rect x="0" y="28" width="3" height="${H - 56}" fill="${P.accent2}"/>
  <text x="24" y="34" font-family="${P.mono}" font-size="9.4" fill="${P.dim}" letter-spacing="1.8">[[EM_FORMACAO]]</text>
  <text x="976" y="34" text-anchor="end" font-family="${P.mono}" font-size="9.4" fill="${P.accent}" letter-spacing="1.4">${esc(s.subtitle.toUpperCase())}</text>
  <text x="24" y="80" font-family="${P.display}" font-size="32" fill="${P.ink}" letter-spacing="-0.8">${esc(s.title.toUpperCase())}</text>
  ${lines.map((l, i) => `<text x="24" y="${104 + i * 16}" font-family="${P.sans}" font-size="11.6" fill="${P.muted}">${esc(l)}</text>`).join("\n  ")}
  ${chips}
  <line x1="24" y1="140" x2="976" y2="140" stroke="${P.line2}"/>
  <rect x="24" y="137" width="180" height="3" fill="${P.line}"/>
  <rect x="24" y="137" width="44" height="3" fill="${P.accent}">
    <animate attributeName="width" values="30;170;30" dur="5s" repeatCount="indefinite"/>
  </rect>
</svg>`;
}

/* ── processo de entrega ─────────────────────────────────── */
function processFlow(steps) {
  const W = 1000;
  const H = 208;
  const n = steps.length;
  const x0 = 64;
  const x1 = W - 64;
  const step = (x1 - x0) / (n - 1);
  const y = 66;

  const nodes = steps
    .map((s, i) => {
      const x = x0 + i * step;
      const detail = wrap(s.detail, 21).slice(0, 2);
      return `
    <g>
      <circle cx="${x}" cy="${y}" r="25" fill="${P.bg2}" stroke="${P.accent}" stroke-opacity="0.55"/>
      <text x="${x}" y="${y + 4}" text-anchor="middle" font-family="${P.mono}" font-size="11" fill="${P.accent}" letter-spacing="1">${String(i + 1).padStart(2, "0")}</text>
      <text x="${x}" y="${y + 48}" text-anchor="middle" font-family="${P.display}" font-size="14" fill="${P.ink}" letter-spacing="-0.2">${esc(s.step)}</text>
      ${detail.map((l, k) => `<text x="${x}" y="${y + 68 + k * 15}" text-anchor="middle" font-family="${P.sans}" font-size="10.4" fill="${P.muted}">${esc(l)}</text>`).join("\n      ")}
    </g>`;
    })
    .join("");

  const connectors = steps
    .slice(0, -1)
    .map((_, i) => {
      const a = x0 + i * step + 30;
      const b = x0 + (i + 1) * step - 30;
      return `<line x1="${a}" y1="${y}" x2="${b}" y2="${y}" stroke="${P.line}" stroke-width="1"/>
      <line x1="${a}" y1="${y}" x2="${b}" y2="${y}" stroke="${P.accent}" stroke-width="1" stroke-opacity="0.5" stroke-dasharray="26 130">
        <animate attributeName="stroke-dashoffset" values="156;0" dur="2.4s" begin="${i * 0.3}s" repeatCount="indefinite"/>
      </line>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Processo de entrega: diagnóstico, arquitetura, build, container, deploy e monitoramento">
  <title>Processo de entrega</title>
  <rect width="${W}" height="${H}" fill="${P.bg}"/>
  <text x="3" y="28" font-family="${P.mono}" font-size="10" fill="${P.dim}" letter-spacing="1.8">FLUXO DE ENTREGA</text>
  <line x1="3" y1="40" x2="${W}" y2="40" stroke="${P.line2}"/>
  ${connectors}
  ${nodes}
  <line x1="3" y1="${H - 12}" x2="${W}" y2="${H - 12}" stroke="${P.line2}"/>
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
        `| **${esc(c.title)}** | ${esc(c.issuer)} | \`${esc(c.code)}\` |`
    )
    .join("\n");

  return `<div align="center">

[![Diego Belarmino — Senior Full Stack Engineer](assets/banner.svg)](https://diegobelarmino.github.io)

<br>

${badgeRow()}

<br>

<sub>Desenvolvimento assistido por IA</sub><br>
${aiRow()}

</div>

[![Sobre](assets/titulo-sobre.svg)](https://diegobelarmino.github.io/#sobre)

Desenvolvedor full stack e analista de sistemas com **10+ anos** de código em produção. Sou fundador da **Actus Sistemas**, onde entrego software sob medida para organizações públicas e privadas.

Trabalho as duas pontas com profundidade: no **front-end**, Next.js, React e TypeScript com componentes, estados de loading e erro, acessibilidade e PWA; no **back-end**, Flask, FastAPI e Node.js com APIs REST, contrato, autenticação JWT, autorização, webhooks e integrações; no **dado**, MySQL, PostgreSQL e Redis com modelagem, índices e consultas de produção.

Opero a entrega inteira: **Docker e Kubernetes**, **GitHub Actions e CI/CD**, Linux, Nginx, healthchecks e observabilidade. E trato **segurança como requisito** — JWT de acesso curto com refresh, bcrypt, rate limiting, CSP, HSTS, cookies HttpOnly/Secure/SameSite, TLS, OWASP Top 10, segredos fora do repositório, LGPD, backup e auditoria.

Nos últimos anos o foco também virou **IA e automação** (n8n, agentes, LLMs, RAG, Azure AI) e, agora, **mobile**: curso de apps iOS com **Swift, SwiftUI e Xcode**, com o mesmo rigor de contrato, estado e teste.

\`\`\`python
diego = {
    "papel": "Senior Full Stack Engineer & Systems Analyst",
    "front": ["Next.js", "React", "TypeScript", "HTML/CSS", "PWA"],
    "back": ["Python", "Flask", "FastAPI", "Node.js", "APIs REST"],
    "mobile": ["Swift", "SwiftUI", "Xcode", "iOS"],  # em formação
    "dados": ["MySQL", "PostgreSQL", "Redis", "Pandas", "Scikit-Learn"],
    "ia": ["n8n", "agentes de IA", "LLMs", "RAG", "Azure AI", "MCP"],
    "infra": ["Docker", "Kubernetes", "Linux", "Nginx", "CI/CD"],
    "seguranca": ["JWT", "bcrypt", "OWASP", "CSP", "HSTS", "TLS", "LGPD"],
    "qualidade": ["pytest", "node:test", "Ruff", "observabilidade"],
    "onde": "Catanduva, SP · remoto",
    "empresa": "Actus Sistemas",
    "sitio": "https://diegobelarmino.github.io",
}
\`\`\`

<div align="center">

![Comandos e stack](assets/faixa.svg)

</div>

[![Vertentes](assets/titulo-vertentes.svg)](https://diegobelarmino.github.io/#sobre)

<div align="center">

![Vertentes de trabalho](assets/pilares.svg)

</div>

[![Arquitetura](assets/titulo-arquitetura.svg)](https://diegobelarmino.github.io/#stack)

Do clique ao container: cada camada tem dono, teste e plano de volta. Segurança não é etapa final — atravessa a experiência, a aplicação, o dado e a plataforma.

<div align="center">

![Arquitetura em camadas](assets/arquitetura.svg)

</div>

[![Stack](assets/titulo-stack.svg)](https://diegobelarmino.github.io/#stack)

<div align="center">

![Stack](assets/stack.svg)

</div>

[![Segurança](assets/titulo-seguranca.svg)](https://diegobelarmino.github.io/#seguranca)

Segurança em profundidade: identidade, aplicação, API, infraestrutura e monitoramento. Cada camada tem controle próprio — e nenhum deles sozinho carrega o sistema.

<div align="center">

![Segurança em profundidade](assets/seguranca.svg)

</div>

[![Processo](assets/titulo-processo.svg)](https://diegobelarmino.github.io/#contato)

<div align="center">

![Processo de entrega](assets/processo.svg)

</div>

[![Projetos](assets/titulo-projetos.svg)](https://diegobelarmino.github.io/#projetos)

<div align="center">

<table>
${rows.join("\n")}
</table>

</div>

[![Em formação](assets/titulo-formacao.svg)](https://diegobelarmino.github.io/#formacao)

<div align="center">

![Em formação: apps iOS com Swift](assets/formacao.svg)

</div>

[![Credenciais](assets/titulo-credenciais.svg)](https://diegobelarmino.github.io/#certificacoes)

| Credencial | Emissor | Código |
| --- | --- | --- |
${certs}

![Cobrinha](assets/titulo-cobrinha.svg)

<div align="center">

![A cobrinha comendo a stack em quadradinhos de contribuição](assets/cobrinha.svg)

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
  "titulo-vertentes.svg": sectionTitle("[[03_00_VERTENTES]]", "AS FRENTES", "QUE EU DOMINO"),
  "titulo-arquitetura.svg": sectionTitle("[[04_00_ARQUITETURA]]", "COMO TUDO", "SE CONECTA"),
  "titulo-stack.svg": sectionTitle("[[05_00_STACK]]", "COM O QUE", "EU TRABALHO"),
  "titulo-seguranca.svg": sectionTitle("[[06_00_SEGURANCA]]", "SEGURANÇA EM", "PROFUNDIDADE"),
  "titulo-processo.svg": sectionTitle("[[07_00_PROCESSO]]", "COMO EU", "ENTREGO"),
  "titulo-projetos.svg": sectionTitle("[[08_00_PROJETOS]]", "COISAS QUE", "EU CONSTRUÍ"),
  "titulo-formacao.svg": sectionTitle("[[09_00_EM_FORMACAO]]", "O QUE ESTOU", "APRENDENDO"),
  "titulo-credenciais.svg": sectionTitle("[[10_00_CREDENCIAIS]]", "CREDENCIAIS", "& AUTENTICAÇÃO"),
  "titulo-cobrinha.svg": sectionTitle("[[MINIGAME]]", "A COBRINHA", "COME A STACK"),
  "titulo-contato.svg": sectionTitle("[[11_00_CONTATO]]", "VAMOS", "CONVERSAR"),
  "stack.svg": stackTable(d.stack),
  "seguranca.svg": securityTable(d.security),
  "formacao.svg": studyCard(d.studying),
  "pilares.svg": pillarsGrid(d.pillars),
  "arquitetura.svg": architectureDiagram(d.architecture),
  "processo.svg": processFlow(d.process),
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
