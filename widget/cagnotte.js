// Widget iOS "Cagnotte parents" — à utiliser avec l'app gratuite Scriptable (scriptable.app)
// Lit data.json du dépôt GitHub et affiche l'avancement du remboursement.
// Tailles : écran d'accueil (petit / moyen) et écran verrouillé (cercle / rectangle / ligne).

const USER = "tibocreteur";
const REPO = "cagnotte-parents";
const DATA_URL = `https://api.github.com/repos/${USER}/${REPO}/contents/data.json`; // pas de cache de 5 min comme raw.githubusercontent.com
const SITE_URL = `https://${USER}.github.io/${REPO}/`;

const BG = new Color("#0f1318");
const CARD = new Color("#252d38");
const ACCENT = new Color("#34d399");
const MUTED = new Color("#8b97a6");
const RED = new Color("#ff5a47"); // ce qu'il reste à rembourser
const SAGE = new Color("#8fb5a0"); // ce qui est déjà remboursé (gris-vert)

const fmt = n => {
  const s = (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, "").replace(".", ",");
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " €";
};

async function getData() {
  const fm = FileManager.local();
  const cache = fm.joinPath(fm.documentsDirectory(), "cagnotte-cache.json");
  try {
    const req = new Request(DATA_URL);
    req.headers = { Accept: "application/vnd.github.raw+json" };
    req.timeoutInterval = 15;
    const d = await req.loadJSON();
    fm.writeString(cache, JSON.stringify(d));
    return d;
  } catch (e) {
    if (fm.fileExists(cache)) return JSON.parse(fm.readString(cache)); // hors-ligne : dernière valeur connue
    return { objectif: 2000, beneficiaire: "Mes parents", versements: [] };
  }
}

function ringImage(pct, size, line, color) {
  const dc = new DrawContext();
  dc.size = new Size(size, size);
  dc.opaque = false;
  dc.respectScreenScale = true;
  const c = size / 2, r = c - line / 2;
  const arc = (from, to, col) => {
    const p = new Path();
    const steps = Math.max(2, Math.ceil((to - from) * 120));
    for (let i = 0; i <= steps; i++) {
      const a = (from + ((to - from) * i) / steps) * 2 * Math.PI - Math.PI / 2;
      const x = c + r * Math.cos(a), y = c + r * Math.sin(a);
      i === 0 ? p.move(new Point(x, y)) : p.addLine(new Point(x, y));
    }
    dc.addPath(p);
    dc.setStrokeColor(col);
    dc.setLineWidth(line);
    dc.strokePath();
  };
  arc(0, 0.9999, CARD);
  if (pct > 0) arc(0, Math.min(pct, 0.9999), color);
  return dc.getImage();
}

function barImage(pct, w, h) {
  const dc = new DrawContext();
  dc.size = new Size(w, h);
  dc.opaque = false;
  dc.respectScreenScale = true;
  const rr = (x, ww, col) => {
    const p = new Path();
    p.addRoundedRect(new Rect(x, 0, ww, h), h / 2, h / 2);
    dc.addPath(p); dc.setFillColor(col); dc.fillPath();
  };
  rr(0, w, CARD);
  if (pct > 0) rr(0, Math.max(h, w * pct), SAGE);
  return dc.getImage();
}

const data = await getData();
const total = (data.versements || []).reduce((a, v) => a + Number(v.montant || 0), 0);
const goal = Number(data.objectif) || 2000;
const pct = Math.min(1, total / goal);
const reste = Math.max(0, goal - total);
const family = config.widgetFamily || "medium";

const w = new ListWidget();
w.url = SITE_URL;
w.refreshAfterDate = new Date(Date.now() + 5 * 60 * 1000);

if (family === "accessoryCircular") {
  w.addAccessoryWidgetBackground = true;
  const img = w.addImage(ringImage(pct, 120, 14, Color.white()));
  img.imageSize = new Size(52, 52);
  img.centerAlignImage();
} else if (family === "accessoryRectangular") {
  const t = w.addText("Remboursement");
  t.font = Font.semiboldSystemFont(12);
  const a = w.addText(`${fmt(total)} / ${fmt(goal)}`);
  a.font = Font.boldSystemFont(15);
  w.addSpacer(2);
  const b = w.addImage(barImage(pct, 300, 12));
  b.imageSize = new Size(130, 6);
} else if (family === "accessoryInline") {
  w.addText(`💰 ${fmt(total)} / ${fmt(goal)}`);
} else {
  w.backgroundColor = BG;
  w.setPadding(16, 16, 16, 16);

  if (family === "small") {
    const t = w.addText("IL ME RESTE");
    t.font = Font.semiboldSystemFont(10); t.textColor = MUTED;
    w.addSpacer(6);
    const row = w.addStack(); row.centerAlignContent();
    const img = row.addImage(ringImage(pct, 200, 22, SAGE));
    img.imageSize = new Size(58, 58);
    row.addSpacer(8);
    const p = row.addText(Math.floor(pct * 100) + "%");
    p.font = Font.boldSystemFont(22); p.textColor = SAGE;
    w.addSpacer();
    const a = w.addText(fmt(reste));
    a.font = Font.boldSystemFont(24); a.textColor = reste > 0 ? RED : ACCENT; a.minimumScaleFactor = 0.6;
    const r = w.addText(reste > 0 ? `${fmt(total)} remboursés` : "Remboursé 🎉");
    r.font = Font.systemFont(12); r.textColor = SAGE;
  } else {
    const head = w.addStack(); head.centerAlignContent();
    const t = head.addText(("Pour " + (data.beneficiaire || "mes parents")).toUpperCase());
    t.font = Font.semiboldSystemFont(11); t.textColor = MUTED;
    head.addSpacer();
    const p = head.addText(Math.floor(pct * 100) + "% remboursé");
    p.font = Font.boldSystemFont(13); p.textColor = SAGE;
    w.addSpacer();
    const a = w.addText(fmt(reste));
    a.font = Font.boldSystemFont(38); a.textColor = reste > 0 ? RED : ACCENT; a.minimumScaleFactor = 0.6;
    const g = w.addText(reste > 0 ? "à rembourser" : "Remboursé en entier 🎉");
    g.font = Font.systemFont(13); g.textColor = MUTED;
    w.addSpacer(10);
    const b = w.addImage(barImage(pct, 600, 20));
    b.imageSize = new Size(300, 10);
    w.addSpacer(8);
    const r = w.addText(`${fmt(total)} déjà remboursés sur ${fmt(goal)}`);
    r.font = Font.mediumSystemFont(12); r.textColor = SAGE;
  }
}

if (config.runsInWidget) Script.setWidget(w);
else await w.presentMedium();
Script.complete();
