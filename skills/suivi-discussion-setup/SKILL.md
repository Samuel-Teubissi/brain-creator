---
name: suivi-discussion-setup
description: Option du AI Brain - installe, met à jour ou retire le bandeau de suivi au-dessus du prompt de Claude Code (compteur de prompts, fichiers générés, bouton de mise à jour du brain, bouton d'application) et explique comment l'utiliser. Utiliser quand l'utilisateur demande d'installer le bandeau de suivi / le mod suivi-discussion, son guide, ou sa désinstallation, et quand brain-creator propose cette option.
---

# Bandeau de suivi (option du AI Brain)

Windows uniquement, Claude Code avec prise en charge des mods. Le mod est dans `mod/`, l'installateur dans `scripts/install.ps1`, le guide dans `GUIDE.md`.

## Installer

1. Vérifier que la machine est sous Windows ; sinon le dire et s'arrêter.
2. Annoncer ce qui sera écrit : le dossier `~/.claude/skills/suivi-discussion/`, chargé automatiquement à chaque session.
3. Demander : veut-il un bouton pour ouvrir une application (chemin de l'exécutable, nom, arguments) ? Sinon pas de bouton.
4. N'installer qu'après son accord :
   `powershell -NoProfile -ExecutionPolicy Bypass -File "<dossier du skill>\scripts\install.ps1"` avec, selon ses réponses, `-AppPath`, `-AppName`, `-AppArgs`.
5. Rapporter la sortie réelle du script, puis présenter le contenu de `GUIDE.md`.

## Mettre à jour
Relancer l'installation ; le réglage de l'application est conservé si `-AppPath` n'est pas donné.

## Retirer
Après confirmation : `install.ps1 -Uninstall`.

## Listing des fichiers
Le mod donne à Claude l'outil `declarer_fichiers` : les fichiers vont dans le bandeau et la réponse n'indique que leur nombre. Si le `CLAUDE.md` de l'utilisateur impose de les lister, proposer d'y ajouter l'exception « sauf si l'outil declarer_fichiers est disponible ».
