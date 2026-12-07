const title = "Un partido inolvidable";
const directions = "Completa esta descripción de un famoso partido de fútbol que tuvo lugar en 1928 en España, con el pretérito o el imperfecto del verbo entre paréntesis.";
const sentences = [
  "(Ser) el 28 de mayo de 1928.",
  "(Llover) y (hacer) viento.",
  "(Ser) un día muy especial para Santander.",
  "(Jugar) el Barcelona y La Real Sociedad.",
  "Platko y Samitier (ser) las grandes estrellas del Barcelona.",
  "Las estrellas de la Real (ser) Zaldúa y Cholín.",
  "Por fin (comenzar) el partido.",
  "En un momento en que la Real (ir) hacia el área del Barcelona, Cholín avanzó hasta el arco.",
  "Cuando el gol (parecer) inevitable, el guardameta Platko se arrojó sobre el pie de Cholín y (parar) la pelota.",
  "Sin embargo, el pie de Cholín (dar) contra la cabeza de Platko, quien (tener) que salir del campo, con la frente llena de sangre.",
  "A los pocos minutos se (llegar) al descanso con un empate de cero a cero.",
  "Los aficionados del Barcelona (estar) desanimados.",
  "¿Cómo podían ganar el campeonato sin Platko, su gran guardameta?"
];

const glossary = {
  un: "a / an", partido: "match / game", inolvidable: "unforgettable",
  completa: "complete", esta: "this", descripción: "description", de: "of / from",
  famoso: "famous", fútbol: "soccer", que: "that / which (tener que = to have to)",
  tuvo: "had (tuvo lugar = took place)", lugar: "place (tuvo lugar = took place)",
  en: "in / at", "1928": "1928", españa: "Spain", con: "with", el: "the",
  pretérito: "preterite (a past tense)", o: "or", imperfecto: "imperfect (a past tense)",
  del: "of the / from the", verbo: "verb", entre: "between / in", paréntesis: "parentheses",
  ser: "to be", "28": "28", mayo: "May", llover: "to rain", y: "and",
  hacer: "to make / to do (hacer viento = to be windy)", viento: "wind",
  día: "day", muy: "very", especial: "special", para: "for", santander: "Santander",
  jugar: "to play", barcelona: "Barcelona (the soccer club)", la: "the",
  real: "Real Sociedad (the soccer club)", sociedad: "Real Sociedad (the soccer club)",
  platko: "Platko", samitier: "Samitier", las: "the", grandes: "great / major",
  estrellas: "stars", zaldúa: "Zaldúa", cholín: "Cholín",
  por: "for / by (por fin = finally)", fin: "end (por fin = finally)",
  comenzar: "to begin", momento: "moment", ir: "to go", hacia: "toward",
  área: "penalty area", avanzó: "moved forward", hasta: "up to / as far as",
  arco: "goal (the net)", cuando: "when", gol: "goal (a score)", parecer: "to seem",
  inevitable: "inevitable", guardameta: "goalkeeper",
  se: "part of arrojarse (to throw oneself) or impersonal se (se llegó = they reached)",
  arrojó: "threw himself / dove (se arrojó)", sobre: "over / onto", pie: "foot",
  parar: "to stop", pelota: "ball", sin: "without (sin embargo = however)",
  embargo: "sin embargo = however", dar: "to give (dar contra = to hit)",
  contra: "against", cabeza: "head", quien: "who", tener: "to have (tener que = to have to)",
  salir: "to leave", campo: "field", frente: "forehead", llena: "full / covered",
  sangre: "blood", a: "to / at (a los pocos minutos = a few minutes later)", los: "the",
  pocos: "a few", minutos: "minutes", llegar: "to reach / to arrive", al: "to the",
  descanso: "halftime / break", empate: "tie / draw", cero: "zero",
  aficionados: "fans", estar: "to be", desanimados: "discouraged / disheartened",
  cómo: "how", podían: "could / were able to", ganar: "to win",
  campeonato: "championship", su: "their", gran: "great"
};

const words = /\p{L}+|\d+(?:[,:.]\d+)*m?/gu;
const tooltip = document.querySelector("#translation");
let activeWord;
let pinned = false;

function hideTranslation() {
  activeWord?.classList.remove("active");
  activeWord = undefined;
  pinned = false;
  tooltip.hidden = true;
}

function showTranslation(button, pin = false) {
  hideTranslation();
  activeWord = button;
  pinned = pin;
  button.classList.add("active");
  tooltip.textContent = button.dataset.translation;
  tooltip.hidden = false;

  const word = button.getBoundingClientRect();
  const { width, height } = tooltip.getBoundingClientRect();
  const center = word.left + (word.width - width) / 2;
  tooltip.style.left = Math.max(8, Math.min(center, innerWidth - width - 8)) + "px";
  const above = word.top - height - 6;
  const below = word.bottom + 6;
  const top = above >= 8 ? above : below;
  tooltip.style.top = Math.max(8, Math.min(top, innerHeight - height - 8)) + "px";
}

function renderWords(container, sentence) {
  let offset = 0;
  for (const match of sentence.matchAll(words)) {
    const [word] = match;
    const translation = glossary[word.toLowerCase()];
    container.append(sentence.slice(offset, match.index));
    const button = document.createElement("button");
    button.type = "button";
    button.className = "word";
    button.textContent = word;
    button.dataset.translation = translation;

    const description = document.createElement("span");
    description.hidden = true;
    description.lang = "en";
    description.id = "gloss-" + container.id + "-" + match.index;
    description.textContent = translation;
    button.setAttribute("aria-describedby", description.id);

    button.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse") showTranslation(button);
    });
    button.addEventListener("pointerleave", () => {
      if (activeWord === button && !pinned && !button.matches(":focus-visible")) hideTranslation();
    });
    button.addEventListener("focus", () => {
      if (button.matches(":focus-visible")) showTranslation(button);
    });
    button.addEventListener("blur", () => {
      if (activeWord === button) hideTranslation();
    });
    button.addEventListener("click", () => {
      if (activeWord === button && pinned) hideTranslation();
      else showTranslation(button, true);
    });

    container.append(button, description);
    offset = match.index + word.length;
  }
  container.append(sentence.slice(offset));
}

renderWords(document.querySelector("#title"), title);
const passage = document.querySelector("#passage");
[directions, ...sentences].forEach((sentence, index) => {
  const paragraph = document.createElement("p");
  paragraph.id = "sentence-" + index;
  paragraph.className = "sentence";
  renderWords(paragraph, sentence);
  passage.append(paragraph);
});

document.addEventListener("click", event => {
  if (!event.target.closest(".word")) hideTranslation();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") hideTranslation();
});
window.addEventListener("resize", hideTranslation);
window.addEventListener("scroll", hideTranslation, { passive: true });
