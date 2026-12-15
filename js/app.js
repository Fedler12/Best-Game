// ===== Catégories et questions : modifie-les ici =====
const CATS = [
  { id: "Éclats", sub: "Question surprise", icon: "✦", bg: "#ffe4e8", fg: "#e11d48", qs: [
    "Quel talent inutile possèdes-tu ?",
    "Quelle est ta pire habitude bizarre ?",
    "Quel plat mangerais-tu tous les jours ?",
    "Quelle est la chose la plus folle que tu aies faite ?" ] },
  { id: "Défis", sub: "Question surprise", icon: "♛", bg: "#fdf0d8", fg: "#c98a10", qs: [
    "Dis une chose que tu aimes chez un autre joueur.",
    "Raconte une anecdote en 30 secondes sans t’arrêter.",
    "Fais deviner ton film préféré en trois mots.",
    "Imite quelqu’un que les autres connaissent." ] },
  { id: "Souvenirs", sub: "Question surprise", icon: "▣", bg: "#ece6fb", fg: "#6d4fd6", qs: [
    "Quel est ton plus beau souvenir d’enfance ?",
    "Quelle journée referais-tu mille fois ?",
    "Quelle chanson te ramène à une période précise de ta vie ?",
    "Quel lieu te rappelle immédiatement quelqu’un ?" ] },
  { id: "Imaginaires", sub: "Question surprise", icon: "➶", bg: "#dff3f4", fg: "#1c8a93", qs: [
    "Si l’argent n’existait pas, que ferais-tu de tes journées ?",
    "Où te vois-tu vivre dans dix ans ?",
    "Quel voyage changerait ta vie ?",
    "Si tu étais un personnage de film, lequel serais-tu ?" ] },
  { id: "Liens", sub: "Question surprise", icon: "♥", bg: "#fde4f1", fg: "#d62b86", qs: [
    "Qu’est-ce qui compte le plus pour toi dans une amitié ?",
    "Quelle qualité admires-tu chez les autres ?",
    "Quelle règle de vie t’a-t-on transmise ?",
    "Qu’est-ce qui te rend fier ou fière de toi ?" ] },
  { id: "À cœur ouvert", sub: "Avec accord", icon: "◈", bg: "#ffe4e4", fg: "#d6342c", consent: true, qs: [
    "De quoi as-tu le plus peur en ce moment ?",
    "Quelle décision regrettes-tu de ne pas avoir prise ?",
    "Qu’est-ce que tu n’avoues presque jamais ?",
    "Quelle peur as-tu réussi à dépasser ?" ] }
];
const SENSITIVE_MS = 60 * 1000;

const $ = id => document.getElementById(id);
const esc = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const PROFILES_KEY = "best-game-profiles";
const PLAYERS_KEY = "best-game-participants";
let profiles = loadProfiles();
let players = loadPlayers();
let turn = Number(localStorage.getItem("best-game-turn") || 0);
let cat = null, question = "", answers = [];
let selectedPhoto = "";

try {
  answers = JSON.parse(localStorage.getItem("best-game-answers") || "[]");
  const now = Date.now();
  answers = answers.filter(answer => !answer.sensitive || !answer.expiresAt || answer.expiresAt > now);
} catch {
  answers = [];
}

function loadProfiles() {
  try {
    return JSON.parse(localStorage.getItem(PROFILES_KEY) || "[]");
  } catch {
    return [];
  }
}

function loadPlayers() {
  try {
    return JSON.parse(localStorage.getItem(PLAYERS_KEY) || "[]");
  } catch {
    return [];
  }
}

function savePlayers() {
  localStorage.setItem(PLAYERS_KEY, JSON.stringify(players));
  localStorage.setItem("best-game-turn", String(turn));
}

function findName(name) {
  const normalized = name.trim().toLocaleLowerCase("fr");
  return profiles.find(profile => profile.toLocaleLowerCase("fr") === normalized);
}

function joinPlayer(name) {
  const existing = findName(name);
  if (!existing) return false;

  if (!players.some(player => player.toLocaleLowerCase("fr") === existing.toLocaleLowerCase("fr"))) {
    players.push(existing);
    savePlayers();
  }
  renderPlayers();
  return true;
}

CATS.forEach((c, i) => {
  const b = document.createElement("button");
  b.className = "cat";
  b.setAttribute("aria-pressed", "false");
  b.innerHTML = '<div class="ico" style="background:' + c.bg + ';color:' + c.fg + '">' + c.icon + '</div><b>' + c.id + '</b><span>' + c.sub + '</span>';
  b.onclick = () => choose(i);
  $("cards").appendChild(b);
});

function view(name) {
  ["pick", "consent", "ask"].forEach(v => $(v).classList.toggle("hidden", v !== name));
}

function renderPlayers() {
  $("nb").textContent = players.length;
  $("host").textContent = players.length ? players[0].toUpperCase() : "BIENVENUE";
  $("list").innerHTML = players.map((p, i) =>
    '<div class="player"><i>' + esc(p[0].toUpperCase()) + '</i>' + esc(p.toUpperCase()) + (i === turn % players.length ? '<em>JOUE</em>' : '') + '</div>').join("");
}

function add() {
  const n = $("name").value.trim();
  if (!n) { $("joinHint").textContent = "Écris un prénom pour rejoindre la partie."; return; }
  if (players.length >= 6) { $("joinHint").textContent = "La partie est complète (6 joueurs)."; return; }

  const existing = findName(n);
  if (!existing) {
    profiles.push(n);
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  }

  joinPlayer(existing || n);
  $("name").value = "";
  $("joinHint").textContent = "";
}

