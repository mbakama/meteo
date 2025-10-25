# Application Météo 🌤️

Une application météo moderne et responsive développée en JavaScript vanilla.

## Fonctionnalités

### 🌍 Recherche de ville
- Recherche par nom de ville
- Géolocalisation automatique
- Interface intuitive avec suggestions

### 📊 Données météo complètes
- Température actuelle et ressentie
- Conditions météorologiques détaillées
- Humidité, pression, visibilité
- Vitesse et direction du vent
- Index UV

### 📅 Prévisions
- Prévisions sur 5 jours
- Températures minimales et maximales
- Icônes météo animées

### 🎨 Interface moderne
- Design responsive (mobile-first)
- Animations fluides
- Thème dégradé moderne
- Icônes Font Awesome

## Installation

1. **Cloner le projet**
   ```bash
   git clone [votre-repo]
   cd meteo-app
   ```

2. **Lancer l'application**
   - Ouvrez `index.html` dans votre navigateur
   - Ou utilisez un serveur local (Live Server, etc.)
   - **Aucune clé API requise !** 🎉

## API utilisée

L'application utilise **Open-Meteo**, une API météo gratuite et open-source :
- ✅ **Gratuite** - Pas de clé API nécessaire
- ✅ **Fiable** - Données météo précises
- ✅ **Rapide** - Réponses en temps réel
- ✅ **Complète** - Météo actuelle + prévisions 7 jours

### Endpoints utilisés :
- **Géocodage** : `https://geocoding-api.open-meteo.com/v1/search`
- **Météo** : `https://api.open-meteo.com/v1/forecast`

## Structure du projet

```
meteo-app/
├── index.html          # Structure HTML
├── style.css           # Styles CSS
├── script.js           # Logique JavaScript
└── README.md           # Documentation
```

## Technologies utilisées

- **HTML5** : Structure sémantique
- **CSS3** : Styles modernes, Grid, Flexbox
- **JavaScript ES6+** : Logique applicative
- **Font Awesome** : Icônes
- **Open-Meteo API** : Données météo gratuites

## Fonctionnalités techniques

### 🔄 Gestion des états
- Loading spinner pendant les requêtes
- Gestion d'erreurs avec messages explicites
- Interface responsive

### 🌐 API Integration
- Requêtes asynchrones avec fetch()
- Gestion des erreurs réseau
- Données en temps réel

### 📱 Responsive Design
- Mobile-first approach
- Breakpoints adaptatifs
- Interface tactile optimisée

## Données en temps réel

L'application utilise maintenant de **vraies données météo** via l'API Open-Meteo :
- 🌡️ Températures actuelles précises
- 🌤️ Conditions météo en temps réel  
- 📅 Prévisions sur 7 jours
- 🌍 Toutes les villes du monde
- 📍 Géolocalisation fonctionnelle

## Personnalisation

### Changer les couleurs
Modifiez les variables CSS dans `style.css` :

```css
:root {
  --primary-color: #74b9ff;
  --secondary-color: #0984e3;
  --accent-color: #f39c12;
}
```

### Ajouter des langues
Modifiez le paramètre `lang` dans les appels API :

```javascript
&lang=fr  // Français
&lang=en  // Anglais
&lang=es  // Espagnol
```

## Améliorations possibles

- [ ] Graphiques de température
- [ ] Alertes météo
- [ ] Historique des recherches
- [ ] Mode sombre/clair
- [ ] Géolocalisation avancée
- [ ] PWA (Progressive Web App)
- [ ] Notifications push

## Auteur

**Hector Mbakama** - Développeur Full Stack

## Licence

Ce projet est sous licence MIT.# meteo
