// Onglet « Bulletins » : dictée « 3TQ numéro 12 : … » envoyée au Classroom Hub par le Drive caché de l'appli.
// Aucune donnée d'élève : classe + numéro + commentaire. Les dictées sont effacées du Drive dès que le Hub les a reçues.

import { normaliser } from "./parser/texte.js";

const CLE = "bulletins-v1";

/** File d'envoi et historique (sans le texte une fois reçu), gardés sur l'appareil. */
export function chargerFile() {
  try { return JSON.parse(localStorage.getItem(CLE)) || []; } catch { return []; }
}
export function enregistrerFile(file) {
  localStorage.setItem(CLE, JSON.stringify(file));
}

/** « 3 et 4 PV » → « 3&4PV », « trois TQ » → « 3TQ ». */
export function normaliserClasse(brut) {
  return normaliser(String(brut || "").replace(/^(la |les |des |classe |en )+/i, ""))
    .replace(/\b(la|les|des|classe|en)\b/g, " ")
    .replace(/\s+et\s+/g, "&").replace(/\s+/g, "").toUpperCase();
}

/** Découpe une dictée : classe, numéro, commentaire (les champs non trouvés restent vides, à compléter). */
export function decouper(texte, classesConnues = [], classeChoisie = "") {
  const r = decouperBrut(texte, classesConnues);
  if (!r.numero) {
    // « 12 : bon trimestre » ou « douze, bon trimestre » : pas de « numéro », la classe est celle choisie à l'écran
    const t = String(texte || "").trim();
    const m = t.match(/^\s*(\S+)(?:\s+(et\s+un|un|deux|trois|quatre|cinq|six|sept|huit|neuf))?\s*[:,.\-–]?\s*(.*)$/is);
    if (m) {
      const n = normaliser([m[1], m[2]].filter(Boolean).join(" ")).replace(/\s+/g, "");
      if (/^\d+$/.test(n)) {
        const reste = m[3].trim();
        return { classe: classeChoisie, numero: n, texte: reste ? reste[0].toUpperCase() + reste.slice(1) : "" };
      }
    }
  }
  if (!r.classe) r.classe = classeChoisie;
  return r;
}

function decouperBrut(texte, classesConnues) {
  const t = String(texte || "").trim();
  const m = t.match(/^(.*?)\s*(?:,\s*)?\b(?:num[ée]ros?|n°|n\s?o\.?|nr|élève)\s*([0-9]+|[a-zà-ü-]+(?:[\s-](?:et[\s-])?[a-zà-ü-]+)?)\s*[:,.\-–]?\s*(.*)$/is);
  if (!m) return { classe: "", numero: "", texte: t };
  let [, classe, numero, reste] = m;
  let n = normaliser(numero).replace(/\s+/g, "");
  if (!/^\d+$/.test(n)) {
    // « douze bon trimestre » : le 2e mot capturé appartient peut-être au commentaire
    const premier = normaliser(numero.split(/[\s-]/)[0]);
    if (/^\d+$/.test(premier)) { reste = numero.split(/[\s-]/).slice(1).join(" ") + " " + reste; n = premier; }
    else n = "";
  }
  let c = normaliserClasse(classe);
  const connue = classesConnues.find((k) => normaliserClasse(k) === c);
  if (connue) c = connue;
  const propre = reste.trim().replace(/^[:,.\-–]\s*/, "");
  return { classe: c, numero: n, texte: propre ? propre[0].toUpperCase() + propre.slice(1) : "" };
}
