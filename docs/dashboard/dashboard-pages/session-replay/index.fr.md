---
sourceHash: 8f7d69c6492b762cfdf99a47a5114fd790dbe70d
title: "Session replay et RUM"
ogTitle: "Session replay et real user monitoring"
---

{#Session-Replay-and-RUM}
# Session replay et RUM

Le real user monitoring (RUM) montre ce que vos utilisateurs voient dans le navigateur : chargements de pages, web vitals, erreurs et clics. Le session replay rejoue la session d’un utilisateur avec la console du navigateur à côté, pour que vous voyiez ce qu’il a fait avant une erreur.

Le RUM et le session replay nécessitent le [SDK navigateur monoscope](/docs/sdks/Javascript/browser/). Le SDK enregistre les sessions avec [rrweb](https://github.com/rrweb-io/rrweb) et masque par défaut les saisies sensibles.

{#RUM-Dashboard}
## Dashboard RUM

Ouvrez **Real User Monitoring** → **Dashboard** dans la barre latérale. Utilisez le filtre **Application** en haut pour afficher une seule application. Le dashboard comporte quatre onglets :

- **Overview** : sessions, erreurs du navigateur, pages vues, P75 du chargement de page, pages principales et sessions récentes.
- **Web Vitals** : le P75 de chaque Core Web Vital dans le temps, et les vitals de chaque page.
- **Errors** : le volume d’erreurs du navigateur, les sessions et utilisateurs touchés, et un tableau des erreurs du navigateur.
- **Audience** : sessions, utilisateurs identifiés, et les navigateurs et systèmes d’exploitation qu’ils utilisent.

{#Find-a-Session}
## Trouver une session

Ouvrez **Real User Monitoring** → **Sessions**. L’Explorer s’ouvre avec la visualisation **Sessions**. Les cartes du haut affichent le nombre de sessions, la part de sessions avec des erreurs, la durée médiane et P95, et le nombre d’utilisateurs.

Triez les sessions par **Last seen**, **First seen**, **Duration**, **Errors** ou **Events**. Utilisez une requête ou les facettes pour les filtrer. Par exemple, pour trouver les sessions d’un utilisateur :

```kql
attributes.user.email == "ada@example.com"
```

{#Replay-a-Session}
## Rejouer une session

```=html
{% render "docs/components/shot", name: "session-replay", alt: "Le lecteur de session replay avec la page enregistrée, une timeline et la console du navigateur" %}
```

Cliquez sur une session pour ouvrir le lecteur. Vous pouvez aussi ouvrir un replay depuis une [issue](/docs/dashboard/dashboard-pages/issues/) qui a une session, ou depuis un événement partagé.

- **Next error** (raccourci clavier `N`) saute à l’erreur suivante et ouvre la console.
- **Skip idle** saute les périodes d’inactivité de plus de 2 secondes.
- **Playback speed** change la vitesse de lecture de la session.
- Le panneau de console affiche les erreurs, avertissements et logs de la page. Filtrez-le par niveau.
- **Share moment** copie un lien qui ouvre le lecteur au moment courant.

Pour voir tous les raccourcis clavier, ouvrez **Keyboard shortcuts** dans le lecteur.
