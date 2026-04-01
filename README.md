# Outil T — Impact du Quality Score sur ton budget

## Nom public
**"Combien te coûte ton Quality Score chaque mois ?"**
Slug suggéré : `/outils/impact-quality-score`

## Résumé
Calcule les économies mensuelles concrètes qu'un meilleur Quality Score générerait sur les campagnes Search — en traduisant un score abstrait en euros économisés par mois.

## Cible principale
Profil 1 — E-commerce en croissance
Profil 2 — Scale-up / PME B2B lead gen

## Douleur adressée
Le Quality Score est une métrique que tout le monde voit dans Google Ads et que personne ne comprend vraiment. Les agences ne l'expliquent jamais en termes d'impact financier. Pourtant un QS de 5 au lieu de 8 peut faire payer les clics 50% plus cher — c'est du budget brûlé en silence chaque mois.

## Accroche
> "Avec un Quality Score à 8 au lieu de 5, tu paierais tes clics 35% moins cher. Soit X€/mois d'économies."

## Comment ça marche

### Inputs
| Champ | Type | Exemple | Requis |
|---|---|---|---|
| Budget Search mensuel | € | 6 000 € | Oui |
| CPC moyen actuel | € | 1.80 € | Oui |
| Quality Score actuel estimé | 1–10 | 5 | Oui |
| Quality Score cible | 1–10 | 8 | Oui |
| CPA actuel | € | 45 € | Optionnel |

### Table de correspondance QS → multiplicateur CPC
Source : recherches WordStream / Larry Kim, basées sur la mécanique d'enchères Google (Ad Rank / QS).
Cette table est la donnée centrale de l'outil — elle doit être intégrée en dur dans le JS.

| Quality Score | Multiplicateur CPC (vs QS 5 = baseline) | CPC relatif |
|---|---|---|
| 1 | ×4.0 | +300% vs baseline |
| 2 | ×2.5 | +150% vs baseline |
| 3 | ×1.67 | +67% vs baseline |
| 4 | ×1.25 | +25% vs baseline |
| **5** | **×1.0** | **Baseline** |
| 6 | ×0.83 | -17% vs baseline |
| 7 | ×0.71 | -29% vs baseline |
| 8 | ×0.63 | -37% vs baseline |
| 9 | ×0.56 | -44% vs baseline |
| 10 | ×0.50 | -50% vs baseline |

### Formules
```
// Ajustement relatif entre QS actuel et QS cible
multiplicateur_actuel = table[QS_actuel]
multiplicateur_cible = table[QS_cible]
ratio = multiplicateur_cible / multiplicateur_actuel

// CPC avec le QS cible
CPC_cible = CPC_actuel × ratio

// Économies
clicks_actuels = budget / CPC_actuel
économie_par_click = CPC_actuel - CPC_cible
économie_mensuelle = économie_par_click × clicks_actuels

// Ou : même budget → plus de clicks
clicks_supplémentaires = budget / CPC_cible - clicks_actuels

// Si CPA fourni : conversions supplémentaires
conversions_supplémentaires = clicks_supplémentaires / (CPC_actuel / CPA_actuel)
// Note : suppose un taux de conversion constant
```

### Outputs
- CPC actuel vs CPC avec QS cible (comparaison côte à côte)
- **Économie mensuelle en euros** (mis en avant, grand format)
- Clicks supplémentaires à budget égal
- Si CPA fourni : conversions supplémentaires estimées / mois
- Décomposition du QS en 3 composantes avec état estimé :
  - **Pertinence de l'annonce** (cohérence mots-clés / texte annonce)
  - **Expérience de la page de destination** (vitesse, pertinence, UX)
  - **Taux de clic attendu** (historique du compte)
  - → "Le QS se joue autant sur les annonces que sur les pages."

## UX & Copywriting

### Headline
> "Ton Quality Score de 5 — il te coûte combien chaque mois ?"

### Sous-titre
> "Entre ton budget et ton QS actuel. On calcule les euros que tu brûles en surplus à cause d'un mauvais score."

### Labels & placeholders
- "Ton budget Search mensuel (€)" — placeholder : "Ex : 6 000"
- "Ton CPC moyen actuel (€)" — tooltip : "Dans Google Ads → Colonnes → ajoute 'CPC moy.' → regarde la moyenne sur les 30 derniers jours" — placeholder : "Ex : 1.80"
- Slider "Ton Quality Score actuel" — de 1 à 10, valeur par défaut : 5 — labels : "Faible (1-3) / Moyen (4-6) / Bon (7-8) / Excellent (9-10)"
- Slider "Quality Score que tu vises" — même format, valeur par défaut : 8

### Aha moment
L'économie mensuelle en euros en très grand. Puis, en dessous, la décomposition des 3 composantes du QS avec une phrase d'orientation : "Le QS se joue à 35% sur ta landing page. C'est là qu'on peut t'aider le plus."

### Composantes QS — présentation
Après le résultat, afficher 3 cards cliquables :
- 📝 **Pertinence de l'annonce** — "Tes mots-clés correspondent-ils au texte de tes annonces ?"
- 🖥️ **Expérience de la page** — "Ta landing page est-elle rapide et pertinente ?"
- 👆 **Taux de clic attendu** — "Tes annonces sont-elles cliquées dans les résultats ?"
Chaque card : l'utilisateur évalue sa situation (Bon / Moyen / À améliorer). L'outil affiche quelle composante a probablement le plus d'impact.

### Règles UX
- Sliders → résultat en temps réel
- CTA texte : "Le QS se joue sur les annonces ET sur les pages. C'est exactement ce qu'on optimise."

## Edge cases
- QS cible ≤ QS actuel → message "Le QS cible doit être supérieur au QS actuel"
- QS actuel = 10 → message "Ton QS est déjà au maximum !"
- CPC très bas (< 0.10€) → vérifier la vraisemblance, avertissement possible
- Économie négative (si QS cible < actuel) → bloqué par edge case précédent

## Angle différenciant
Traduit une métrique technique abstraite en euros perdus chaque mois — et relie directement le QS aux pages de destination, créant un pont naturel vers le pilier CRO de Lutie.

## Stack technique
- Vite + React
- CSS pur (pas de Tailwind — suivre la charte graphique Lutie)
- Calcul en temps réel via useState / useEffect
- Pas de backend, pas de routing (single component app)

## Design & UI
Respecter la charte graphique Lutie (`CHARTE_GRAPHIQUE_LUTIE.md`) :
- Sliders QS : couleur de remplissage `#fcb800`
- Économie mensuelle : chiffre en grand, fond `#fff8e5`, couleur `#fcb800`
- Décomposition 3 composantes : cards avec icônes, fond `#f8f9fa`
- Comparaison CPC : deux colonnes côte à côte, couleur "avant" neutre, "après" jaune

## CTA
Texte : "Le QS se joue sur les annonces ET sur les pages. C'est exactement ce qu'on optimise."
Destination : page de prise de contact / calendly Lutie

## Statut
- [ ] Maquette
- [ ] Développement
- [ ] Mise en ligne
