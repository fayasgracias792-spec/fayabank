let compteDonnees = JSON.parse(localStorage.getItem('fayabank-account'));

if (!compteDonnees) {
    compteDonnees = {
        titulaire: "Faya Gracia",
        solde: 500.00,
        transactions: [
            { type: "depot", montant: 500, date: "Compte créé" }
        ]
    };
    sauvegarderDonnees();
}

// Sélection des éléments du DOM
const txtTitulaire = document.getElementById('txt-titulaire');
const txtSolde = document.getElementById('txt-solde');
const formTransaction = document.getElementById('form-transaction');
const inputMontant = document.getElementById('input-montant');
const selectType = document.getElementById('select-type');
const listeTransactions = document.getElementById('liste-transactions');

function sauvegarderDonnees() {
    localStorage.setItem('fayabank-account', JSON.stringify(compteDonnees));
}

function obtenirHeureActuelle() {
    const maintenant = new Date();
    const heures = String(maintenant.getHours()).padStart(2, '0');
    const minutes = String(maintenant.getMinutes()).padStart(2, '0');
    return `${heures}:${minutes}`;
}

function mettreAJourUI() {
    // Mise à jour des textes
    txtTitulaire.textContent = compteDonnees.titulaire;
    txtSolde.textContent = compteDonnees.solde.toFixed(2);

    // Vidage et reconstruction de la liste des transactions
    listeTransactions.innerHTML = "";
    for (let i = compteDonnees.transactions.length - 1; i >= 0; i--) {
        const tx = compteDonnees.transactions[i];

        const item = document.createElement('div');
        item.classList.add('item-transaction', tx.type);

        // Logique de distinction (Dépôt / Retrait / Emprunt)
        let signe = '-';
        let classeMontant = 'moins';
        let libelle = "Retrait d'argent";

        if (tx.type === 'depot' || tx.type === 'emprunt') {
            signe = '+';
            classeMontant = 'plus';
            libelle = tx.type === 'depot' ? "Dépôt d'argent" : "Emprunt";
        }

        item.innerHTML = `
            <div class="tx-info">
                <p>${libelle}</p>
                <span>${tx.date}</span>
            </div>
            <div class="tx-amount ${classeMontant}">${signe}${tx.montant}$</div>
        `;
        listeTransactions.appendChild(item);
    }
}

// Gestionnaire d'événement
formTransaction.addEventListener('submit', function(evenement) {
    evenement.preventDefault();

    const montant = parseFloat(inputMontant.value);
    const typeOperation = selectType.value;

    if (isNaN(montant) || montant <= 0) {
        alert("Veuillez saisir un montant valide supérieur à 0.");
        return;
    }

    // Logique métier
    if (typeOperation === 'retrait') {
        if (montant > compteDonnees.solde) {
            alert("Opération refusée : Solde insuffisant !");
            return;
        }
        compteDonnees.solde -= montant;
    } else {
        // Dépôt ou Emprunt : on ajoute au solde
        compteDonnees.solde += montant;
    }

    // Ajout à l'historique
    compteDonnees.transactions.push({
        type: typeOperation,
        montant: montant,
        date: `Aujourd'hui à ${obtenirHeureActuelle()}`
    });

    sauvegarderDonnees();
    mettreAJourUI();
    inputMontant.value = "";
});

// Initialisation au chargement
mettreAJourUI();