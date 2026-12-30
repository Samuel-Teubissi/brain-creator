---
description: Scan complet du Brain — rescanne tous les projets et outils des chemins configurés
---

Utilise le skill `brain-creator` en **mode global** : lis `config.json` du dossier AI-Brain, rescanne tous les `project_roots` (projets, outils, skills, plugins, MCP servers, hooks), crée les fiches des nouveaux projets, mets à jour les fiches existantes, enregistre la discussion en cours dans `discussions/` (outil, prompts, résultats), reconstruis `INDEX.md` et `CONTEXTE.md`, puis affiche le résumé des changements.

Arguments optionnels (chemins supplémentaires à ajouter aux `project_roots`) : $ARGUMENTS

Termine par la vérification de nouvelle version décrite dans le skill (« New version check »).
