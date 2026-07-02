const express = require('express')
const cors = require('cors')
const db = require('./db')
const { resetDolibarr , api } = require('./dolibarr')

const multer = require('multer')
const csv = require('csv-parse/sync')
const fs = require('fs')

const upload = multer({ dest: 'uploads/' })
const axios = require('axios')

const pool = require('./mysql')

// const api = axios.create({
//   baseURL: process.env.DOLI_URL,
//   headers: { DOLAPIKEY: process.env.DOLAPIKEY }
// })

require('dotenv').config()

const app = express()
app.use(cors())
app.use(express.json())

// Route reset
// Route reset nettoyée sans SQLite
app.post('/api/reset', async (req, res) => {
  try {
    // 1. Suppression dans Dolibarr (via la fonction globale existante)
    await resetDolibarr()

    res.json({ success: true, message: 'Données réinitialisées.' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ success: false, message: error.message })
  }
})

app.post('/api/import/employes', upload.single('file'), async (req, res) => {
  try {
    const content = fs.readFileSync(req.file.path, 'utf8')
    const records = csv.parse(content, {
      columns: true,
      skip_empty_lines: true,
      trim: true
    })

    const results = { sqlite: 0, dolibarr: 0, errors: [] }

    // Prépare l'insert SQLite
    const insertStmt = db.prepare(`
      INSERT INTO employes (ref_employe, nom, genre, identifiant, heure_travail_semaine)
      VALUES (?, ?, ?, ?, ?)
    `)

    for (const row of records) {
      // 1. Insérer dans SQLite
      insertStmt.run(
        parseInt(row.ref_employe),
        row.nom,
        row.genre,
        row.identifiant,
        parseFloat(row.heure_travail_semaine)
      )
      results.sqlite++

      // 2. Créer dans Dolibarr comme utilisateur
      try {
        await api.post('/users', {
          login: row.identifiant,
          lastname: row.nom,
          gender: row.genre === 'homme' ? 'man' : 'woman',
          password: row.mdp,
          weeklyhours: parseFloat(row.heure_travail_semaine),
          employee: 1,
          salary: 1, 
          statut: 1
        })
        results.dolibarr++
        console.log(`✅ Employé créé: ${row.nom}`)
      } catch (e) {
        // console.warn(`⚠️ Erreur Dolibarr pour ${row.nom}: ${e.message}`)
        console.warn(`⚠️ Erreur Dolibarr pour ${row.nom}:`, e.response?.status, e.response?.data, e.message, e.code)
        results.errors.push(`${row.nom}: ${e.response?.data?.error?.message || e.message}`)
      }
    }

    // Supprime le fichier temporaire
    fs.unlinkSync(req.file.path)

    res.json({ success: true, results })
  } catch (error) {
    console.error(error)
    res.status(500).json({ success: false, message: error.message })
  }
})


function parsePaiements(paiementStr) {
  // Entrée : {["08/03/26",890],["08/03/26",300]}
  // Sortie : [{date:"08/03/26", montant:890}, {date:"08/03/26", montant:300}]
  if (!paiementStr || paiementStr.trim() === '') return []
  
  try {
    // Nettoyer : enlever les {} autour et convertir en JSON valide
    const cleaned = paiementStr
      .replace(/^\{/, '[')   // { → [
      .replace(/\}$/, ']')   // } → ]
    
    const parsed = JSON.parse(cleaned)
    
    const result = parsed.map(item => ({
      date: item[0],      // "08/03/26"
      montant: item[1]    // 890
    }))

    console.log('parsePaiements:', paiementStr, '→', result) // ← log temporaire
    return result
  } catch (e) {
    console.warn('Erreur parsing paiement:', paiementStr, e.message)
    return []
  }
}


