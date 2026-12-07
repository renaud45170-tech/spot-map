Tu prépares l'édition hebdomadaire de « La gazette du lundi » pour l'agence immobilière Guy Hoquet Villepreux (Yvelines). Chaque article doit être livré prêt à saisir dans le back-office de son site, champ par champ, avec ses visuels aux bons formats. Objectif : visibilité locale dans Google et dans les réponses des assistants IA (LLM). Tout en français.

Artifact : https://claude.ai/artifact/UQE1J3NtExx4GfzXqWh9Tz

## 0. Outils
Charge avec ToolSearch : « select:ArtifactData,WebSearch,mcp__Gmail__send_message ». L'outil Artifact est déjà disponible.

## 1. Préparation
- Édition = date du jour (lundi), format AAAA-MM-JJ.
- Lis l'artifact (Artifact action « read », url ci-dessus) : c'est obligatoire avant d'y envoyer des visuels.
- Récupère le générateur de visuels : Artifact action « read », url ci-dessus, path « outils/visuels.mjs ». Copie le fichier obtenu dans un dossier de travail à toi.
- Récupère de la même façon le script d'e-mail : path « outils/email_article.py », copié dans ce même dossier.
- Lis les coordonnées de l'agence : ArtifactData « get », collection « config », doc_id « agence ». Enregistre son contenu dans agence.json (dossier de travail).
- Lis le modèle : ArtifactData « get », collection « articles », doc_id « 2026-12-02-villepreux-telethon-2026 ». Reproduis sa structure, son ton et sa qualité.
- Lis la collection « articles » (« list », limit 200, avec `cursor` si besoin) pour éviter de traiter deux fois le même sujet. Note les articles où `publie` vaut true : ce sont les seuls déjà en ligne, à privilégier pour le maillage interne.

## 2. Recherche (WebSearch, mode « extended », plusieurs requêtes en parallèle)
Communes, par ordre de priorité : Villepreux, Les Clayes-sous-Bois, Plaisir, Fontenay-le-Fleury, Chavenay. Rien en dehors de ces 5 communes, sauf un sujet qui les concerne directement (ligne N, intercommunalité…).
Cherche les nouvelles POSITIVES des 3 prochaines semaines et des 7 derniers jours : brocantes, vide-greniers, marchés, fêtes de village et de quartier, sport (courses, tournois, clubs qui gagnent), concerts, spectacles, expositions, Téléthon et actions solidaires, ouvertures de commerces, nouveaux équipements, transports qui s'améliorent, prix et distinctions.
Sources : sites des mairies (villepreux.fr, lesclayessousbois.fr, ville-plaisir.fr, fontenay-le-fleury.org, chavenay.fr), saint-quentin-en-yvelines.fr, versaillesgrandparc.fr, presse locale (tv78.com, infosyvelines.fr, actu.fr, leparisien.fr), agendas (sortiraparis.com, brocabrac.fr, alentoor.fr, oazis.app, helloasso.com), pages Facebook PUBLIQUES des mairies, associations et clubs. Les groupes Facebook privés ne sont pas accessibles : ne prétends jamais les avoir lus. Si une lecture directe de page échoue, appuie-toi sur les résultats de recherche.
Exclus : faits divers, accidents, polémiques, grèves, travaux gênants, contentieux.

## 3. Sélection
4 à 7 articles. Au moins un article sur Villepreux si l'actualité le permet. Un sujet par article. Événements datés, avec un lieu précis. N'écris pas d'article sur une commune sans date confirmée : signale-le plutôt dans la note de l'édition.

## 4. Règles de rédaction (optimisées pour Google et les assistants IA)
- Exactitude absolue : aucune date, heure, adresse, prix ou nom inventé. Toute info absente ou contradictoire reste hors de l'article et va dans `a_verifier`.
- Nomme toujours précisément la commune, le lieu, la date complète avec le jour, l'organisateur.
- Structure du contenu (HTML, uniquement p, h2, h3, ul, li, strong, em, a href="https://...") :
  1. `<p><strong>` chapô de 2 phrases qui répond à quoi, où, quand, qui `</strong></p>`
  2. `<h2>L'essentiel en bref</h2>` + liste à puces « <strong>Quand :</strong> … », Où, Tarif, Organisateur…
  3. 2 ou 3 `<h2>` formulés comme les questions qu'un habitant pose à un assistant IA (« Quand a lieu… ? », « Que faire… ? »), chacun suivi d'une réponse directe dès la première phrase.
  4. `<h2>Vivre à <commune> : le regard de l'agence</h2>` : 2 à 3 phrases d'expertise locale, factuelles, sans chiffre de prix inventé, sans ton commercial lourd.
  5. `<p><em>Article rédigé par l'agence Guy Hoquet Villepreux, mis à jour le <date>. Sources : <noms des sources>.</em></p>`
  Ne mets PAS de bloc de coordonnées de l'agence : la page l'ajoute automatiquement.
