# Cahier de charges : Lueur

**Équipe** : Mariam Gevorgyan, Iryna Lysenko
**Thème** : [une cause / un mini-documentaire / une vitrine / un explicatif / une fiction]
**Brainstorm FigJam** : [https://www.figma.com/board/o9MA4IMPa6MSshiGGNrYtd/scrollytelling_mariam_iryna?node-id=0-1&t=0Vud959ow5IN1Cu7-1]
**Storyboard Figma** : [https://www.figma.com/design/kWiW0Dv9LzEM5dikMnUNs7/scrollytelling_mariam_iryna?node-id=0-1&p=f&t=02wlbvFi95DuG3E6-0]

## 1. Le concept

[En 3 à 5 phrases : de quoi parle votre récit, quelle émotion ou quelle idée le visiteur doit retenir, et à qui il s'adresse.]

**En une phrase** : [votre récit résumé en une seule phrase]

## 2. Le storyboard

[Le lien Figma, et 2 ou 3 phrases sur le déroulement général : comment le récit commence, où est le point culminant, comment il se termine.]

## 3. Les chapitres

6 à 8 chapitres, environ 100 à 250 mots chacun. Au plus 1 animation signature par chapitre, et au plus 2 sections épinglées dans tout le récit.

| # | Titre | Ce que le chapitre raconte | Animation signature | Technique | Médias | Responsable |
|---|---|---|---|---|---|---|
| 1 | L’éveil | Dans une forêt entièrement en noir et blanc, une petite lumière apparaît. En avançant, elle révèle que les couleurs existent encore, mais seulement autour d’elle. Elle comprend que la forêt n’est pas morte : elle est comme endormie. | Apparition progressive de la lumière et de son halo coloré. | GSAP ScrollTrigger + opacity + masque circulaire CSS | Forêt en N&B + version couleur, lumière SVG/PNG | Iryna |
| 2 | Les traces | La lumière traverse un sentier ancien, des pierres, des fleurs fanées et des branches tombées. Partout où elle passe, de petits fragments colorés réapparaissent. La forêt semble garder la mémoire de ce qu’elle a été. | Révélation de détails colorés au passage de la lumière. | Masque CSS/clip-path + ScrollTrigger | Sol forestier, fleurs, pierres, végétation en calques | Iryna |
| 3 | Le grand arbre | Au centre de la forêt, la lumière découvre un immense arbre gris, plus vieux que tous les autres. En l’approchant, elle fait apparaître quelques feuilles colorées sur ses branches. Elle comprend alors que cet arbre est la source du déséquilibre de toute la forêt. | Apparition partielle de feuilles colorées sur l’arbre | GSAP ScrollTrigger + opacity ; section épinglée (pin) | Grand arbre en 2 versions : gris et coloré | Iryna |
| 4 | L’effort | La lumière tente de redonner vie à l’arbre entier. Son halo s’agrandit, monte dans les branches, éclaire le tronc et les racines. L’arbre résiste d’abord, puis quelques couleurs se propagent, mais la lumière s’affaiblit en donnant tout ce qu’elle a | Halo qui s’agrandit fortement puis vacille. | GSAP ScrollTrigger + scale + blur/ glow CSS | Halo lumineux, arbre, racines, branches | Mariam |
| 5 | La transmission | Alors qu’elle semble presque s’éteindre, la lumière atteint le cœur de l’arbre. À partir de ce point, la couleur se diffuse dans tout le tronc, puis dans les branches et les feuilles. L’arbre retrouve enfin entièrement sa couleur et sa vitalité. | Propagation de la couleur dans l’arbre du centre vers l’extérieur. | GSAP ScrollTrigger + changement d’opacité par calques ; section épinglée (pin) | Arbre en plusieurs calques : tronc, branches, feuilles, racines | Mariam |
| 6 | Le renouveau | Une fois l’arbre réveillé, son énergie se répand dans toute la forêt. Les couleurs reviennent peu à peu autour de lui, puis dans le paysage entier. La petite lumière continue d’avancer, mais elle n’est plus seule : la forêt brille désormais avec elle. | Diffusion progressive de la couleur dans toute la scène finale. | couleur dans toute la scène finale.	GSAP ScrollTrigger + opacity + parallaxe léger | Forêt finale colorée, particules lumineuses, feuillage | Mariam |

Vérification : chaque technique (CSS au défilement, GSAP + ScrollTrigger, IntersectionObserver) apparaît au moins une fois.

## 4. La matrice de responsabilités

| Élément | Responsable | Ce que ça comprend |
|---|---|---|
| Chapitres [1, 2 et 3] | Iryna | Contenu, intégration HTML/CSS, animations GSAP, apparition de la lumière, découverte de l'arbre et propagation des couleurs. |
| Chapitres [4, 5 et 6] | Mariam | Contenu, intégration HTML/CSS, animations GSAP, découverte de la forêt, affaiblissement de la lumière et renaissance de la forêt. |
| Média animable 1 : Lumière (SVG/CSS) | Mariam | Création de la lumière, du halo lumineux et du masque révélant les couleurs autour d'elle. |
| Média animable 2 : Grand arbre (SVG en calques) | Iryna | Préparation de l'arbre en noir et blanc et en couleur, séparation des calques et animation de sa renaissance. |
| Composant Vue : barre de progression | Mariam | Création d'une barre indiquant la progression du lecteur à travers les 6 chapitres. |
| *Fetch* externe et dataviz | Iryna | Récupération de données externes et création d'une petite visualisation en lien avec la lumière, si exigée par le cours. |
| Chargement des chapitres (JSON) | Mariam | Création du fichier JSON contenant les titres, les textes et les médias des 6 chapitres, puis chargement dynamique. |
| Structure commune (HTML, CSS de base, mise en page) | Mariam et Iryna | Structure générale du site, typographie, mise en page responsive, transitions entre les chapitres et tests d'intégration. |

## 5. Le modèle de données

Un exemple d'objet chapitre, tel qu'il sera dans votre fichier JSON :

```json
{
  "id": 1,
  "titre": "La forêt s'éveille",
  "texte": "...",
  "medias": [
    { "type": "image", "src": "assets/images/foret-fond.webp", "alt": "..." }
  ]
}
```

[Ajoutez ou retirez des propriétés selon vos besoins, et expliquez en 1 ou 2 phrases vos choix.]

## 6. La dataviz

L'API sera choisie au cours du mer. 11 nov. Pour l'instant, décrivez l'idée.

- **Chapitre** : 6
- **Genre de données souhaitées** : Données sur l'évolution de la couverture forestière ou la régénération des forêts.
- **Ce qu'elles racontent dans le récit** : La visualisation permettra d'établir un parallèle entre la renaissance du grand arbre dans notre histoire et la capacité des forêts réelles à se régénérer. Elle accompagnera le retour progressif des couleurs dans la forêt.
- **Pistes d'API, si vous en avez trouvé** : [facultatif]

## 7. L'inventaire des médias

| Média | Chapitre | Source (produit, banque, IA) | Format | Responsable |
|---|---|---|---|---|
| Forêt en noir et blanc et en couleur | 1 à 6 | llustrations à produire par l'équipe | SVG | Mariam et Iryna |
| Halo lumineux | 1 à 6 | Création par l'équipe | SVG | Mariam |
| Sentiers, fleurs, végétations (2 ou 3 qu'on va re-utiliser) | 1 à 6 | Illustrations à produire par l'équipe | SVG | Iryna |
| Grand arbres (2 ou 3 qu'on va re-utiliser) | 1 à 6 | Illustrations à produire par l'équipe | SVG | Iryna |
| Grand arbre à plusieurs calques | 3 à 5 | Illustrations à produire par l'équipe | SVG | Mariam et Iryna |
| Racines/intérieur de l'arbre | 4 à 5 | Illustrations à produire par l'équipe | SVG | Iryna |
| Forêt final colorée | 6 | Illustrations à produire par l'équipe | SVG | Mariam |

Médias animables choisis :

- Mariam  : Lumière en SVG avec halo et masque de couleur, préparée pour GSAP, pour les chapitres 1 à 6.
- Iryna : Grand arbre en SVG ou en image à calques, préparé pour GSAP, pour les chapitres 3 à 5.

## 8. Les choix technologiques

[Pour chaque outil, 1 ou 2 phrases : pourquoi lui, pour ce projet.]

- **GSAP + ScrollTrigger** : Permet de synchroniser les animations avec le défilement de la page, notamment les déplacements de la lumière, la croissance de l'arbre et le retour progressif des couleurs.
- **Vue.js (CDN)** : Utilisé pour créer une barre de progression indiquant la position du lecteur dans les six chapitres et gérer l'affichage de certaines informations dynamiques.
- **Hébergement** : GitHub Pages (prévu). Cette solution permet de publier gratuitement un site statique et de le rendre accessible en ligne.
- **Autres** (Anime.js, Chart.js, etc., s'il y a lieu) : Les masques CSS permettront de révéler les couleurs uniquement autour de la lumière pendant son déplacement.

## 9. Le calendrier de l'équipe (jusqu'au prototype du 13 nov.)

| Semaine | [Prénom] | [Prénom] |
|---|---|---|
| 23 oct. | Mariam: Finaliser le storyboard, préparer les illustrations de la forêt et de la lumière. | Iryna: Finaliser la direction artistique et préparer les illustrations du grand arbre et de la végétation. |
| 28 oct. | Mariam: Intégrer les chapitres 3, 4 et 5. Développer le halo lumineux et l'effet de révélation des couleurs. | Iryna: Intégrer les chapitres 1, 2 et 3. Préparer les animations de l'arbre et de la forêt. |
| 4 nov. | Mariam: Finaliser les animations, préparer la version mobile et intégrer les contenus JSON. Développer la barre de progression Vue.js. | Iryna: Ajouter les animations GSAP et ScrollTrigger. |
| 11 nov. | Mariam: Tester le défilement, corriger les problèmes et optimiser les animations. | Iryna: Préparer la dataviz selon l'API choisie en cours et finaliser les ajustements responsive. |

## 10. Les risques et le plan B

**1. Effet de lumière trop complexe à réaliser**

Si le masque qui révèle les couleurs autour de la lumière est trop difficile à intégrer, nous utiliserons un halo circulaire fixe qui se déplace simplement avec le scroll, sans effets supplémentaires.

**2. Animations de l'arbre trop longues à développer**

Si la transformation de l'arbre demande trop de temps, nous simplifierons l'animation en utilisant deux versions de l'arbre (noir et blanc et couleur) avec une transition progressive, plutôt que plusieurs calques animés.

**3. Manque de temps pour la version mobile**

Si l'adaptation mobile prend plus de temps que prévu, nous réduirons les effets de parallaxe et les animations secondaires, tout en conservant les six chapitres, la lumière et le retour des couleurs.
