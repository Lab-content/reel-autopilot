# Reel Autopilot : tes étapes

Tout se fait dans le navigateur. Compte environ **1 h 45** en tout, en une ou plusieurs fois. Suis l'ordre : certaines étapes ont besoin de la précédente.

**Les tokens** se collent seulement dans les formulaires de GitHub, Vercel et cron-job.org. Jamais dans un chat. Garde-les dans ton gestionnaire de mots de passe pendant la mise en place : Google, Notion et le mot de passe servent à deux endroits.

Deux pages reviennent souvent :
- **Secrets GitHub** : https://github.com/Lab-content/reel-autopilot/settings/secrets/actions → New repository secret
- **Actions** : https://github.com/Lab-content/reel-autopilot/actions

Pas de query Supabase : le système n'utilise pas Supabase.

---

## 1. Google Drive · 15 min

1. Déploie d'abord le site (étape 7, avec seulement `APP_PASSWORD` et `APP_SECRET`) : Google demande une page d'accueil et une page de confidentialité.
2. https://console.cloud.google.com → nouveau projet `reel-autopilot` → active **Google Drive API** → Google Auth Platform, type **Externe**.
3. **Branding** : page d'accueil = l'adresse du site, confidentialité = la même adresse + `/privacy`, domaine autorisé = l'adresse sans `https://`. Pas de logo. La validation de Google n'est pas nécessaire.
4. **Audience** → **Publier l'application**. En mode test, le token s'arrête après 7 jours.
5. **Clients** → Application Web, URI de redirection `https://developers.google.com/oauthplayground`.
6. https://developers.google.com/oauthplayground → ⚙️ → **Use your own OAuth credentials** → scope `https://www.googleapis.com/auth/drive` → **Authorize APIs** avec le compte qui reçoit l'export Meta → **Exchange authorization code for tokens** → copie le refresh token (`1//…`).
7. Secrets GitHub et variables Vercel : `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`.

## 2. Protéger le repo public · 1 min

https://github.com/Lab-content/reel-autopilot/settings/actions → partie « Approval for running fork pull request workflows from contributors » → **Require approval for all external contributors** → Save.

## 3. App Meta · 10 min

1. https://developers.facebook.com/apps → **Create app** → nom `reel-autopilot`.
2. Choisis le cas d'usage qui donne accès à l'API Instagram **avec Facebook Login**. Laisse l'app en **mode développement**.
3. Vérifie que ces permissions sont ajoutées : `instagram_basic`, `instagram_content_publish`, `instagram_manage_insights`, `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`. Ajoute `business_management` seulement si ta Page est dans un portefeuille Business.

Les noms des boutons changent souvent chez Meta. Si un écran ne correspond pas, envoie-moi une capture sans token visible.

## 4. Token de la Page · 10 min

1. https://developers.facebook.com/tools/explorer → app `reel-autopilot` → **Generate Access Token** avec les permissions de l'étape 3 → choisis ta Page et ton compte Instagram.
2. https://developers.facebook.com/tools/debug/accesstoken → colle ce token → Debug → **Extend Access Token** → copie le token long.
3. Retour dans l'Explorer : colle le token long, lance `me/accounts`. Copie le `access_token` de ta Page et son `id`.
4. Remets le token de la Page dans le Debugger : il doit afficher **Expires : Never**. Sinon, recommence au point 2.
5. Dans l'Explorer, lance `ID_DE_LA_PAGE?fields=instagram_business_account`. L'`id` affiché est ton id Instagram.
6. Secrets GitHub : `META_PAGE_TOKEN`, `FB_PAGE_ID`, `IG_USER_ID`.

## 5. Les autres secrets GitHub · 15 min

| Secret | Où le trouver |
|---|---|
| `STUDIO_REPO` | Le nom complet de ton repo studio privé, `compte/nom` |
| `STUDIO_TOKEN` | https://github.com/settings/personal-access-tokens/new → seulement ce repo studio → **Contents : Read and write**, **Actions : Read-only** |
| `CLAUDE_CODE_OAUTH_TOKEN` | https://github.com/codespaces → un codespace sur ce repo → dans son terminal `npm i -g @anthropic-ai/claude-code && claude setup-token` → connecte-toi → copie le token. Supprime ensuite le codespace |
| `NTFY_TOPIC` | Facultatif, seulement si tu veux aussi ntfy : un nom long et impossible à deviner |

Le reste (`NOTION_*`, `CRONJOB_*`, `VAPID_PRIVATE_KEY`) vient aux étapes 6, 7 et 8. Note les dates de fin des tokens GitHub.

## 6. Notion · 5 min

1. https://www.notion.so/my-integrations → New integration → `reel-autopilot`, accès lecture, modification et insertion → copie le token → secret GitHub `NOTION_TOKEN`.
2. Crée une page vide dans Notion, par exemple « Reel Autopilot ». Sur cette page : ••• → Connections → ajoute `reel-autopilot`. **Partage une seule page.**
3. Actions → **autopilot-setup-notion** → Run workflow, branche `main`. Ouvre le résultat : il affiche `NOTION_REELS_DB = …`.
4. Secret GitHub `NOTION_REELS_DB` avec cette valeur.