$("add").onclick = add;
$("name").onkeydown = e => { if (e.key === "Enter") add(); };

$("search").onclick = () => {
  const n = $("searchName").value.trim();
  if (!n) { $("joinHint").textContent = "Écris le prénom à rechercher."; return; }
  if (joinPlayer(n)) {
    $("searchName").value = "";
    $("joinHint").textContent = n + " a rejoint la partie.";
  } else {
    $("joinHint").textContent = "Aucun joueur trouvé avec ce prénom.";
  }
};
$("searchName").onkeydown = e => { if (e.key === "Enter") $("search").click(); };

window.addEventListener("storage", event => {
  if (event.key === PROFILES_KEY) {
    profiles = loadProfiles();
  }
  if (event.key === PLAYERS_KEY) {
    players = loadPlayers();
    renderPlayers();
  }
  if (event.key === "best-game-turn") {
    turn = Number(event.newValue || 0);
    renderPlayers();
  }
  if (event.key === "best-game-answers") {
    try {
      answers = JSON.parse(event.newValue || "[]");
    } catch {
      answers = [];
    }
    renderAnswers();
  }
});

function choose(i) {
  if (!players.length) {
    $("pickHint").textContent = "Ajoute d’abord ton prénom dans la liste des joueurs.";
    $("name").focus();
    return;
  }
  $("pickHint").textContent = "";
  cat = CATS[i];
  document.querySelectorAll(".cat").forEach((b, k) => b.setAttribute("aria-pressed", k === i));
  $("chosen").textContent = cat.id;

  if (cat.consent && players.length > 1) {
    const other = players[(turn + 1) % players.length];
    $("consentText").textContent = other + ", " + players[turn % players.length] + " veut jouer une question à cœur ouvert. Es-tu d’accord ?";
    view("consent");
  } else if (cat.consent) {
    $("pickHint").textContent = "Ajoute un deuxième joueur pour demander son accord.";
  } else {
    draw();
  }
}

function draw() {
  const pool = cat.qs.filter(q => q !== question);
  question = pool[Math.floor(Math.random() * pool.length)];
  $("askCat").textContent = cat.id.toUpperCase() + " · " + cat.sub.toUpperCase();
  $("who").textContent = "À " + players[turn % players.length] + " de répondre";
  $("q").textContent = question;
  $("answer").value = "";
  $("photo").value = "";
  $("photoPreview").src = "";
  $("photoPreview").classList.add("hidden");
  selectedPhoto = "";
  $("sensitive").checked = !!cat.consent;
  view("ask");
  $("answer").focus();
}

$("photo").onchange = () => {
  const file = $("photo").files[0];
  if (!file) {
    selectedPhoto = "";
    $("photoPreview").classList.add("hidden");
    return;
  }
  if (!file.type.startsWith("image/")) {
    $("joinHint").textContent = "Choisis un fichier image.";
    $("photo").value = "";
    return;
  }
  if (file.size > 8 * 1024 * 1024) {
    $("joinHint").textContent = "La photo doit faire moins de 8 Mo.";
    $("photo").value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    compressPhoto(reader.result);
  };
  reader.readAsDataURL(file);
};

function compressPhoto(source) {
  const image = new Image();
  image.onload = () => {
    const maxWidth = 1200;
    const scale = Math.min(1, maxWidth / image.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    selectedPhoto = canvas.toDataURL("image/jpeg", 0.78);
    $("photoPreview").src = selectedPhoto;
    $("photoPreview").classList.remove("hidden");
  };
  image.src = source;
}

$("yes").onclick = draw;
$("no").onclick = () => {
  cat = null;
  $("chosen").textContent = "Choisis une carte";
  document.querySelectorAll(".cat").forEach(b => b.setAttribute("aria-pressed", "false"));
  view("pick");
};
$("other").onclick = draw;
$("back").onclick = $("no").onclick;

$("save").onclick = () => {
  const text = $("answer").value.trim();
  if (!text && !selectedPhoto) { $("answer").focus(); return; }

  const a = {
    who: players[turn % players.length],
    cat: cat.id,
    q: question,
    text,
    photo: selectedPhoto,
    sensitive: $("sensitive").checked,
    expiresAt: $("sensitive").checked ? Date.now() + SENSITIVE_MS : null
  };
  answers.unshift(a);
  localStorage.setItem("best-game-answers", JSON.stringify(answers));

  if (a.sensitive) {
    setTimeout(() => {
      answers = answers.filter(x => x !== a);
      localStorage.setItem("best-game-answers", JSON.stringify(answers));
      renderAnswers();
    }, SENSITIVE_MS);
  }

  turn++;
  localStorage.setItem("best-game-turn", String(turn));
  renderPlayers();
  renderAnswers();
  $("no").onclick();
};

function renderAnswers() {
  $("answers").innerHTML = answers.map(a =>
    '<div class="ans"><small>' + esc(a.who) + ' · ' + esc(a.cat) + (a.sensitive ? ' · disparaît après 1 min' : '') + '</small><b>' + esc(a.q) + '</b><br>' +
    (a.text ? esc(a.text) + '<br>' : '') +
    (a.photo ? '<img class="photo-preview" src="' + a.photo + '" alt="Photo envoyée">' : '') + '</div>').join("");
}

renderPlayers();
renderAnswers();
