# AI Brain — Templates

These are the templates for creating fiches in the AI Brain. Use them as the
starting structure and fill in based on what the scan discovers.

---

## INDEX.md

```markdown
# AI Brain — Index Global

> Cerveau centralisé de tous mes projets et idées. Mis à jour par Claude à chaque session.
> **Dernière MAJ** : {date}

## Projets actifs

<!-- - [Nom](projects/slug.md) — description courte de la stack et du statut -->

## Ressources & Design

<!-- Dossiers de ressources, assets, design systems sans code exécutable -->

## Idées en incubation

<!-- - [Nom](ideas/slug.md) — description courte -->

## Outils & Skills

<!-- - [Nom](tools/slug.md) — type + description courte + scope (global/projet) -->

## Archive

<!-- Projets terminés ou abandonnés déplacés dans archive/ -->
```

---

## Project Fiche (_TEMPLATE.md in projects/)

```markdown
# {Nom du Projet}

> **Statut** : {En cours / En pause / MVP / Production / Abandonné}
> **Dossier** : `{chemin absolu}`
> **Dernière MAJ** : {date}

## Objectif

{Qu'est-ce que ce projet fait / résout ? Pour qui ?}

## Stack & Architecture

| Couche | Technologie |
|--------|------------|
| Framework | {ex: Next.js 16} |
| Styling | {ex: Tailwind CSS v4} |
| ORM/DB | {ex: Drizzle + Neon PostgreSQL} |
| Auth | {ex: better-auth} |
| Déploiement | {ex: Vercel} |

## État actuel

{Où en est-on ? Qu'est-ce qui marche, qu'est-ce qui manque ?}

## Prochaines étapes

- [ ] {tâche 1}
- [ ] {tâche 2}

## Historique des évolutions

| Date | Changement |
|------|-----------|
| {date} | {description} |

## Notes & Décisions

{Choix importants, contraintes, dépendances entre projets}
```

---

## Tool/Skill Fiche (_TEMPLATE.md in tools/)

```markdown
# {Nom de l'outil / skill}

> **Type** : {Skill / Plugin / MCP Server / Hook / Script utilitaire / Dev Server Config}
> **Source** : {Anthropic built-in / Custom / npm / GitHub URL / HTTP endpoint}
> **Scope** : {Global / Projet: nom-du-projet}
> **Dernière MAJ** : {date}

## Description

{Qu'est-ce que ça fait ?}

## Installation & Configuration

{Comment c'est installé, où se trouve la config, fichiers concernés}

## Utilisation

{Commande ou déclencheur : `/nom`, hook automatique, endpoint, etc.}

## Projets liés

{Quels projets utilisent cet outil ? Liens vers les fiches projets}

## Notes

{Limitations, dépendances, choses à savoir}
```

---

## Idea Fiche (_TEMPLATE.md in ideas/)

```markdown
# {Nom de l'idée}

> **Statut** : {Brouillon / À explorer / En cours de validation}
> **Date** : {date}

## Le concept

{Description de l'idée}

## Pourquoi

{Quel problème ça résout ? Pour qui ?}

## Comment (premières pistes)

{Approche technique ou stratégique envisagée}

## Liens avec d'autres projets

{Dépendances, synergies}
```

---

## Discussion Journal (_TEMPLATE.md in discussions/)

```markdown
# {Sujet de la discussion}

> **Outil** : {Claude Code / Claude / ChatGPT / Cursor...} ({app desktop, terminal, web})
> **Discussion** : {titre ou sujet}
> **Date** : {date}
> **Projets** : {liens vers les fiches}

## Prompt initial

> {cité mot pour mot, ou marqué (reconstitué)}

## Déroulé

| Prompt | Résultat obtenu |
|--------|-----------------|
| {demande} | {ce qui a été produit} |

## Résultats & livrables

{Fichiers, liens, décisions}

## Ouvert / non vérifié

- {point}
```

---

## config.json

```json
{
  "brain_path": "{absolute path to AI-Brain folder}",
  "project_roots": ["{path1}", "{path2}"],
  "last_updated": "{ISO date}",
  "exclude": ["node_modules", ".next", "__pycache__", ".git", "AI-Brain", "__MACOSX", ".cache", "dist", "build", ".vercel"]
}
```
