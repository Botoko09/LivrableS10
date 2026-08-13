const CLE_API = "4fb36e5d799ac0b21236e483886c9bcc";

const loader = document.getElementById("loader");
const dashboardContainer = document.getElementById("dashboard-container");
const previsionsContainer = document.getElementById("previsions-container");
const historiqueContainer = document.getElementById("historique-container");
const rechercheInput = document.getElementById("recherche-input");
const rechercheBtn = document.getElementById("recherche-btn");

async function chargerMeteo(ville = "Paris") {
  loader.style.display = "block";
  loader.textContent = "Chargement de la météo...";
  dashboardContainer.innerHTML = "";
  previsionsContainer.innerHTML = "";

  try {
    const reponse = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${ville}&appid=${CLE_API}&units=metric&lang=fr`);

    if (!reponse.ok) {
      throw new Error("Ville introuvable");
    }

    const donnees = await reponse.json();
    afficherMeteo(donnees);
    sauvegarderHistorique(ville);
    await chargerPrevisions(ville);
    loader.style.display = "none";

  } catch (erreur) {
    loader.textContent = "Erreur : impossible de charger la météo.";
    console.error("Erreur lors du chargement de la météo :", erreur);
  }
}

function convertirHeure(timestampUnix) {
  const date = new Date(timestampUnix * 1000);
  const heures = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${heures}:${minutes}`;
}

function afficherMeteo(donnees) {
  const temperature = Math.round(donnees.main.temp);
  const description = donnees.weather[0].description;
  const humidite = donnees.main.humidity;
  const iconeCode = donnees.weather[0].icon;
  const iconeUrl = `https://openweathermap.org/img/wn/${iconeCode}@2x.png`;
  const nomVille = donnees.name;
  const leverSoleil = convertirHeure(donnees.sys.sunrise);
  const coucherSoleil = convertirHeure(donnees.sys.sunset);

  dashboardContainer.innerHTML = `
    <div class="widget">
      <h2>${nomVille}</h2>
      <img src="${iconeUrl}" alt="${description}">
      <p class="valeur">${temperature}°C</p>
      <p>${description}</p>
    </div>
    <div class="widget">
      <h3>Humidité</h3>
      <p class="valeur">${humidite}%</p>
    </div>
    <div class="widget">
      <h3>Lever du soleil</h3>
      <p class="valeur">${leverSoleil}</p>
    </div>
    <div class="widget">
      <h3>Coucher du soleil</h3>
      <p class="valeur">${coucherSoleil}</p>
    </div>
  `;
}

async function chargerPrevisions(ville) {
  try {
    const reponse = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${ville}&appid=${CLE_API}&units=metric&lang=fr`);
    const donnees = await reponse.json();
    afficherPrevisions(donnees.list);
  } catch (erreur) {
    console.error("Erreur prévisions :", erreur);
  }
}

function afficherPrevisions(liste) {
  const previsionsMidi = liste.filter(entree => entree.dt_txt.includes("12:00:00"));

  previsionsContainer.innerHTML = "";

  previsionsMidi.forEach(entree => {
    const date = new Date(entree.dt * 1000);
    const jour = date.toLocaleDateString("fr-FR", { weekday: "long" });
    const temp = Math.round(entree.main.temp);
    const icone = entree.weather[0].icon;

    previsionsContainer.innerHTML += `
      <div class="widget">
        <h3>${jour}</h3>
        <img src="https://openweathermap.org/img/wn/${icone}.png" alt="">
        <p class="valeur">${temp}°C</p>
      </div>
    `;
  });
}

function sauvegarderHistorique(ville) {
  let historique = JSON.parse(localStorage.getItem("historique")) || [];

  historique = historique.filter(v => v.toLowerCase() !== ville.toLowerCase());
  historique.unshift(ville);
  historique = historique.slice(0, 5);

  localStorage.setItem("historique", JSON.stringify(historique));
  afficherHistorique();
}

function afficherHistorique() {
  const historique = JSON.parse(localStorage.getItem("historique")) || [];

  historiqueContainer.innerHTML = "";

  historique.forEach(ville => {
    const tag = document.createElement("span");
    tag.classList.add("tag");
    tag.textContent = ville;
    tag.addEventListener("click", () => chargerMeteo(ville));
    historiqueContainer.appendChild(tag);
  });
}

function lancerRecherche() {
  const ville = rechercheInput.value.trim();
  if (ville !== "") {
    chargerMeteo(ville);
  }
}

rechercheBtn.addEventListener("click", lancerRecherche);

rechercheInput.addEventListener("keydown", (evenement) => {
  if (evenement.key === "Enter") {
    lancerRecherche();
  }
});

afficherHistorique();
chargerMeteo();