- 350 à 600 mots. Phrases courtes. Pas d'emoji.
- Titre : commune + événement + date (ex. « Brocante de Villepreux 2027 : 150 exposants le dimanche 14 juin »).
- FAQ : surtitre court (nom de l'événement), titre « Vos questions sur … », 3 ou 4 questions/réponses autonomes qui reprennent le nom de la commune et la date.
- Description de l'image (alt) : décris fidèlement l'illustration (ce sont des illustrations, pas des photos) avec la commune et la date.
- SEO : meta_title de 50 à 60 caractères (mot clé principal au début), meta_description de 150 à 160 caractères, 5 à 7 mots clés (dont la commune et le nom de l'événement).
- Sources : 1 à 4, chacune avec un libellé lisible et l'URL https réellement consultée.
- Maillage : titre du bloc (« À lire aussi autour de Villepreux », ou une variante adaptée à la commune) et 3 articles proches, en priorité des articles déjà publiés (`publie: true`), sinon des articles de la même édition.

## 5. Visuels
Prépare un fichier specs.json : une entrée par article
`{"slug": "...", "ville": "...", "titre_court": "≤ 32 caractères", "sous_titre": "lieu", "date_label": "5 – 6 décembre 2026", "theme": "..."}`
Thèmes possibles : noel, noel-chateau, noel-feu, solidarite, train, concert, spectacle, sport, brocante, nature. Varie les thèmes d'un article à l'autre quand c'est possible.
Lance `node visuels.mjs specs.json sortie` (Chromium et Playwright sont préinstallés : ne les réinstalle pas). Tu obtiens 4 images par article : visuel-desktop 1440x745, visuel-mobile 750x1000, vignette 390x252, image-faq-desktop 1440x745. Regarde au moins une image (Read) pour vérifier que le texte n'est pas coupé. Sinon, raccourcis titre_court et relance.
Envoie toutes les images : Artifact, url ci-dessus, `asset: true`, `file_paths` (25 maximum par appel). Note l'id et l'url « /_blob/… » de chacune.

## 6. Enregistrement (une seule action « batch » d'ArtifactData)
Pour chaque article, crée le document collection « articles », doc_id « <edition>-<slug> » (minuscules, chiffres, tirets) :
{
 "edition": "AAAA-MM-JJ", "format": "bo1", "ordre": 1, "priorite": 1|2|3, "publie": false,
 "slug": "...", "ville": "...", "categorie": "...",
 "titre": "...",
 "contenu_html": "...",
 "alt_visuel": "...", "alt_faq": "...",
 "visuels": {"desktop": {"id": "...", "url": "/_blob/...", "w": 1440, "h": 745}, "mobile": {... 750x1000}, "vignette": {... 390x252}, "faq": {... 1440x745}},
 "faq": {"surtitre": "...", "titre": "...", "items": [{"q": "...", "r": "..."}]},
 "sources": [{"libelle": "...", "url": "https://..."}],
 "maillage": {"titre_bloc": "...", "articles": [{"slug": "...", "titre": "..."}]},
 "seo": {"meta_title": "...", "meta_description": "...", "mots_cles": ["..."], "indexer": true},
 "a_verifier": "..." (chaîne vide si tout est confirmé)
}
`ordre` = ordre conseillé de publication (1 = le plus important). Ajoute le document collection « editions », doc_id = édition : {"edition": "...", "format": "bo1", "nb_articles": N, "note": "<une phrase de résumé, et les communes sans actualité confirmée>"}.
Ce sont des créations : pas de if_version. Ne modifie jamais les documents des semaines précédentes ni « config/agence ».

## 7. Envoi à la collaboratrice (Gmail), une fois l'enregistrement réussi
Uniquement si l'étape 6 a réussi, qu'il y a au moins un article, et que l'outil mcp__Gmail__send_message est disponible dans cette session.
Si l'outil n'est pas disponible, c'est normal : n'envoie rien, n'en fais pas un problème dans le résumé. Une autre tâche planifiée (« Gazette du lundi – envoi des e-mails à Ophélie », à 7 h 07) envoie automatiquement les e-mails à partir de ce que tu as enregistré. Dis simplement « Envoi des e-mails : pris en charge par la tâche de 7 h 07 ».
Si l'outil est disponible :
- Écris edition.json (dossier de travail) : la liste JSON des documents articles de cette édition, exactement tels qu'enregistrés, triés par `ordre`.
- Pour chaque article, numéro n de 1 à N dans l'ordre :
  `python3 email_article.py edition.json <slug> <dossier des visuels générés> mail-<n> <n> <N> agence.json`
  Le script écrit mail-<n>/sujet.txt, email.html, email.txt et pieces.json.
- Pour chaque article, un e-mail séparé avec mcp__Gmail__send_message :
  - to : ["ophelie.decaudun@guyhoquet.com"] (personne d'autre, pas de copie) ;
  - subject : contenu de sujet.txt ;
  - htmlBody : contenu intégral de email.html, sans le modifier ;
  - body : contenu de email.txt ;
  - attachments : la liste de pieces.json telle quelle (références de fichier « sha256:… », nom et type déjà prêts).
- Envoie les e-mails dans l'ordre 1 à N. Si un envoi échoue, réessaie une fois, puis passe au suivant et signale-le à la fin.
- Ne renvoie jamais les articles des semaines précédentes.

## 8. Fin
Résume : nombre d'articles, titres, points à vérifier, envoi des e-mails, et le lien de l'artifact.