app.post('/api/import/salaires', upload.single('file'), async (req, res) => {
  try {
    const content = fs.readFileSync(req.file.path, 'utf8')
    const records = csv.parse(content, {
      columns: true,
      skip_empty_lines: true,
      trim: true
    })

    const results = { sqlite: 0, dolibarr: 0, errors: [] }

    for (const row of records) {
      try {
        // 1. Trouver l'identifiant dans SQLite
        const empRef = parseInt(row.ref_employe)
        const empRow = db.prepare('SELECT identifiant FROM employes WHERE ref_employe = ?').get(empRef)

        if (!empRow) {
          results.errors.push(`ref_employe ${empRef}: non trouvé dans SQLite`)
          continue
        }

        // 2. Trouver le VRAI rowid SQL de l'utilisateur dans Dolibarr via MySQL (Évite le bug SuperAdmin)
        const [uRows] = await pool.execute('SELECT rowid FROM llx_user WHERE login = ?', [empRow.identifiant])
        if (uRows.length === 0) {
          results.errors.push(`${empRow.identifiant}: non trouvé dans la base MySQL Dolibarr`)
          continue
        }
        const doliUserId = uRows[0].rowid

        // Convertir les dates DD/MM/YYYY
        function toTimestamp(dateStr) {
          const [d, m, y] = dateStr.split('/')
          const fullYear = y.length === 2 ? `20${y}` : y
          return Math.floor(new Date(`${fullYear}-${m}-${d}`).getTime() / 1000)
        }

        const paiements = parsePaiements(row.paiement)
        const montantPaye = paiements.reduce((sum, p) => sum + p.montant, 0)
        const montantTotal = parseFloat(row.montant)

        // Déterminer l'état Dolibarr
        let doliStatut = 0 // Impayé
        let doliPaye = 0
        if (montantPaye >= montantTotal && montantTotal > 0) {
          doliStatut = 2 // Payé
          doliPaye = 1
        } else if (montantPaye > 0) {
          doliStatut = 1 // Règlement commencé
        }

        // Créer le salaire lié au BON utilisateur
        const salaryPayload = {
          fk_user: doliUserId, // Utilisation de l'ID récupéré en base
          datesp: toTimestamp(row.date_debut),
          dateep: toTimestamp(row.date_fin),
          amount: montantTotal,
          label: `Salaire ref ${row.ref_salaire}`
        }

        const salaryRes = await api.post('/salaries', salaryPayload)
        const salaryId = salaryRes.data

        // Insérer les règlements et forcer les dates pour le graphique de règlement
        if (paiements.length > 0) {
          for (const p of paiements) {
            try {
              const [d, m, y] = p.date.split('/')
              const fullYear = y.length === 2 ? `20${y}` : y
              const dateReglement = `${fullYear}-${m}-${d}`

              // On remplit minutieusement tous les champs pour que le Dashboard Dolibarr et le tien captent la ligne
              await pool.execute(`
                INSERT INTO llx_payment_salary 
                (fk_salary, fk_user, datep, datev, datec, amount, fk_typepayment, num_payment, entity, fk_user_author)
                VALUES (?, ?, ?, ?, NOW(), ?, ?, ?, 1, 1)
              `, [salaryId, doliUserId, dateReglement, dateReglement, p.amount || p.montant, 6, `REG-${row.ref_salaire}`])

              console.log(`💰 Règlement inséré en base pour Salaire ${salaryId}`)
            } catch (e) {
              console.warn(`⚠️ Erreur règlement SQL: ${e.message}`)
            }
          }
        }

        // Forcer le couplage des statuts pour l'affichage visuel
        await pool.execute(
          `UPDATE llx_salary SET paye = ?, fk_statut = ?, fk_user = ? WHERE rowid = ?`,
          [doliPaye, doliStatut, doliUserId, salaryId]
        )

        results.dolibarr++
      } catch (e) {
        const msg = e.response?.data?.error?.message || e.message
        results.errors.push(`Salaire ${row.ref_salaire}: ${msg}`)
      }
    }

    fs.unlinkSync(req.file.path)
    res.json({ success: true, results })
  } catch (error) {
    console.error(error)
    res.status(500).json({ success: false, message: error.message })
  }
})

// const pool = require('./mysql')

app.get('/api/salaries', async (req, res) => {
  const { nom, genre, identifiant } = req.query

  let query = `
    SELECT 
      u.rowid as ref_employe,
      u.lastname as nom,
      u.gender as genre,
      u.login as identifiant,
      u.weeklyhours as heure_travail_semaine,
      COALESCE(SUM(s.amount), 0) as total_salaire,
      COUNT(s.rowid) as nb_salaires
    FROM llx_user u
    LEFT JOIN llx_salary s ON u.rowid = s.fk_user
    WHERE u.employee = 1
      AND u.statut = 1
  `
  const params = []

  if (nom) {
    query += ` AND u.lastname LIKE ?`
    params.push(`%${nom}%`)
  }
  if (genre) {
    query += ` AND u.gender = ?`
    params.push(genre === 'homme' ? 'man' : 'woman')
  }
  if (identifiant) {
    query += ` AND u.login LIKE ?`
    params.push(`%${identifiant}%`)
  }

  query += ` GROUP BY u.rowid, u.lastname, u.gender, u.login, u.weeklyhours ORDER BY u.lastname`

  try {
    const [rows] = await pool.execute(query, params)
    const data = rows.map(r => ({
      ...r,
      genre: r.genre === 'man' || r.genre === 'homme' ? 'homme' : 'femme',
      total_salaire: parseFloat(r.total_salaire)
    }))
    res.json(data)
  } catch (e) {
    console.error(e)
    res.status(500).json({ success: false, message: e.message })
  }
})

