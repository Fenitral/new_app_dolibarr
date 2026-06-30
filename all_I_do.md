npm install axios pinia vue-router
npm install better-sqlite3

Créer le dossier backend
mkdir backend
cd backend
npm init -y
npm install express better-sqlite3 axios cors dotenv


README:
Démarrer le backend
cd backend
node server.js

cd backend
npm install mysql2

----
theorie :
Le reset va devoir appeler l'API Dolibarr pour supprimer les données et vider SQLite. Pour ça, better-sqlite3 ne peut pas tourner directement dans VueJS (navigateur) — il faut un petit serveur Node/Express qui fait le pont.
----


DELETE FROM llx_payment_salary WHERE fk_user = (SELECT rowid FROM llx_user WHERE login = 'rakoto1');
DELETE FROM llx_salary WHERE fk_user = (SELECT rowid FROM llx_user WHERE login = 'rakoto1');
DELETE FROM llx_user WHERE login = 'rakoto1' AND rowid != 1;


----
LESSONS
Ce que fait COALESCE
COALESCE(valeur, valeur_par_defaut) retourne la première valeur non-nulle.
Exemple concret :
sqlCOALESCE(SUM(s.montant), 0)
Si un employé n'a aucun salaire dans la table salaires, SUM(s.montant) retourne NULL. COALESCE le remplace par 0 pour éviter d'afficher null dans le résultat.
------
1. Aller dans le dossier du projet
cd D:\STUDY\S6\MNaina\mon-projet
2. Initialiser Git
git init
3. Créer le .gitignore (important) 
<!-- Vue.js -->
node_modules/
dist/
.env
java/maven
target/
*.class
.idea/
.vscode/
4. Ajouter tous les fichiers
git add .
5. Faire le premier commit
git commit -m "Premier commit"

6. Créer un repository sur GitHub
⚠️ Ne coche pas :
README
.gitignore
licence
7. Lier ton projet local au dépôt GitHub
GitHub te donnera une URL :
<!-- git remote add origin https://github.com/ton-user/mon-projet.git -->
git remote add origin https://github.com/Fenitral/new_app_dolibarr.git
8. Choisir la branche principale
git branch -M main
9. Envoyer sur GitHub
git push -u origin main

Vérifier le remote
git remote -v


git init
git add .
git commit -m "Premier commit"
git remote add origin URL_DU_REPO
git branch -M main
git push -u origin main