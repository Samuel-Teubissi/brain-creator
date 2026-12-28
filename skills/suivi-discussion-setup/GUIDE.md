# Guide du bandeau de suivi

Après l'installation, ouvre une **nouvelle session** Claude Code. Le bandeau apparaît au-dessus de la zone de saisie.

| Élément | Rôle |
| --- | --- |
| `◂` | Masque le bandeau. Tape `/suivi` pour le rouvrir. |
| 💬 Prompts | Nombre de messages envoyés dans la discussion. |
| 📄 Files (n) | Ouvre la liste des fichiers de la discussion. |
| 🧠 Update brain | Demande à Claude de mettre à jour le brain pour le projet courant (envoie un message). |
| 📊 (nom de ton application) | Ouvre l'application choisie à l'installation. Absent si aucune. |

Si la fenêtre est étroite, les textes disparaissent : il reste les icônes et les nombres.

## Panneau des fichiers
Chaque fiche montre le nom, le type et le justificatif du fichier.
- Au premier usage, un message dans le panneau explique les pastilles ; **Got it** le ferme, **? Colors** le rouvre.
- Pastille en haut à droite : 🟢 nouveau, pas encore lu ; 🔵 lu (View ou Open) ; ⚪ grise : d'un prompt précédent.
- Les fichiers verts sont toujours en haut de la liste.
- **View** : affiche le contenu dans le panneau (Markdown, CSV, JSON, code, texte), tronqué au-delà de 20 000 caractères. **← Back** revient à la liste.
- **Open** : ouvre avec l'application Windows associée (documents et médias seulement ; jamais les scripts ni les programmes).
- **Folder** : montre le fichier dans l'Explorateur.

## Limites
- Windows et Claude Code uniquement.
- Les fichiers créés par script ou commande n'apparaissent que si Claude les déclare.
- Claude n'énumère plus les fichiers dans ses réponses : il indique leur nombre et te renvoie au bandeau.

## Problèmes
- Pas de bandeau : ouvrir une nouvelle session, essayer `/suivi`, vérifier que Claude Code est à jour.
- Changer d'application, mettre à jour ou retirer : demander à Claude « réinstalle / retire le bandeau de suivi ».