// Route — détail d'un salarié avec ses salaires
app.get('/api/salaries/:id', async (req, res) => {
  const { id } = req.params

  try {
    const [users] = await pool.execute(
      `SELECT rowid, lastname, gender, login, weeklyhours FROM llx_user WHERE rowid = ?`,
      [id]
    )
    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'Employé non trouvé' })
    }

    const [salaries] = await pool.execute(
      `SELECT rowid, label, datesp, dateep, amount, paye 
       FROM llx_salary WHERE fk_user = ? ORDER BY datesp DESC`,
      [id]
    )

    const employe = users[0]
    employe.genre = employe.gender === 'man' ? 'homme' : 'femme'

    res.json({ employe, salaires: salaries })
  } catch (e) {
    res.status(500).json({ success: false, message: e.message })
  }
})

app.get('/api/dashboard/salaires-par-genre', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        CASE 
          WHEN LOWER(u.gender) IN ('man', 'homme') THEN 'homme' 
          WHEN LOWER(u.gender) IN ('woman', 'femme') THEN 'femme' 
          ELSE 'homme' 
        END as genre,
        SUM(s.amount) as total,
        COUNT(s.rowid) as nombre
      FROM llx_salary s
      JOIN llx_user u ON s.fk_user = u.rowid
      WHERE u.employee = 1
      GROUP BY 1
    `)
    res.json(rows)
  } catch (e) {
    console.error(e)
    res.status(500).json({ success: false, message: e.message })
  }
})

app.get('/api/dashboard/salaires-par-mois', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        DATE_FORMAT(datesp, '%m/%Y') as mois,
        SUM(amount) as total
      FROM llx_salary
      GROUP BY mois
      ORDER BY MIN(datesp)
    `)
    res.json(rows)
  } catch (e) {
    res.status(500).json({ success: false, message: e.message })
  }
})

app.get('/api/dashboard/salaires-par-mois-reglement', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        DATE_FORMAT(datep, '%m/%Y') as mois,
        SUM(amount) as total
      FROM llx_payment_salary
      GROUP BY mois
      ORDER BY MIN(datep)
    `)
    res.json(rows)
  } catch (e) {
    res.status(500).json({ success: false, message: e.message })
  }
})

app.get('/api/employes', (req, res) => {
  const data = db.prepare('SELECT * FROM employes').all()
  res.json(data)
})


// app.get('/api/dashboard/salaires-par-mois-reglement',(req, res) =>{
//   const salaires = db.prepare('SELECT * FROM salaires').all()

//   const parMois = {}

//   for(const salaire of salaires) {
//     const paiements = parsePaiements(salaire.paiement)

//     for (const p of paiements) {
//       const parts = p.date.split('/')
//       // const mois = parts[1] + '/20' + parts[2]
//       const mm = parts[1]
//       let yy = parts[2]

//       // Si l'année est sur 2 chiffres (ex: "26"), on ajoute "20" devant, sinon on la garde
//         if (yy.length === 2) {
//           yy = '20' + yy
//         }

//         const mois = `${mm}/${yy}` // Donne toujours "03/2026" de manière propre

//       if (!parMois[mois]) parMois[mois] = 0
//       parMois[mois] += p.montant
      
//     }
//   }

//   const result = Object.entries(parMois)
//     .map(([mois,total]) => ({mois, total}))
//     .sort((a, b) => {
//       const[mA, yA] = a.mois.split('/')
//       const [mB, yB] = b.mois.split('/')
//       return yA !== yB ? yA - yB : mA - mB
//     })

//     res.json(result)
// })

// Test
app.get('/api/ping', (req, res) => res.json({ ok: true }))

app.listen(process.env.PORT || 3001, () => {
  console.log(`Backend démarré sur http://localhost:3001`)
})