# Outils de la Gazette du lundi

- `consignes-hebdo.md` : consignes lues par la tâche planifiée de 5 h 45 (copie de `../PROMPT_HEBDO.md`, publiée dans l'artifact sous `outils/consignes-hebdo.md`).
- `design-system.md` : design system Guy Hoquet Villepreux (source : `../design-system/`).
- `visuels.src.mjs` : source du générateur de visuels ; `visuels.mjs` = même fichier avec la police Montserrat (OFL) intégrée en base64.
  Reconstruire : remplacer `/*FONTS*/{}` par `{"400": b64, "600": b64, "700": b64}` (fichiers `montserrat-latin-*-normal.woff2` du paquet npm `@fontsource/montserrat`).
- `email_article.py` : mise en forme de l'e-mail envoyé à la collaboratrice.
- Logo : déposer `logo-blanc.png` (fond transparent) ou `logo-blanc.svg` à côté de `visuels.mjs`, et le publier dans l'artifact sous `outils/`.
