---
description: Mise à jour du Brain pour le projet courant uniquement (pas de scan global). Accepte des chemins en argument pour les ajouter au brain.
---

Utilise le skill `brain-creator` en **mode per-project** : ne scanne que le projet du répertoire de travail actuel. Mets à jour sa fiche dans `projects/`, ses outils dans `tools/` et sa ligne dans `INDEX.md`, enregistre la discussion en cours dans `discussions/` (outil, prompts, résultats), reconstruis `CONTEXTE.md`, puis affiche un résumé ciblé. Ne rescanne pas les autres projets. Si le répertoire courant n'est dans aucun `project_roots` connu, dis-le et propose `/brain-update-all`.

Arguments optionnels : $ARGUMENTS
Si des chemins sont fournis, traite chacun comme un projet (ou un dossier de projets) à ajouter au brain : ajoute-le à `project_roots` dans `config.json`, scanne uniquement ce chemin, crée ses fiches et mets à jour `INDEX.md`. Dans ce cas, ne scanne pas le projet courant, sauf s'il est lui-même dans la liste.

Termine par la vérification de nouvelle version décrite dans le skill (« New version check »).
