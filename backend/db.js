const Database = require('better-sqlite3')
const path = require('path')

const db = new Database(path.join(__dirname, 'data.sqlite'))

// Création des tables si elles n'existent pas
db.exec(`
  CREATE TABLE IF NOT EXISTS employes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ref_employe INTEGER,
    nom TEXT,
    genre TEXT,
    identifiant TEXT,
    heure_travail_semaine REAL
  );
  CREATE TABLE IF NOT EXISTS salaires (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ref_salaire INTEGER,
    ref_employe INTEGER,
    date_debut TEXT,
    date_fin TEXT,
    montant REAL,
    paiement TEXT
  );
  CREATE TABLE IF NOT EXISTS produits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ref TEXT,
    label TEXT,
    prix REAL
  );
  CREATE TABLE IF NOT EXISTS conges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employe_id TEXT,
    date_debut TEXT,
    date_fin TEXT
  );
  CREATE TABLE IF NOT EXISTS notes_frais (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employe_id TEXT,
    montant REAL,
    description TEXT
  );
`)

// Migration — ajoute les colonnes manquantes si elles n'existent pas
const colonnesSalaires = db.pragma('table_info(salaires)').map(c => c.name)

if (!colonnesSalaires.includes('ref_salaire')) {
  db.exec('DROP TABLE IF EXISTS salaires')
  db.exec(`
    CREATE TABLE salaires (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ref_salaire INTEGER,
      ref_employe INTEGER,
      date_debut TEXT,
      date_fin TEXT,
      montant REAL,
      paiement TEXT
    )
  `)
  console.log('✅ Table salaires recrée avec les bonnes colonnes')
}

module.exports = db