## 7. Dashboard sur Vercel · 15 min

1. Token pour le site : https://github.com/settings/personal-access-tokens/new → propriétaire `Lab-content`, seulement `reel-autopilot` → **Actions : Read and write**, **Contents : Read-only**.
2. https://vercel.com/new → importe `reel-autopilot` → **Root Directory** : `autopilot/web`.
3. Variables :

| Nom | Valeur |
|---|---|
| `APP_PASSWORD` | ton mot de passe pour ouvrir le site, long |
| `APP_SECRET` | un texte au hasard d'environ 40 caractères |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` | comme à l'étape 1 |
| `NOTION_TOKEN`, `NOTION_REELS_DB` | comme à l'étape 6 |
| `GITHUB_TOKEN` | le token du point 1 |
| `GITHUB_REPO` | `Lab-content/reel-autopilot` |
| `GITHUB_REF` | `main` |

4. **Deploy**. Vercel prend tout seul la branche `main`.
5. Ouvre le site → **Réglages → Notifications → Créer deux clés**. Mets `VAPID_PUBLIC_KEY` dans Vercel et `VAPID_PRIVATE_KEY` dans les secrets GitHub. Redéploie (Deployments → ••• → Redeploy).
6. Pour éviter un déploiement quand le site ne change pas : Settings → Git → **Ignored Build Step** → Custom → `git diff --quiet HEAD^ HEAD -- .`

## 8. cron-job.org · 5 min

1. https://cron-job.org → compte gratuit → Settings → crée une clé API → secret GitHub `CRONJOB_API_KEY`.
2. Un nouveau token GitHub, propriétaire `Lab-content`, seulement `reel-autopilot`, **Actions : Read and write** → secret `CRONJOB_GITHUB_TOKEN`.
3. Actions → **autopilot-cron-sync** → Run workflow, branche `main`. Tu dois voir 4 jobs sur cron-job.org : 12:00, 12:20, 20:00 et 20:20. Celui de +20 minutes rattrape un créneau raté, il ne publie jamais deux fois.

## 9. Collection Instagram · 2 min

Dans l'app Instagram, crée la collection **Autopilot** et mets-y les reels à utiliser.

## 10. Canal Duet content · 3 min

Ouvre [`autopilot/duet/content-channel-task.md`](duet/content-channel-task.md), copie tout ce qui est sous la ligne, colle-le dans le canal content. La base Notion « Reels » doit être visible par le connecteur Notion de ce canal.

## 11. Session Create Shorts · 1 min

Ouvre la session Create Shorts et ajoute le repo `reel-autopilot` avec accès en écriture. Elle a déjà le repo studio.

## 12. Moteur A, le principal · rien à faire

La tâche programmée **Autopilot moteur A** est créée, en pause. Elle réveille Create Shorts toutes les heures, de 9:17 à 22:17, un reel par réveil.

- La gérer : https://claude.ai/code/routines
- L'allumer quand les étapes 1 à 6 et 11 sont faites : active-la sur cette page, ou écris « allume le moteur A » dans la session Reel Autopilot. Avant, elle se réveillerait pour rien et userait ta limite Claude.
- La mettre en pause : désactive-la sur la même page. Dans le dashboard, éteindre le moteur A l'empêche aussi de prendre des reels.

## 13. Moteur B, éteint par défaut · 1 min

La tâche **Autopilot moteur B** est créée, en pause aussi : une session neuve toutes les heures, de 9:43 à 22:43.

1. Ouvre https://claude.ai/code/routines → **Autopilot moteur B**
2. Ajoute les repos `reel-autopilot` et studio, avec l'environnement Default (son réseau est ouvert, il lui suffit).
3. Laisse-la en pause tant que tu n'as pas comparé un reel de B avec un reel de A. Pour l'utiliser : active-la ici **et** allume B dans Réglages.

## 14. Dashboard sur l'iPhone · 3 min

1. Ouvre le site dans Safari → Partager → **Sur l'écran d'accueil** → ouvre l'app depuis l'icône.
2. Réglages → **Activer sur cet appareil** → autorise les notifications.
3. Réglages → tape tes **hashtags fixes** → Enregistrer. Sans eux, Live refuse de s'allumer.

## 15. Tester la configuration · 5 min

Réglages → **Tester la configuration**. Attends 3 minutes et recharge. Chaque ligne rouge dit quoi corriger. Recommence jusqu'à ce que tout soit vert. Rien n'est publié.

Ensuite, dans Accueil : **Essai à blanc du prochain post**.

## 16. Premier vrai post · 10 min

1. Vérifie dans **File** quel reel part au prochain créneau.
2. Accueil → allume **Live**.
3. Après le créneau, regarde dans l'app Instagram : le reel est bien un **trial**, l'image est nette, le son est bon. Regarde aussi la Page Facebook.
4. Un problème ? Allume **Pause publication** tout de suite.

---

## Tous les jours

- **Deux fois par semaine** : Scripts → corrige, « Copier pour ElevenLabs », ajoute la voix, « Envoyer au montage ».
- **48 h après un post** : une notification te dit si le trial mérite d'être partagé. Partage-le dans l'app, puis touche « J'ai partagé à tout le monde ».
