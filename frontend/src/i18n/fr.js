// French: the English sentence, then the translation, in the order of the pages. Every sentence stands here once, under
// the first page that uses it. {names} are values and must stay as they are.
export default {
  // api/errors.js
  'The ACMS server could not be reached. Check your connection, or try again in a moment.':
    'Le serveur ACMS est injoignable. Vérifiez votre connexion ou réessayez dans un instant.',
  'The request failed (HTTP {status}).': 'La demande a échoué (HTTP {status}).',
  'Something went wrong. Please try again.': "Une erreur s'est produite. Veuillez réessayer.",
  // components/ServerStartNotice.jsx
  'ACMS was asleep and is starting. This can take a minute or two. Keep this page open: it continues by itself.':
    "ACMS était en veille et redémarre. Cela peut prendre une à deux minutes. Gardez cette page ouverte : la suite se fait d'elle-même.",
  // components/layout/AppShell.jsx
  'Skip to content': 'Aller au contenu',
  'Close menu': 'Fermer le menu',
  // components/layout/DemoNotice.jsx
  Demo: 'Démo',
  'Demo, as {role}: you can look at everything, but not change anything.':
    'Démo, en tant que {role} : vous pouvez tout regarder, mais rien modifier.',
  'Leave the demo': 'Quitter la démo',
  // components/layout/FeatureSearch.jsx
  'Search a page or action…': 'Rechercher une page ou une action…',
  'Pages and actions': 'Pages et actions',
  'Nothing found. Try another word.': 'Aucun résultat. Essayez un autre mot.',
  'Close search': 'Fermer la recherche',
  'Open search': 'Ouvrir la recherche',
  'Recent searches': 'Recherches récentes',
  // components/layout/LanguageSelect.jsx
  Language: 'Langue',
  // components/layout/LazyOutlet.jsx
  'Loading the page': 'Chargement de la page',
  // components/layout/PictureEditor.jsx
  'This file could not be opened as a picture. Choose a JPEG or PNG picture.':
    "Ce fichier n'a pas pu être ouvert comme une image. Choisissez une photo JPEG ou PNG.",
  'The profile picture has been saved.': 'La photo de profil a été enregistrée.',
  'Profile picture': 'Photo de profil',
  'Add a picture': 'Ajouter une photo',
  'Change picture': 'Changer la photo',
  'The profile picture has been removed.': 'La photo de profil a été supprimée.',
  'Remove picture': 'Supprimer la photo',
  // components/layout/Sidebar.jsx
  'Expand menu': 'Développer le menu',
  'Collapse menu': 'Réduire le menu',
  Main: 'Principal',
  // components/layout/ThemeButton.jsx
  'Dark mode': 'Mode sombre',
  'Light mode': 'Mode clair',
  '{count} waiting': '{count} en attente',
  // components/layout/TopBar.jsx
  'Open menu': 'Ouvrir le menu',
  // components/layout/UserMenu.jsx
  'Your account': 'Votre compte',
  'Profile settings': 'Paramètres du profil',
  'Change password': 'Changer le mot de passe',
  'Log out': 'Se déconnecter',
  // components/ui/Button.jsx
  'Please wait': 'Veuillez patienter',
  // components/ui/ConfirmDialog.jsx
  Cancel: 'Annuler',
  // components/ui/DataTable.jsx
  Loading: 'Chargement',
  // components/ui/Dialog.jsx
  Close: 'Fermer',
  // components/ui/Pagination.jsx
  Pagination: 'Pages',
  'Page {page} of {pages}': 'Page {page} sur {pages}',
  '{count} record': '{count} élément',
  '{count} records': '{count} éléments',
  Rows: 'Lignes',
  Previous: 'Précédent',
  Next: 'Suivant',
  // components/ui/PasswordField.jsx
  'Hide {label}': 'Masquer {label}',
  'Show {label}': 'Afficher {label}',
  Hide: 'Masquer',
  Show: 'Afficher',
  // features/account/AccountPage.jsx
  'Your profile has been saved.': 'Votre profil a été enregistré.',
  'Full name': 'Nom complet',
  'Shown in the menu at the top. Leave it empty to show your username.':
    "Affiché dans le menu en haut. Laissez vide pour afficher votre nom d'utilisateur.",
  'Use at most 150 characters.': 'Utilisez au plus 150 caractères.',
  'Save changes': 'Enregistrer les modifications',
  'Your picture, name, password, language and colours.': 'Votre photo, nom, mot de passe, langue et couleurs.',
  'Your profile': 'Votre profil',
  'Your name comes from your farmer record. If it is wrong, ask the Union Registrar to correct it.':
    "Votre nom vient de votre fiche d'agriculteur. S'il est incorrect, demandez au registraire de l'Union de le corriger.",
  'Open my farmer record': "Ouvrir ma fiche d'agriculteur",
  Username: "Nom d'utilisateur",
  'Email address': 'Adresse e-mail',
  'Email verified': 'E-mail vérifié',
  'Email not verified': 'E-mail non vérifié',
  Password: 'Mot de passe',
  'Use a password that you do not use anywhere else.':
    "Utilisez un mot de passe que vous n'utilisez nulle part ailleurs.",
  'Language and colours': 'Langue et couleurs',
  'Remembered in this browser only.': 'Mémorisé dans ce navigateur uniquement.',
  Colours: 'Couleurs',
  'Same as this device': 'Comme cet appareil',
  Light: 'Clair',
  Dark: 'Sombre',
  'Your role': 'Votre rôle',
  'Your role decides what you can do: {role}. An administrator must approve another one.':
    'Votre rôle décide de ce que vous pouvez faire : {role}. Un administrateur doit approuver tout changement.',
  'Your username is now {username}.': "Votre nom d'utilisateur est maintenant {username}.",
  // features/account/ChangeEmailDialog.jsx
  'Change email address': "Changer l'adresse e-mail",
  'New email address': 'Nouvelle adresse e-mail',
  'We send a link to this address. Your email address changes when you open it.':
    "Nous envoyons un lien à cette adresse. Votre adresse e-mail change quand vous l'ouvrez.",
  // features/account/ChangeUsernameDialog.jsx
  'Change username': "Changer le nom d'utilisateur",
  'New username': "Nouveau nom d'utilisateur",
  'You need it the next time you log in. Lowercase letters, digits, dot, underscore or hyphen.':
    "Il vous le faudra à la prochaine connexion. Lettres minuscules, chiffres, point, tiret bas ou trait d'union.",
  // features/account/RoleRequestPanel.jsx
  'Your request has been cancelled.': 'Votre demande a été annulée.',
  'You asked for the role {role} on {date}. An administrator will decide.':
    'Vous avez demandé le rôle {role} le {date}. Un administrateur décidera.',
  'Your reason: {reason}': 'Votre motif : {reason}',
  'Your request for the role {role} was approved on {date}.':
    'Votre demande pour le rôle {role} a été approuvée le {date}.',
  'Your request for the role {role} was denied on {date}.':
    'Votre demande pour le rôle {role} a été refusée le {date}.',
  "The administrator's reason: {reason}": "Motif de l'administrateur : {reason}",
  'Cancel the request': 'Annuler la demande',
  'Ask for another role': 'Demander un autre rôle',
  'Your request has been sent to the administrators.': 'Votre demande a été envoyée aux administrateurs.',
  'Cancel the request?': 'Annuler la demande ?',
  'Administrators will no longer see it. You can ask again later.':
    "Elle n'attendra plus de décision. Vous pourrez redemander plus tard.",
  'Send the request': 'Envoyer la demande',
  'Tell the administrators why you need this role. At most 500 characters.':
    'Dites aux administrateurs pourquoi vous avez besoin de ce rôle. Au plus 500 caractères.',
  // features/admin/AccountBadges.jsx
  Enabled: 'Activé',
  Disabled: 'Désactivé',
  'Farmer #{farmerId}': 'Agriculteur n° {farmerId}',
  'Not linked': 'Non lié',
  // features/admin/AccountRoleFields.jsx
  Role: 'Rôle',
  'Choose a role.': 'Choisissez un rôle.',
  'Choose a role…': 'Choisir un rôle…',
  District: 'District',
  "A {role} works only with this district's farmers and offerings.":
    'Rôle « {role} » : travaille uniquement avec les agriculteurs et les offres de ce district.',
  'Choose a district.': 'Choisissez un district.',
  'Choose a district…': 'Choisir un district…',
  'Farmer record': "Fiche d'agriculteur",
  'Search the registered farmers by name or membership number.':
    "Cherchez l'agriculteur enregistré par son nom ou son numéro de membre.",
  // features/admin/AuditLogPage.jsx
  'IP address': 'Adresse IP',
  'Audit log': "Journal d'audit",
  'Logins, refused requests and every change the backend records. Entries cannot be edited or deleted.':
    'Connexions, demandes refusées et toutes les modifications enregistrées. Les entrées ne peuvent être ni modifiées ni supprimées.',
  When: 'Quand',
  Event: 'Événement',
  Outcome: 'Résultat',
  Succeeded: 'Réussi',
  Failed: 'Échoué',
  By: 'Par',
  'User #{actorUserId}': 'Utilisateur n° {actorUserId}',
  Affected: 'Concerné',
  'User #{targetId}': 'Utilisateur n° {targetId}',
  Details: 'Détails',
  'The audit log is empty.': "Le journal d'audit est vide.",
  // features/admin/ChangeRoleDialog.jsx
  Save: 'Enregistrer',
  "The change applies from {username}'s next request.":
    "Le changement s'applique dès la prochaine demande de {username}.",
  // features/admin/DemoLinksPage.jsx
  'Demo links': 'Liens de démo',
  'The demo link has been turned off.': 'Le lien de démo a été désactivé.',
  'Show ACMS to somebody without an account. Whoever has the link can look at everything, farmers included, but cannot change anything.':
    "Montrez ACMS à quelqu'un sans compte. Toute personne qui a le lien peut tout regarder, agriculteurs compris, mais rien modifier.",
  'Make a demo link': 'Créer un lien de démo',
  For: 'Pour',
  State: 'État',
  Works: 'Fonctionne',
  'Turned off': 'Désactivé',
  Ended: 'Terminé',
  'Works until': "Fonctionne jusqu'au",
  Visits: 'Visites',
  'Last: {when}': 'Dernière : {when}',
  Made: 'Créé le',
  'Turn off the link for {label}': 'Désactiver le lien pour {label}',
  'Turn off': 'Désactiver',
  'There are no demo links yet.': "Il n'y a pas encore de lien de démo.",
  'Turn off this demo link?': 'Désactiver ce lien de démo ?',
  'The link for {label} stops at once, also for visitors who are looking around now.':
    "Le lien pour {label} s'arrête tout de suite, même pour les visiteurs en ce moment.",
  'Make the link': 'Créer le lien',
  'Who is it for?': 'Pour qui ?',
  'Only administrators see this, for example: Interview on Monday.':
    'Seuls les administrateurs le voient, par exemple : Entretien de lundi.',
  'Say who the link is for.': 'Indiquez à qui le lien est destiné.',
  'How long does it work?': 'Combien de temps fonctionne-t-il ?',
  '1 day': '1 jour',
  '7 days': '7 jours',
  '30 days': '30 jours',
  'The demo link is ready': 'Le lien de démo est prêt',
  'Copy the link': 'Copier le lien',
  'Copy the link now: ACMS does not show it again.': "Copiez le lien maintenant : ACMS ne l'affichera plus.",
  'Link for {label}': 'Lien pour {label}',
  'Copied. Paste it in a message.': 'Copié. Collez-le dans un message.',
  'This browser did not allow copying. Select the link and copy it yourself.':
    "Ce navigateur n'a pas permis la copie. Sélectionnez le lien et copiez-le vous-même.",
  // features/admin/EditAccountDialog.jsx
  'Edit account': 'Modifier le compte',
  'Change your own email address in Profile settings.':
    'Changez votre propre adresse e-mail dans les paramètres du profil.',
  'A new address must be confirmed before the next login.':
    'Une nouvelle adresse doit être confirmée avant la prochaine connexion.',
  'The user is told about the change by email. A new address also gets a new one-time password.':
    "L'utilisateur est informé du changement par e-mail. Une nouvelle adresse reçoit aussi un nouveau mot de passe à usage unique.",
  'The user is told about the change by email. The password stays the same.':
    "L'utilisateur est informé du changement par e-mail. Le mot de passe ne change pas.",
  'This account is disabled, so no email is sent. After enabling it, use "Reset password".':
    "Ce compte est désactivé : aucun e-mail n'est envoyé. Après l'avoir activé, utilisez « Réinitialiser le mot de passe ».",
  // features/admin/NewUserPage.jsx
  'Account {username} created. A one-time password was emailed to {email}.':
    'Compte {username} créé. Un mot de passe à usage unique a été envoyé à {email}.',
  '← Users': '← Utilisateurs',
  'Create account': 'Créer le compte',
  'The system generates a one-time password and emails it; the user must change it at first login.':
    "Le système génère un mot de passe à usage unique et l'envoie par e-mail ; l'utilisateur doit le changer à la première connexion.",
  'Lowercase letters, digits, dot, underscore or hyphen.': 'Lettres minuscules, chiffres, point, tiret bas ou tiret.',
  Email: 'E-mail',
  'The one-time password is sent here.': 'Le mot de passe à usage unique est envoyé ici.',
  // features/admin/PermissionMatrixPage.jsx
  'Loading the permission matrix': 'Chargement de la matrice des autorisations',
  'Permission matrix': 'Matrice des autorisations',
  'What each role may do. Your role, {role}, holds {held} of {total} permissions.':
    'Ce que chaque rôle peut faire. Votre rôle, {role}, possède {held} autorisations sur {total}.',
  'Permission table': 'Tableau des autorisations',
  Permission: 'Autorisation',
  '(you)': '(vous)',
  Yes: 'Oui',
  No: 'Non',
  // features/admin/RoleRequestsPage.jsx
  Waiting: 'En attente',
  Approved: 'Approuvée',
  Denied: 'Refusée',
  'Cancelled by the user': "Annulée par l'utilisateur",
  'Role requests': 'Demandes de rôle',
  'Users who ask for another role. They see your decision, and get it by email.':
    'Les utilisateurs qui demandent un autre rôle. Ils voient votre décision et la reçoivent par e-mail.',
  'All requests': 'Toutes les demandes',
  'Role when asking': 'Rôle au moment de la demande',
  'Asks for': 'Demande',
  Decision: 'Décision',
  'Your own request: another administrator must decide.':
    'Votre propre demande : un autre administrateur doit décider.',
  Approve: 'Approuver',
  Deny: 'Refuser',
  'No request waits for a decision.': "Aucune demande n'attend une décision.",
  'There are no such requests.': "Il n'y a pas de demande de ce type.",
  "Deny {username}'s request?": 'Refuser la demande de {username} ?',
  'The role stays the same. The user sees your reason, and gets it by email.':
    "Le rôle ne change pas. L'utilisateur voit votre motif et le reçoit par e-mail.",
  'The request has been denied.': 'La demande a été refusée.',
  "Approve {username}'s request?": 'Approuver la demande de {username} ?',
  'The role changes from {from} to {to}.': 'Le rôle passe de {from} à {to}.',
  'Reason: {reason}': 'Motif : {reason}',
  // features/admin/UserPage.jsx
  'You cannot change your own role.': 'Vous ne pouvez pas changer votre propre rôle.',
  'You cannot disable your own account.': 'Vous ne pouvez pas désactiver votre propre compte.',
  'Loading the account': 'Chargement du compte',
  'Link to a farmer record': "Lier à une fiche d'agriculteur",
  'Change role': 'Changer le rôle',
  'This is your own account.': 'Ceci est votre propre compte.',
  'This farmer account is not linked to a farmer record yet, so the farmer cannot use the system. Use {button}.':
    "Ce compte d'agriculteur n'est pas encore lié à une fiche d'agriculteur : l'agriculteur ne peut donc pas utiliser le système. Utilisez {button}.",
  Account: 'Compte',
  'One-time password, not changed yet': 'Mot de passe à usage unique, pas encore changé',
  'Set by the user': "Choisi par l'utilisateur",
  Created: 'Créé',
  'Last changed': 'Dernière modification',
  'Disable account': 'Désactiver le compte',
  'Enable account': 'Activer le compte',
  'Reset password': 'Réinitialiser le mot de passe',
  '{username} is now linked to Farmer #{farmerId}': "{username} est maintenant lié à l'agriculteur n° {farmerId}",
  'Saved. A link to confirm the new address was emailed to {email}.':
    'Enregistré. Un lien pour confirmer la nouvelle adresse a été envoyé à {email}.',
  'The account has been saved.': 'Le compte a été enregistré.',
  '{username} is now {role}': '{username} a maintenant le rôle : {role}',
  'Disable {username}?': 'Désactiver {username} ?',
  'Enable {username}?': 'Activer {username} ?',
  Disable: 'Désactiver',
  Enable: 'Activer',
  '{username} will be refused from their next request and cannot log in until the account is enabled again. Nothing they recorded is deleted.':
    "{username} sera refusé dès sa prochaine demande et ne pourra pas se connecter tant que le compte n'est pas réactivé. Rien de ce qu'il a enregistré n'est supprimé.",
  '{username} will be able to log in again.': '{username} pourra de nouveau se connecter.',
  "Reset {username}'s password?": 'Réinitialiser le mot de passe de {username} ?',
  'Email a new password': 'Envoyer un nouveau mot de passe',
  'A new one-time password is emailed to {email}. The current password stops working, and the user must choose a new one at the next login.':
    "Un nouveau mot de passe à usage unique est envoyé à {email}. Le mot de passe actuel cesse de fonctionner et l'utilisateur doit en choisir un nouveau à la prochaine connexion.",
  'the user': "l'utilisateur",
  // features/admin/UsersListPage.jsx
  Users: 'Utilisateurs',
  'Staff and farmer accounts. Open one to change its role, enable or disable it, or reset its password.':
    "Comptes du personnel et des agriculteurs. Ouvrez-en un pour changer son rôle, l'activer, le désactiver ou réinitialiser son mot de passe.",
  'User accounts': "Comptes d'utilisateurs",
  'There are no user accounts.': "Il n'y a aucun compte d'utilisateur.",
  // features/admin/accountRules.js
  'Enter a username.': "Saisissez un nom d'utilisateur.",
  '3 to 50 characters: lowercase letters, digits, dot, underscore or hyphen.':
    '3 à 50 caractères : lettres minuscules, chiffres, point, tiret bas ou tiret.',
  'Enter an email address.': 'Saisissez une adresse e-mail.',
  'The email address is too long.': "L'adresse e-mail est trop longue.",
  'Enter a valid email address.': 'Saisissez une adresse e-mail valide.',
  'Choose the farmer record this account belongs to.':
    "Choisissez la fiche d'agriculteur à laquelle ce compte appartient.",
  // features/auth/AuthLayout.jsx
  'Agricultural Cooperative Management System': 'Système de gestion des coopératives agricoles',
  'Every farmer, every season, in one place': 'Chaque agriculteur, chaque saison, au même endroit',
  'For the Rwanda Cooperative Union: farmer registration, seasonal enrolment, field inspections, contributions and collection permits.':
    "Pour l'Union des coopératives du Rwanda : enregistrement des agriculteurs, inscriptions saisonnières, inspections des champs, cotisations et permis de retrait.",
  // features/auth/ChangePasswordPage.jsx
  'Your password has been changed.': 'Votre mot de passe a été changé.',
  'Choose your own password': 'Choisissez votre propre mot de passe',
  'You logged in with a one-time password. Choose your own password to continue.':
    'Vous êtes connecté avec un mot de passe à usage unique. Choisissez votre propre mot de passe pour continuer.',
  'Enter your current password and the new one.': 'Saisissez votre mot de passe actuel et le nouveau.',
  'One-time password': 'Mot de passe à usage unique',
  'Current password': 'Mot de passe actuel',
  'Enter your current password.': 'Saisissez votre mot de passe actuel.',
  'New password': 'Nouveau mot de passe',
  '12 to 72 characters, different from the current password.': '12 à 72 caractères, différent du mot de passe actuel.',
  'Enter a new password.': 'Saisissez un nouveau mot de passe.',
  'Use at least 12 characters.': 'Utilisez au moins 12 caractères.',
  'Use at most 72 characters.': 'Utilisez au plus 72 caractères.',
  'The new password must differ from the current one.': "Le nouveau mot de passe doit être différent de l'actuel.",
  'Confirm new password': 'Confirmer le nouveau mot de passe',
  'Type the new password again.': 'Saisissez de nouveau le nouveau mot de passe.',
  'The two new passwords do not match.': 'Les deux nouveaux mots de passe ne sont pas identiques.',
  'Save new password': 'Enregistrer le nouveau mot de passe',
  'Log out instead': 'Se déconnecter plutôt',
  // features/auth/DemoPage.jsx
  'This link is incomplete. Open the link exactly as you received it.':
    "Ce lien est incomplet. Ouvrez-le exactement comme vous l'avez reçu.",
  'Look around in ACMS': 'Découvrir ACMS',
  'You see what the role you choose sees, but you cannot change anything.':
    'Vous voyez ce que voit le rôle choisi, mais vous ne pouvez rien modifier.',
  'Opening the demo': 'Ouverture de la démo',
  'Look around as:': 'Regarder en tant que :',
  // features/auth/ForgotPasswordPage.jsx
  'Check your email': 'Consultez vos e-mails',
  'The link works once, for 30 minutes. Nothing after a few minutes? Look in your spam folder, or ask your system administrator.':
    'Le lien fonctionne une seule fois, pendant 30 minutes. Toujours rien après quelques minutes ? Regardez dans vos courriers indésirables ou demandez à votre administrateur système.',
  'Back to log in': 'Retour à la connexion',
  'Forgot your password?': 'Mot de passe oublié ?',
  'Enter the email address of your account. We send you a link to choose a new password.':
    "Saisissez l'adresse e-mail de votre compte. Nous vous envoyons un lien pour choisir un nouveau mot de passe.",
  'Enter your email address.': 'Saisissez votre adresse e-mail.',
  'This email address is too long.': 'Cette adresse e-mail est trop longue.',
  'Send the link': 'Envoyer le lien',
  // features/auth/LoginPage.jsx
  'Log in': 'Se connecter',
  'Use the account given to you by the system administrator.':
    "Utilisez le compte que l'administrateur système vous a donné.",
  'Your session has expired. Please log in again.': 'Votre session a expiré. Veuillez vous reconnecter.',
  'Your password was changed. Please log in with your new password.':
    'Votre mot de passe a été changé. Connectez-vous avec le nouveau.',
  'Enter your username.': "Saisissez votre nom d'utilisateur.",
  'A username has at most 100 characters.': "Un nom d'utilisateur a au plus 100 caractères.",
  'Enter your password.': 'Saisissez votre mot de passe.',
  'A password has at most 72 characters.': 'Un mot de passe a au plus 72 caractères.',
  'Farmer without an account? {link}': 'Agriculteur sans compte ? {link}',
  Register: "S'inscrire",
  // features/auth/NotLinkedPage.jsx
  'Your account is not linked yet': "Votre compte n'est pas encore lié",
  'Your account {name} is not yet linked to a farmer record, so there is nothing to show yet.':
    "Votre compte {name} n'est pas encore lié à une fiche d'agriculteur : il n'y a donc encore rien à afficher.",
  'Please contact the system administrator of the Rwanda Cooperative Union and ask them to link your account to your farmer registration.':
    "Contactez l'administrateur système de l'Union des coopératives du Rwanda et demandez-lui de lier votre compte à votre enregistrement d'agriculteur.",
  // features/auth/RegisterPage.jsx
  'Open the verification link in the email, then log in with the one-time password it contains.':
    "Ouvrez le lien de vérification dans l'e-mail, puis connectez-vous avec le mot de passe à usage unique qu'il contient.",
  'Go to log in': 'Aller à la connexion',
  'Create an account': 'Créer un compte',
  'For farmers of the Rwanda Cooperative Union.': "Pour les agriculteurs de l'Union des coopératives du Rwanda.",
  'Choose a username.': "Choisissez un nom d'utilisateur.",
  'Use 3 to 50 lowercase letters, digits, dots, underscores or hyphens.':
    'Utilisez 3 à 50 lettres minuscules, chiffres, points, tirets bas ou tirets.',
  'Already have an account? {link}': 'Vous avez déjà un compte ? {link}',
  // features/auth/ResetPasswordPage.jsx
  'Choose a new password': 'Choisissez un nouveau mot de passe',
  'This link is incomplete. Open the link exactly as it appears in the email.':
    "Ce lien est incomplet. Ouvrez le lien exactement comme il apparaît dans l'e-mail.",
  'Ask for a new link': 'Demander un nouveau lien',
  'Your password is changed': 'Votre mot de passe est changé',
  'Then log in with it. The link from your email works once.':
    'Connectez-vous ensuite avec lui. Le lien de votre e-mail fonctionne une seule fois.',
  '12 to 72 characters, without your username in it.': "12 à 72 caractères, sans votre nom d'utilisateur.",
  // features/auth/VerifyEmailPage.jsx
  'Confirm your email address': 'Confirmez votre adresse e-mail',
  'This link is incomplete. Open the link exactly as it appears in your account email.':
    "Ce lien est incomplet. Ouvrez le lien exactement comme il apparaît dans l'e-mail de votre compte.",
  'Confirming your email address': 'Confirmation de votre adresse e-mail',
  'A link works once, for 24 hours. If you already used it, simply log in. Otherwise ask your system administrator to send you a new email (Reset password).':
    "Un lien fonctionne une seule fois, pendant 24 heures. Si vous l'avez déjà utilisé, connectez-vous simplement. Sinon, demandez à votre administrateur système de vous envoyer un nouvel e-mail (Réinitialiser le mot de passe).",
  'Email address confirmed': 'Adresse e-mail confirmée',
  'If the email also gave you a one-time password, log in with it. You will then choose your own password.':
    "Si l'e-mail contenait aussi un mot de passe à usage unique, connectez-vous avec celui-ci. Vous choisirez ensuite votre propre mot de passe.",
  // features/contributions/AdjustAmountDialog.jsx
  'Adjust the amount owed': 'Ajuster le montant dû',
  Adjust: 'Ajuster',
  'New amount due': 'Nouveau montant dû',
  'Now {amountDue}; {confirmedPaid} already confirmed.': 'Actuellement {amountDue} ; {confirmedPaid} déjà confirmés.',
  'the new amount': 'le nouveau montant',
  Reason: 'Motif',
  'Kept in the adjustment history with the old and new amounts.':
    "Conservé dans l'historique des ajustements avec l'ancien et le nouveau montant.",
  'Give the reason for the change.': 'Indiquez le motif du changement.',
  'Use at most 500 characters.': 'Utilisez au plus 500 caractères.',
  // features/contributions/ConfirmPaymentDialog.jsx
  'Confirm this payment?': 'Confirmer ce paiement ?',
  'Confirm payment': 'Confirmer le paiement',
  '{amount} by {method}, reference {reference}. Once confirmed it counts towards the balance, and it cannot be undone.':
    '{amount} par {method}, référence {reference}. Une fois confirmé, il compte dans le solde et ne peut plus être annulé.',
  'Provider reference': 'Référence du prestataire',
  'The mobile-money or bank reference that proves the money arrived.':
    "La référence Mobile Money ou bancaire qui prouve que l'argent est arrivé.",
  'Enter the provider reference.': 'Saisissez la référence du prestataire.',
  'Use at most 100 characters.': 'Utilisez au plus 100 caractères.',
  // features/contributions/ContributionFlags.jsx
  'May enrol': "Peut s'inscrire",
  'Cannot enrol yet': "Ne peut pas encore s'inscrire",
  'May collect inputs': 'Peut retirer les intrants',
  'Cannot collect yet': 'Ne peut pas encore retirer',
  // features/contributions/ContributionPage.jsx
  'Payment of {amount} recorded; it counts once confirmed':
    'Paiement de {amount} enregistré ; il compte une fois confirmé',
  'Already received: the original payment was kept, nothing was added':
    "Déjà reçu : le paiement d'origine a été conservé, rien n'a été ajouté",
  'Amount due changed to {amountDue}': 'Montant dû changé à {amountDue}',
  'Loading the contribution': 'Chargement de la cotisation',
  '← Contributions': '← Cotisations',
  '← My contributions': '← Mes cotisations',
  'Amount due': 'Montant dû',
  'Paid (confirmed)': 'Payé (confirmé)',
  Pending: 'En attente',
  Outstanding: 'Reste à payer',
  Paid: 'Payé',
  Requested: 'Demandé',
  'Transaction reference': 'Référence de la transaction',
  Amount: 'Montant',
  Method: 'Moyen de paiement',
  Status: 'Statut',
  'Provider ref.': 'Réf. du prestataire',
  'Waiting for confirmation': 'En attente de confirmation',
  Actions: 'Actions',
  'Confirm {transactionReference}': 'Confirmer {transactionReference}',
  Confirm: 'Confirmer',
  'Mark {transactionReference} failed': 'Marquer {transactionReference} comme échoué',
  'Mark failed': 'Marquer comme échoué',
  '{membershipNumber} · input contribution': '{membershipNumber} · cotisation pour les intrants',
  'Adjust amount': 'Ajuster le montant',
  'Record payment': 'Enregistrer un paiement',
  Balance: 'Solde',
  Payments: 'Paiements',
  'No payments recorded yet.': 'Aucun paiement enregistré.',
  'Adjustment history': 'Historique des ajustements',
  'The amount has never been adjusted.': "Le montant n'a jamais été ajusté.",
  'Payment confirmed; the balance is updated': 'Paiement confirmé ; le solde est à jour',
  'Mark this payment as failed?': 'Marquer ce paiement comme échoué ?',
  '{amount}, reference {transactionReference}. A failed payment never counts and cannot be confirmed later.':
    '{amount}, référence {transactionReference}. Un paiement échoué ne compte jamais et ne peut plus être confirmé.',
  'Payment marked as failed': 'Paiement marqué comme échoué',
  // features/contributions/ContributionsListPage.jsx
  'Contribution of {farmerName} for {seasonName} created': 'Cotisation de {farmerName} pour {seasonName} créée',
  Contributions: 'Cotisations',
  "What each farmer owes for a season's inputs, what is paid, and what that allows.":
    "Ce que chaque agriculteur doit pour les intrants d'une saison, ce qui est payé et ce que cela permet.",
  'New contribution': 'Nouvelle cotisation',
  'No contributions match these filters.': 'Aucune cotisation ne correspond à ces filtres.',
  'No contributions recorded yet.': 'Aucune cotisation enregistrée.',
  // features/contributions/ContributionsTable.jsx
  Farmer: 'Agriculteur',
  Season: 'Saison',
  Due: 'Dû',
  Allows: 'Permet',
  // features/contributions/FarmerPicker.jsx
  'Change {label}': 'Changer {label}',
  Change: 'Changer',
  'Name or membership number': 'Nom ou numéro de membre',
  'Farmers matching {term}': 'Agriculteurs correspondant à {term}',
  'Searching…': 'Recherche…',
  'No farmer found.': 'Aucun agriculteur trouvé.',
  // features/contributions/MyContributionsPage.jsx
  'My contributions': 'Mes cotisations',
  "Paying at least 30% of a season's contribution lets you enrol; paying 100% lets you collect inputs.":
    "Payer au moins 30 % de la cotisation d'une saison vous permet de vous inscrire ; payer 100 % vous permet de retirer les intrants.",
  'No contribution has been recorded for you yet. The Finance office records it each season.':
    "Aucune cotisation n'est encore enregistrée pour vous. Le service des finances l'enregistre à chaque saison.",
  // features/contributions/NewContributionDialog.jsx
  Create: 'Créer',
  'Find and choose the farmer.': "Trouvez et choisissez l'agriculteur.",
  'Choose a season.': 'Choisissez une saison.',
  'Choose a season…': 'Choisir une saison…',
  'Seed, fertiliser and other inputs for the season.': 'Semences, engrais et autres intrants pour la saison.',
  'the amount due': 'le montant dû',
  // features/contributions/PaymentStatusBadge.jsx
  Confirmed: 'Confirmé',
  // features/contributions/RecordPaymentDialog.jsx
  'No answer came back, so the payment may or may not have been recorded. Press Retry: it sends the same transaction reference, so the payment can never be recorded twice.':
    "Aucune réponse n'est arrivée : le paiement a peut-être été enregistré, ou non. Appuyez sur Réessayer : la même référence de transaction est envoyée, le paiement ne peut donc jamais être enregistré deux fois.",
  'This payment was already sent once with these details. To record a different amount or method, close this dialog and start a new payment.':
    'Ce paiement a déjà été envoyé une fois avec ces informations. Pour enregistrer un autre montant ou un autre moyen, fermez cette fenêtre et commencez un nouveau paiement.',
  'Record a payment': 'Enregistrer un paiement',
  Retry: 'Réessayer',
  '{farmerName}, {seasonName}: {outstanding} outstanding, of which {pending} is waiting for confirmation.':
    '{farmerName}, {seasonName} : {outstanding} restant à payer, dont {pending} en attente de confirmation.',
  'the amount': 'le montant',
  'Choose how it was paid.': 'Choisissez le moyen de paiement.',
  'Choose…': 'Choisir…',
  'Transaction reference {reference}. It counts only after confirmation.':
    "Référence de la transaction {reference}. Il ne compte qu'après confirmation.",
  // features/contributions/contributionFields.js
  'Enter {label}.': 'Saisissez {label}.',
  'Enter at least 0.01, with at most 10 digits before the point and 2 after.':
    'Saisissez au moins 0.01, avec au plus 10 chiffres avant le point et 2 après.',
  'Mobile money': 'Mobile Money',
  'Bank transfer': 'Virement bancaire',
  // features/dashboard/DashboardCard.jsx
  'Loading {title}': 'Chargement : {title}',
  // features/dashboard/FarmerDashboard.jsx
  'My profile': 'Mon profil',
  'Open my profile': 'Ouvrir mon profil',
  'No season has been created yet.': "Aucune saison n'a encore été créée.",
  '{startsOn} – {endsOn} · inputs distributed {distributionDate}':
    '{startsOn} – {endsOn} · distribution des intrants le {distributionDate}',
  'See the offerings you can enrol in →': 'Voir les offres où vous pouvez vous inscrire →',
  'Enrolment is closed for now.': 'Les inscriptions sont fermées pour le moment.',
  'My balance': 'Mon solde',
  'Open my contributions': 'Ouvrir mes cotisations',
  'No contribution has been set for you yet.': "Aucune cotisation n'a encore été fixée pour vous.",
  '{seasonName}: {paidPercent}% paid': '{seasonName} : {paidPercent} % payé',
  'My enrolments': 'Mes inscriptions',
  'Open my enrolments': 'Ouvrir mes inscriptions',
  'You are not enrolled in any programme.': "Vous n'êtes inscrit à aucun programme.",
  'Latest results': 'Derniers résultats',
  'Open my results': 'Ouvrir mes résultats',
  'No result has been published for you yet.': "Aucun résultat n'a encore été publié pour vous.",
  'Grade {grade}': 'Grade {grade}',
  '{finalScore} points': '{finalScore} points',
  'My permits': 'Mes permis',
  'Open my permits': 'Ouvrir mes permis',
  'You have no collection permit yet.': "Vous n'avez pas encore de permis de retrait.",
  'Collect {distributionDate}': 'Retrait le {distributionDate}',
  // features/dashboard/OpenSeasonsCard.jsx
  'Enrolment windows': "Périodes d'inscription",
  'Search open seasons': 'Rechercher les saisons ouvertes',
  'Season name': 'Nom de la saison',
  'Search a season…': 'Rechercher une saison…',
  Search: 'Rechercher',
  '{count} open season matches “{name}”': '{count} saison ouverte correspond à « {name} »',
  '{count} open seasons match “{name}”': '{count} saisons ouvertes correspondent à « {name} »',
  '{count} season has an open enrolment window': "{count} saison a une période d'inscription ouverte",
  '{count} seasons have an open enrolment window': "{count} saisons ont une période d'inscription ouverte",
  'No open season matches this search.': 'Aucune saison ouverte ne correspond à cette recherche.',
  'No enrolment window is open.': "Aucune période d'inscription n'est ouverte.",
  'Enrolment open': 'Inscriptions ouvertes',
  'See all {count} →': 'Tout voir ({count}) →',
  'Open seasons →': 'Ouvrir les saisons →',
  // features/dashboard/StaffDashboards.jsx
  'A role request waits for your decision.': 'Une demande de rôle attend votre décision.',
  '{count} role requests wait for your decision.': '{count} demandes de rôle attendent votre décision.',
  'Open role requests': 'Ouvrir les demandes de rôle',
  'Only the {limit} newest of {total} offerings are checked.':
    'Seules les {limit} offres les plus récentes sur {total} sont vérifiées.',
  'My offerings': 'Mes offres',
  'Open my offerings': 'Ouvrir mes offres',
  'No offering is assigned to you.': 'Aucune offre ne vous est attribuée.',
  enrolled: 'inscrits',
  'Results still in draft': 'Résultats encore en brouillon',
  'draft results to finish and submit': 'résultats en brouillon à terminer et à soumettre',
  'No draft results: every result is submitted.': 'Aucun brouillon : tous les résultats sont soumis.',
  'Open an offering to enter scores and submit.': 'Ouvrez une offre pour saisir les notes et les soumettre.',
  'Collection permits': 'Permis de retrait',
  'Verify a permit': 'Vérifier un permis',
  'At input distribution, check a farmer’s permit number before handing over inputs.':
    "Lors de la distribution des intrants, vérifiez le numéro du permis de l'agriculteur avant de remettre les intrants.",
  'Waiting for your approval': 'En attente de votre approbation',
  'submitted results to approve or return': 'résultats soumis à approuver ou à renvoyer',
  'Nothing is waiting for approval.': "Rien n'attend d'approbation.",
  "Open an offering's results to approve or return them.":
    "Ouvrez les résultats d'une offre pour les approuver ou les renvoyer.",
  'Grades in your district': 'Grades dans votre district',
  'Open the report': 'Ouvrir le rapport',
  'Published results': 'Résultats publiés',
  'Not yet published': 'Pas encore publiés',
  'Average final score': 'Note finale moyenne',
  Farmers: 'Agriculteurs',
  '{cooperatives} cooperatives': '{cooperatives} coopératives',
  Active: 'Actif',
  Suspended: 'Suspendu',
  Withdrawn: 'Retiré',
  Retired: 'Définitivement sorti',
  'Offering capacity': 'Capacité des offres',
  'Capacity used': 'Capacité utilisée',
  Enrolled: 'Inscrit',
  'of {maxParticipants} places': 'sur {maxParticipants} places',
  'Full offerings': 'Offres complètes',
  'of {offerings}': 'sur {offerings}',
  'Outstanding (RWF)': 'Reste à payer (RWF)',
  Collected: 'Collecté',
  'Pending payments (RWF)': 'Paiements en attente (RWF)',
  'not counted as paid yet': 'pas encore comptés comme payés',
  'Outstanding per season': 'Reste à payer par saison',
  'No contribution has been set yet.': "Aucune cotisation n'a encore été fixée.",
  '{collectedPercent} collected': '{collectedPercent} collectés',
  'Latest contributions': 'Dernières cotisations',
  'Open contributions': 'Ouvrir les cotisations',
  'outstanding · {paidPercent}% paid': 'reste à payer · {paidPercent} % payé',
  Accounts: 'Comptes',
  'Open users': 'Ouvrir les utilisateurs',
  'accounts in total': 'comptes au total',
  'There are no accounts.': "Il n'y a aucun compte.",
  '{role} · created {date}': '{role} · créé le {date}',
  'Latest audit events': "Derniers événements d'audit",
  'Open the audit log': "Ouvrir le journal d'audit",
  unknown: 'inconnu',
  // features/enrolment/CancelEnrolmentDialog.jsx
  'Cancel this enrolment?': 'Annuler cette inscription ?',
  'Keep enrolment': "Garder l'inscription",
  'Cancel enrolment': "Annuler l'inscription",
  '{farmer} will leave {programme} ({season}), and the place goes back to the offering.':
    "{farmer} quittera {programme} ({season}), et la place revient à l'offre.",
  'Reason (optional)': 'Motif (facultatif)',
  "At most 500 characters. Kept in the enrolment's record.":
    "Au plus 500 caractères. Conservé dans la fiche de l'inscription.",
  'Give the reason for cancelling.': "Indiquez le motif de l'annulation.",
  // features/enrolment/EligibilityChecklist.jsx
  Eligibility: "Conditions d'inscription",
  'Not known yet: ': 'Pas encore connu : ',
  'Yes: ': 'Oui : ',
  'No: ': 'Non : ',
  // features/enrolment/EnrolmentPage.jsx
  'Loading the enrolment': "Chargement de l'inscription",
  '← Offering enrolments': "← Inscriptions de l'offre",
  '← My enrolments': '← Mes inscriptions',
  'Membership number': 'Numéro de membre',
  'Crop programme': 'Programme de culture',
  Hectares: 'Hectares',
  '{hectares} ha': '{hectares} ha',
  Cancelled: 'Annulé',
  'Enrolment of {farmerName}': 'Inscription de {farmerName}',
  'Get permit': 'Obtenir le permis',
  // features/enrolment/MyEnrolmentsPage.jsx
  Programme: 'Programme',
  'Reason: {cancellationReason}': 'Motif : {cancellationReason}',
  'Get the permit for {programmeName}': 'Obtenir le permis pour {programmeName}',
  'Cancel {programmeName}': 'Annuler {programmeName}',
  'The crop programmes you are enrolled in, season by season.':
    'Les programmes de culture où vous êtes inscrit, saison par saison.',
  All: 'Tous',
  'No enrolments match these filters.': 'Aucune inscription ne correspond à ces filtres.',
  'You have not enrolled in any programme yet.': 'Vous ne vous êtes encore inscrit à aucun programme.',
  // features/enrolment/OfferingCard.jsx
  '{seasonName} · {hectaresPerParticipant} ha · Field Officer {fieldOfficerUsername}':
    '{seasonName} · {hectaresPerParticipant} ha · Agent de terrain {fieldOfficerUsername}',
  '{met} of {total} met': '{met} sur {total} remplies',
  Full: 'Complet',
  'See my enrolments': 'Voir mes inscriptions',
  Enrol: "S'inscrire",
  'The checklist is a guide; the system decides when you enrol.':
    "Cette liste est indicative ; le système décide au moment de l'inscription.",
  // features/enrolment/OfferingEnrolmentsTab.jsx
  'Membership no.': 'N° de membre',
  Scores: 'Notes',
  'Scores of {farmerName}': 'Notes de {farmerName}',
  'Cancel the enrolment of {farmerName}': "Annuler l'inscription de {farmerName}",
  'Enrolled farmers': 'Agriculteurs inscrits',
  'No farmer has enrolled yet.': "Aucun agriculteur ne s'est encore inscrit.",
  'No cancelled enrolments.': 'Aucune inscription annulée.',
  // features/enrolment/OfferingsForMePage.jsx
  'Enrolled in {programmeName}, {seasonName} ({hectares} ha)':
    'Inscrit à {programmeName}, {seasonName} ({hectares} ha)',
  'Offerings for me': 'Offres pour moi',
  'Crop programmes offered in your district. Check what you need, then enrol.':
    "Programmes de culture proposés dans votre district. Vérifiez ce qu'il vous faut, puis inscrivez-vous.",
  'No offerings in your district for this season.': 'Aucune offre dans votre district pour cette saison.',
  'No offerings in your district yet.': 'Aucune offre dans votre district pour le moment.',
  'Checking the offerings for you': 'Vérification des offres pour vous',
  'Ordered by how many requirements you meet: those you can enrol in come first.':
    'Classées selon le nombre de conditions remplies : celles où vous pouvez vous inscrire viennent en premier.',
  'Enrol in {programmeName}, {seasonName}?': "S'inscrire à {programmeName}, {seasonName} ?",
  'You will farm {land} under this programme, with Field Officer {officer}. You can cancel while the enrolment window is open.':
    "Vous cultiverez {land} dans ce programme, avec l'agent de terrain {officer}. Vous pouvez annuler tant que la période d'inscription est ouverte.",
  // features/enrolment/eligibility.js
  'Checking…': 'Vérification…',
  'Enrolment window open': "Période d'inscription ouverte",
  'Enrolment for {name} is open.': 'Les inscriptions pour {name} sont ouvertes.',
  'Enrolment for {name} is closed.': 'Les inscriptions pour {name} sont fermées.',
  'Your status is Active': 'Votre statut est Actif',
  'You are Active.': 'Vous êtes actif.',
  'Your status is {status}.': 'Votre statut est {status}.',
  'At least 30% of the contribution paid': 'Au moins 30 % de la cotisation payés',
  'No input contribution is recorded for you in {seasonName}.':
    "Aucune cotisation pour les intrants n'est enregistrée pour vous en {seasonName}.",
  'You have paid {paidPercent}% of the {seasonName} contribution.':
    'Vous avez payé {paidPercent} % de la cotisation de {seasonName}.',
  'Prerequisite trainings completed': 'Formations préalables terminées',
  'All prerequisite trainings completed.': 'Toutes les formations préalables sont terminées.',
  'Still needed: {trainings}.': 'Encore nécessaires : {trainings}.',
  'Places left': 'Places restantes',
  '{remainingPlaces} of {maxParticipants} places left.': '{remainingPlaces} places restantes sur {maxParticipants}.',
  'This offering is full.': 'Cette offre est complète.',
  // features/enrolment/useCancelEnrolment.js
  'Enrolment in {programmeName} ({seasonName}) cancelled': 'Inscription à {programmeName} ({seasonName}) annulée',
  // features/errors/ForbiddenPage.jsx
  'Not available to you': 'Page non autorisée',
  'Your role does not include access to this page. If you need it for your work, ask the system administrator.':
    "Votre rôle ne donne pas accès à cette page. Si vous en avez besoin pour votre travail, demandez à l'administrateur système.",
  'Back to the dashboard': 'Retour au tableau de bord',
  // features/errors/NotFoundPage.jsx
  'Page not found': 'Page introuvable',
  'The address you opened does not exist in ACMS.': "L'adresse ouverte n'existe pas dans ACMS.",
  'Back to the start page': "Retour à l'accueil",
  // features/errors/PageError.jsx
  Error: 'Erreur',
  'Something went wrong': "Une erreur s'est produite",
  'This page stopped because of an unexpected error. Reload it to try again. If it happens again, tell the system administrator what you were doing.':
    "Cette page s'est arrêtée à cause d'une erreur inattendue. Rechargez-la pour réessayer. Si cela se reproduit, dites à l'administrateur système ce que vous étiez en train de faire.",
  'Reload the page': 'Recharger la page',
  'Technical details': 'Détails techniques',
  // features/farmers/ChangeStatusDialog.jsx
  'Change the status of {fullName}': 'Changer le statut de {fullName}',
  'Retire farmer': 'Sortie définitive',
  'Change status': 'Changer le statut',
  'Current status: {status}': 'Statut actuel : {status}',
  'New status': 'Nouveau statut',
  'Choose a status…': 'Choisir un statut…',
  'Retirement is final. Once {fullName} is retired, the status can never be changed again.':
    'La sortie est définitive. Une fois {fullName} définitivement sorti, son statut ne peut plus jamais changer.',
  // features/farmers/EditFarmerDialog.jsx
  'Edit {fullName}': 'Modifier {fullName}',
  'Phone number (optional)': 'Numéro de téléphone (facultatif)',
  'The national ID and the cooperative cannot be changed after registration.':
    "La carte d'identité et la coopérative ne peuvent plus être changées après l'enregistrement.",
  // features/farmers/FarmerDetailPage.jsx
  Trainings: 'Formations',
  'Missing prerequisites': 'Formations manquantes',
  Results: 'Résultats',
  'Loading the farmer': "Chargement de l'agriculteur",
  '← Farmers': '← Agriculteurs',
  // features/farmers/FarmerDetailsCard.jsx
  'National ID': "Carte d'identité nationale",
  'Phone number': 'Numéro de téléphone',
  Cooperative: 'Coopérative',
  'Farmer details': "Informations de l'agriculteur",
  // features/farmers/FarmerDetailsTab.jsx
  'Farmer details saved': "Informations de l'agriculteur enregistrées",
  Edit: 'Modifier',
  // features/farmers/FarmerResultsTab.jsx
  Draft: 'Brouillon',
  Submitted: 'Soumis',
  Published: 'Publié',
  'Season results': 'Résultats par saison',
  'Final score': 'Note finale',
  Grade: 'Grade',
  'No results you can see for this farmer yet.': 'Aucun résultat visible pour cet agriculteur.',
  // features/farmers/FarmerStatusTab.jsx
  'Status changed to {status}': 'Statut changé en {status}',
  "Can be changed to: {statuses}. Only the Union Registrar changes a farmer's status.":
    "Peut devenir : {statuses}. Seul le registraire de l'Union change le statut d'un agriculteur.",
  // features/farmers/FarmerTrainingsTab.jsx
  '{trainingName} recorded': '{trainingName} enregistrée',
  'Completed trainings': 'Formations terminées',
  'Record training': 'Enregistrer une formation',
  // features/farmers/FarmersListPage.jsx
  Name: 'Nom',
  Registered: 'Enregistré',
  "Search the Union's registered farmers.": "Recherchez les agriculteurs enregistrés de l'Union.",
  'Register farmer': 'Enregistrer un agriculteur',
  'Search farmers': 'Rechercher des agriculteurs',
  'Choose a district first.': "Choisissez d'abord un district.",
  'All cooperatives': 'Toutes les coopératives',
  'All statuses': 'Tous les statuts',
  Clear: 'Effacer',
  'No farmers match this search.': 'Aucun agriculteur ne correspond à cette recherche.',
  'No farmers registered yet.': 'Aucun agriculteur enregistré.',
  // features/farmers/MissingPrerequisitesTab.jsx
  'Missing prerequisite trainings': 'Formations préalables manquantes',
  'Programmes of {districtName} district': 'Programmes du district de {districtName}',
  'Choose a programme…': 'Choisir un programme…',
  'Checking the trainings': 'Vérification des formations',
  'None missing: {fullName} has completed every prerequisite training of {programmeName}.':
    'Rien ne manque : {fullName} a terminé toutes les formations préalables de {programmeName}.',
  '{fullName} still needs this training to enrol in {programmeName}:':
    "Il manque encore cette formation à {fullName} pour s'inscrire à {programmeName} :",
  '{fullName} still needs these trainings to enrol in {programmeName}:':
    "Il manque encore ces formations à {fullName} pour s'inscrire à {programmeName} :",
  'Missing trainings': 'Formations manquantes',
  // features/farmers/MyProfilePage.jsx
  'Your membership record with the Rwanda Cooperative Union.':
    "Votre fiche de membre à l'Union des coopératives du Rwanda.",
  'Loading your profile': 'Chargement de votre profil',
  'My completed trainings': 'Mes formations terminées',
  'If any of these details are wrong, ask the Union Registrar to correct them.':
    "Si une de ces informations est fausse, demandez au registraire de l'Union de la corriger.",
  // features/farmers/RecordTrainingDialog.jsx
  'Record a completed training': 'Enregistrer une formation terminée',
  Record: 'Enregistrer',
  Training: 'Formation',
  'Choose a training.': 'Choisissez une formation.',
  'Choose a training…': 'Choisir une formation…',
  'Completed on': 'Terminée le',
  'Enter the completion date.': 'Saisissez la date de fin.',
  'The completion date cannot be in the future.': 'La date de fin ne peut pas être dans le futur.',
  // features/farmers/RegisterFarmerPage.jsx
  '16 digits': '16 chiffres',
  '{fullName} registered with membership number {membershipNumber}':
    '{fullName} enregistré avec le numéro de membre {membershipNumber}',
  'The membership number is created by the system when you save.':
    "Le numéro de membre est créé par le système à l'enregistrement.",
  'This district has no cooperatives yet (Reference data).':
    "Ce district n'a pas encore de coopérative (Données de référence).",
  'Choose a cooperative.': 'Choisissez une coopérative.',
  'Choose a cooperative…': 'Choisir une coopérative…',
  // features/farmers/TrainingRecordsTable.jsx
  'No completed trainings recorded yet.': 'Aucune formation terminée enregistrée.',
  // features/farmers/farmerRules.js
  'Enter the full name.': 'Saisissez le nom complet.',
  'Enter the national ID.': "Saisissez le numéro de la carte d'identité.",
  'The national ID has exactly 16 digits.': "Le numéro de la carte d'identité a exactement 16 chiffres.",
  'Use 9 to 15 digits, optionally starting with +.': 'Utilisez 9 à 15 chiffres, avec un + au début si besoin.',
  // features/farmers/farmerStatus.js
  'May enrol in programmes and receive collection permits when the other conditions are met.':
    "Peut s'inscrire aux programmes et recevoir des permis de retrait si les autres conditions sont remplies.",
  'May not enrol or receive a collection permit while suspended.':
    "Ne peut ni s'inscrire ni recevoir de permis de retrait tant qu'il est suspendu.",
  'Has left the Union; may not enrol or receive a collection permit. Can be reactivated.':
    "A quitté l'Union ; ne peut ni s'inscrire ni recevoir de permis de retrait. Peut être réactivé.",
  'Final: the status can no longer be changed.': 'Définitif : le statut ne peut plus être changé.',
  // features/home/HomePage.jsx
  'Your farm, this season': 'Votre ferme, cette saison',
  'Find an offering': 'Trouver une offre',
  'Your fields, from seed to score': 'Vos champs, de la semence à la note',
  'My assigned offerings': 'Les offres qui me sont attribuées',
  'Good results start with a careful check': 'Les bons résultats commencent par une vérification attentive',
  'Review offerings': 'Examiner les offres',
  'See the grades': 'Voir les grades',
  'Register a farmer': 'Enregistrer un agriculteur',
  'Plan the seasons': 'Planifier les saisons',
  'Every contribution, accounted for': 'Chaque cotisation est comptée',
  'See what is owed': 'Voir ce qui reste dû',
  'The right access for the right people': 'Le bon accès pour les bonnes personnes',
  'Read the audit log': "Lire le journal d'audit",
  Dashboard: 'Tableau de bord',
  'Welcome, {username} · {role}': 'Bienvenue, {username} · {role}',
  'The menu shows what your role can open.': 'Le menu montre ce que votre rôle peut ouvrir.',
  // features/inspections/InspectionDialog.jsx
  'Edit {name}': 'Modifier {name}',
  'Add an inspection': 'Ajouter une inspection',
  Add: 'Ajouter',
  'Soil and land preparation': 'Préparation du sol et du terrain',
  'Enter a name.': 'Saisissez un nom.',
  'Maximum score': 'Note maximale',
  'Enter the maximum score.': 'Saisissez la note maximale.',
  'Enter at least 0.01, with at most 4 digits before the point and 2 after.':
    'Saisissez au moins 0.01, avec au plus 4 chiffres avant le point et 2 après.',
  'Weight (%)': 'Poids (%)',
  '{freeWeight}% of the 100% is still free.': '{freeWeight} % sur 100 % sont encore libres.',
  'Enter the weight.': 'Saisissez le poids.',
  'Enter a percentage from 0.01 to 100, with at most 2 decimals.':
    'Saisissez un pourcentage de 0.01 à 100, avec au plus 2 décimales.',
  // features/inspections/OfferingInspectionsTab.jsx
  'Results of this offering have been submitted, so its inspections can no longer change (they decide the scores).':
    'Des résultats de cette offre ont été soumis : ses inspections ne peuvent donc plus changer (elles déterminent les notes).',
  'Inspection {name} saved': 'Inspection {name} enregistrée',
  'Inspection {name} deleted': 'Inspection {name} supprimée',
  Inspection: 'Inspection',
  Weight: 'Poids',
  'Delete {name}': 'Supprimer {name}',
  Delete: 'Supprimer',
  'Weights total {total} of 100%': 'Total des poids : {total} sur 100 %',
  Complete: 'Complet',
  'Not complete': 'Incomplet',
  Frozen: 'Figé',
  'Add inspection': 'Ajouter une inspection',
  Inspections: 'Inspections',
  'No inspections defined yet.': 'Aucune inspection définie.',
  'Delete {name}?': 'Supprimer {name} ?',
  'The inspection is removed from this offering. Its weight becomes free again.':
    "L'inspection est retirée de cette offre. Son poids redevient libre.",
  // features/offerings/EditOfferingDialog.jsx
  '{fieldOfficerUsername} (no longer available)': "{fieldOfficerUsername} (n'est plus disponible)",
  'Edit {programmeName}, {seasonName}': 'Modifier {programmeName}, {seasonName}',
  'Loading the Field Officers': 'Chargement des agents de terrain',
  'Field Officer': 'Agent de terrain',
  'Enabled Field Officers of {districtName}.': 'Agents de terrain actifs de {districtName}.',
  'Choose a Field Officer.': 'Choisissez un agent de terrain.',
  'Hectares per participant': 'Hectares par participant',
  'Cannot change: {enrolledCount} farmer(s) already enrolled with this land size.':
    'Modification impossible : {enrolledCount} agriculteur(s) déjà inscrit(s) avec cette superficie.',
  'Maximum participants': 'Nombre maximal de participants',
  '{enrolledCount} already enrolled: the maximum cannot go below that.':
    '{enrolledCount} déjà inscrits : le maximum ne peut pas être inférieur.',
  // features/offerings/MyOfferingsPage.jsx
  'The offerings you are the Field Officer for: you inspect and score their farmers.':
    "Les offres dont vous êtes l'agent de terrain : vous inspectez et notez leurs agriculteurs.",
  'You are not assigned to any offering yet.': 'Aucune offre ne vous est encore attribuée.',
  // features/offerings/NewOfferingPage.jsx
  '{programmeName} offered in {seasonName}': '{programmeName} proposé en {seasonName}',
  '← Offerings': '← Offres',
  'New offering': 'Nouvelle offre',
  'Offer a crop programme in a season, with its Field Officer.':
    'Proposez un programme de culture dans une saison, avec son agent de terrain.',
  'This district has no crop programmes yet (Reference data).':
    "Ce district n'a pas encore de programme de culture (Données de référence).",
  'Choose a crop programme.': 'Choisissez un programme de culture.',
  'This district has no enabled Field Officer. Ask the administrator to create one.':
    "Ce district n'a pas d'agent de terrain actif. Demandez à l'administrateur d'en créer un.",
  'Enabled Field Officers of the chosen district.': 'Agents de terrain actifs du district choisi.',
  'Choose a Field Officer…': 'Choisir un agent de terrain…',
  '{name} allows at most {maxLandHectares} ha per farmer.':
    '{name} permet au plus {maxLandHectares} ha par agriculteur.',
  'Set by the seed and fertiliser stock available.': "Fixé selon le stock de semences et d'engrais disponible.",
  'Create offering': "Créer l'offre",
  // features/offerings/OfferingOverviewTab.jsx
  '{hectaresPerParticipant} ha': '{hectaresPerParticipant} ha',
  'Enrolled / maximum': 'Inscrits / maximum',
  // features/offerings/OfferingPage.jsx
  Overview: 'Aperçu',
  Enrolments: 'Inscriptions',
  'Offering saved': 'Offre enregistrée',
  'Loading the offering': "Chargement de l'offre",
  '{districtName} district': 'District de {districtName}',
  Offering: 'Offre',
  // features/offerings/OfferingsListPage.jsx
  Offerings: 'Offres',
  'Crop programmes offered in each season, with their Field Officer and places.':
    'Programmes de culture proposés à chaque saison, avec leur agent de terrain et leurs places.',
  'All programmes': 'Tous les programmes',
  'No offerings match these filters.': 'Aucune offre ne correspond à ces filtres.',
  'No offerings yet.': 'Aucune offre pour le moment.',
  // features/offerings/OfferingsTable.jsx
  'Programme offerings': 'Offres de programmes',
  'Ha per farmer': 'Ha par agriculteur',
  'Enrolled / max': 'Inscrits / max',
  // features/offerings/SeasonFilter.jsx
  'All seasons': 'Toutes les saisons',
  // features/offerings/offeringRules.js
  'Enter the hectares per participant.': 'Saisissez les hectares par participant.',
  'Enter the maximum number of participants.': 'Saisissez le nombre maximal de participants.',
  'Enter a whole number from 1 to 100,000.': 'Saisissez un nombre entier de 1 à 100 000.',
  // features/permits/GetPermitDialog.jsx
  'Collection permit: {programmeName}, {seasonName}': 'Permis de retrait : {programmeName}, {seasonName}',
  'Asking for the permit': 'Demande du permis',
  'Your permit has been issued. Show this number at the store on the distribution day.':
    'Votre permis est délivré. Montrez ce numéro au magasin le jour de la distribution.',
  'You already have this permit for this enrolment. It is the same number as before.':
    "Vous avez déjà ce permis pour cette inscription. C'est le même numéro qu'avant.",
  'See and print my permits': 'Voir et imprimer mes permis',
  // features/permits/MyPermitsPage.jsx
  'Show the permit number at the store on the distribution day.':
    'Montrez le numéro du permis au magasin le jour de la distribution.',
  Print: 'Imprimer',
  'Loading your permits': 'Chargement de vos permis',
  'No permits yet. Get one from My enrolments once your contribution is fully paid.':
    'Pas encore de permis. Demandez-en un dans Mes inscriptions quand votre cotisation est entièrement payée.',
  // features/permits/PermitAttemptsPage.jsx
  Issued: 'Délivré',
  'Already issued': 'Déjà délivré',
  Refused: 'Refusé',
  'Permit attempts': 'Demandes de permis',
  'Every request for a collection permit, issued or refused.':
    'Chaque demande de permis de retrait, délivrée ou refusée.',
  'Enrolment number': "Numéro d'inscription",
  Filter: 'Filtrer',
  'All outcomes': 'Tous les résultats',
  Enrolment: 'Inscription',
  'No permit attempts match these filters.': 'Aucune demande de permis ne correspond à ces filtres.',
  // features/permits/PermitCard.jsx
  'Permit {permitNumber}': 'Permis {permitNumber}',
  'Collection permit': 'Permis de retrait',
  'Distribution day': 'Jour de distribution',
  // features/permits/VerifyPermitPage.jsx
  "Type the number printed on the farmer's permit.": "Saisissez le numéro imprimé sur le permis de l'agriculteur.",
  'Permit number': 'Numéro du permis',
  Check: 'Vérifier',
  'Verification result': 'Résultat de la vérification',
  'No permit has the number {notFound}.': 'Aucun permis ne porte le numéro {notFound}.',
  Problems: 'Problèmes',
  // features/permits/permitNumber.js
  'Enter the permit number.': 'Saisissez le numéro du permis.',
  'Permit numbers never contain I, L, O, 0 or 1, as they are easy to confuse. Check the number on the permit again.':
    'Les numéros de permis ne contiennent jamais I, L, O, 0 ni 1, faciles à confondre. Vérifiez de nouveau le numéro sur le permis.',
  'A permit number looks like CP-ABCD-EFGH-JKMN: CP, then three groups of four letters or digits.':
    'Un numéro de permis ressemble à CP-ABCD-EFGH-JKMN : CP, puis trois groupes de quatre lettres ou chiffres.',
  // features/reference/CooperativesTab.jsx
  'Cooperative {name} created': 'Coopérative {name} créée',
  'Cooperative renamed to {name}': 'Coopérative renommée en {name}',
  'Rename {name}': 'Renommer {name}',
  Rename: 'Renommer',
  'New cooperative': 'Nouvelle coopérative',
  Cooperatives: 'Coopératives',
  'No cooperatives yet in this district.': 'Aucune coopérative dans ce district.',
  // features/reference/DistrictFilter.jsx
  'You see your own district only.': 'Vous voyez uniquement votre district.',
  'All districts': 'Tous les districts',
  // features/reference/DistrictsTab.jsx
  "District names come from Rwanda's official list. Only correct a spelling to the official name: any other name makes the system add the official district again at its next start-up, as a separate, empty district.":
    "Les noms des districts viennent de la liste officielle du Rwanda. Corrigez seulement l'orthographe vers le nom officiel : avec tout autre nom, le système ajoute de nouveau le district officiel au prochain démarrage, comme un district séparé et vide.",
  'District renamed to {name}': 'District renommé en {name}',
  Province: 'Province',
  'All provinces': 'Toutes les provinces',
  Districts: 'Districts',
  'No districts match this filter.': 'Aucun district ne correspond à ce filtre.',
  // features/reference/GradingScalePage.jsx
  'Grading scale saved': 'Barème enregistré',
  'One band must start at 0, so that every score gets a grade.':
    'Une tranche doit commencer à 0, pour que chaque note obtienne un grade.',
  'Grading scale': 'Barème des grades',
  'How a final score (0 to 100) becomes a quality grade when results are published.':
    'Comment une note finale (0 à 100) devient un grade de qualité à la publication des résultats.',
  'Edit scale': 'Modifier le barème',
  'From score': 'À partir de',
  Description: 'Description',
  'No grading scale has been defined yet.': "Aucun barème n'est encore défini.",
  'Band {number}': 'Tranche {number}',
  'Required.': 'Obligatoire.',
  'Max 5 characters.': '5 caractères au plus.',
  'Used twice.': 'Utilisé deux fois.',
  'Description (optional)': 'Description (facultatif)',
  'Max 100 characters.': '100 caractères au plus.',
  'Remove band {number}': 'Retirer la tranche {number}',
  Remove: 'Retirer',
  'Add band': 'Ajouter une tranche',
  'Save scale': 'Enregistrer le barème',
  'Up to {max} bands. Saving replaces the whole scale.':
    "Jusqu'à {max} tranches. L'enregistrement remplace tout le barème.",
  // features/reference/NameDialog.jsx
  'Use at most {maxLength} characters.': 'Utilisez au plus {maxLength} caractères.',
  // features/reference/ProgrammeDetailPage.jsx
  'Prerequisite training added': 'Formation préalable ajoutée',
  'Prerequisite training removed': 'Formation préalable retirée',
  'Crop programme renamed to {name}': 'Programme de culture renommé en {name}',
  'Loading the crop programme': 'Chargement du programme de culture',
  '← Crop programmes': '← Programmes de culture',
  'Crop programme of {districtName} district': 'Programme de culture du district de {districtName}',
  'Prerequisite trainings': 'Formations préalables',
  'A farmer must have completed all of these trainings to enrol in this programme.':
    "Un agriculteur doit avoir terminé toutes ces formations pour s'inscrire à ce programme.",
  'Training to add': 'Formation à ajouter',
  'All trainings are already linked': 'Toutes les formations sont déjà liées',
  'Add training': 'Ajouter la formation',
  'Remove {name}': 'Retirer {name}',
  'No prerequisite trainings: any active farmer may enrol.':
    "Aucune formation préalable : tout agriculteur actif peut s'inscrire.",
  'Remove prerequisite training?': 'Retirer la formation préalable ?',
  'Farmers will no longer need {training} to enrol in {programme}.':
    "Les agriculteurs n'auront plus besoin de {training} pour s'inscrire à {programme}.",
  // features/reference/ProgrammesTab.jsx
  'Crop programme {name} created': 'Programme de culture {name} créé',
  None: 'Aucune',
  'New crop programme': 'Nouveau programme de culture',
  'Crop programmes': 'Programmes de culture',
  'No crop programmes yet in this district.': 'Aucun programme de culture dans ce district.',
  // features/reference/ReferencePage.jsx
  'Reference data': 'Données de référence',
  'Districts, cooperatives, crop programmes and trainings used across ACMS.':
    'Districts, coopératives, programmes de culture et formations utilisés dans tout ACMS.',
  // features/reference/TrainingsTab.jsx
  'Training {name} created': 'Formation {name} créée',
  'Training renamed to {name}': 'Formation renommée en {name}',
  'New training': 'Nouvelle formation',
  'No trainings yet.': 'Aucune formation pour le moment.',
  // features/reports/CapacityReport.jsx
  'No programme offerings match these filters.': 'Aucune offre de programme ne correspond à ces filtres.',
  '{cancelled} cancelled': '{cancelled} annulées',
  'Hectares enrolled': 'Hectares inscrits',
  'Enrolled and places left per offering': 'Inscrits et places restantes par offre',
  '{fieldOfficerUsername} · {capacityUsedPercent} used': '{fieldOfficerUsername} · {capacityUsedPercent} utilisés',
  'No field officer': "Pas d'agent de terrain",
  Places: 'Places',
  'offerings (newest season first)': 'offres (saison la plus récente en premier)',
  'Enrolments and capacity per offering': 'Inscriptions et capacité par offre',
  '{offerings} offerings': '{offerings} offres',
  'Field officer': 'Agent de terrain',
  Used: 'Utilisé',
  // features/reports/ContributionsReport.jsx
  'Confirmed paid': 'Paiements confirmés',
  '{v} RWF': '{v} RWF',
  'Amount due (RWF)': 'Montant dû (RWF)',
  '{contributions} contributions': '{contributions} cotisations',
  'Confirmed paid (RWF)': 'Paiements confirmés (RWF)',
  'Fully paid': 'Entièrement payées',
  '{partlyPaid} partly · {unpaid} unpaid': '{partlyPaid} en partie · {unpaid} impayées',
  'Confirmed paid and outstanding (RWF) per season and district':
    'Paiements confirmés et reste à payer (RWF) par saison et district',
  '{collectedPercent} collected · {pendingPayments} pending':
    '{collectedPercent} collectés · {pendingPayments} en attente',
  'season and district rows': 'lignes par saison et district',
  'Outstanding contributions per season and district': 'Cotisations restant à payer par saison et district',
  'Due (RWF)': 'Dû (RWF)',
  'Partly paid': 'Payées en partie',
  Unpaid: 'Impayées',
  // features/reports/FarmersReport.jsx
  'There are no cooperatives in this district.': "Il n'y a pas de coopérative dans ce district.",
  'Farmers per cooperative, by status': 'Agriculteurs par coopérative et par statut',
  Total: 'Total',
  'cooperatives with farmers': 'coopératives avec des agriculteurs',
  'Farmers per cooperative': 'Agriculteurs par coopérative',
  // features/reports/GradesReport.jsx
  'Published results per grade': 'Résultats publiés par grade',
  'No results are published yet, so there is no grade distribution to show.':
    "Aucun résultat n'est encore publié : il n'y a pas de répartition des grades à montrer.",
  'Grade distribution per offering': 'Répartition des grades par offre',
  'Active enrolments': 'Inscriptions actives',
  'Average score': 'Note moyenne',
  // features/reports/ReportCharts.jsx
  Legend: 'Légende',
  Share: 'Part',
  'Shares: {shares}': 'Parts : {shares}',
  // features/reports/ReportView.jsx
  'District: {name}': 'District : {name}',
  'all districts': 'tous les districts',
  'Season: {name}': 'Saison : {name}',
  'all seasons': 'toutes les saisons',
  'Preparing the report': 'Préparation du rapport',
  'Generated {generatedAt}': 'Généré le {generatedAt}',
  'Only the offerings assigned to you are counted.': 'Seules les offres qui vous sont attribuées sont comptées.',
  'How this report is calculated': 'Comment ce rapport est calculé',
  // features/reports/ReportsPage.jsx
  'Loading reports': 'Chargement des rapports',
  Reports: 'Rapports',
  "Management reports, calculated the same way for every district from today's data.":
    'Rapports de gestion, calculés de la même façon pour chaque district à partir des données du jour.',
  // features/reports/chartColors.js
  'The chart shows {limit} of {total} {what}; the table below lists all of them.':
    'Le graphique montre {limit} {what} sur {total} ; le tableau ci-dessous les liste toutes.',
  // features/reports/reportTabs.js
  'Outstanding contributions': 'Cotisations restant à payer',
  'Grade distribution': 'Répartition des grades',
  // features/results/CorrectionDialog.jsx
  'Correct a published score': 'Corriger une note publiée',
  Correct: 'Corriger',
  'Choose the inspection to correct.': "Choisissez l'inspection à corriger.",
  'Choose an inspection…': 'Choisir une inspection…',
  '{inspectionName} (now {currentScore} of {maxScore})':
    '{inspectionName} (actuellement {currentScore} sur {maxScore})',
  'Corrected score': 'Note corrigée',
  '0 to {maxScore}; now {currentScore}.': '0 à {maxScore} ; actuellement {currentScore}.',
  'Kept in the correction history with the original score.':
    "Conservé dans l'historique des corrections avec la note d'origine.",
  'Give the reason for the correction.': 'Indiquez le motif de la correction.',
  // features/results/MyResultsPage.jsx
  'My results': 'Mes résultats',
  'Your published season results, with their quality grade.':
    'Vos résultats de saison publiés, avec leur grade de qualité.',
  'No published results yet. They appear here once the District Agronomist approves them.':
    "Aucun résultat publié. Ils apparaissent ici après l'approbation de l'agronome de district.",
  // features/results/OfferingResultsTab.jsx
  'No results with this status.': 'Aucun résultat avec ce statut.',
  'No scores have been entered yet.': 'Aucune note saisie.',
  // features/results/ReasonDialog.jsx
  'At most 500 characters. Kept in the record.': 'Au plus 500 caractères. Conservé dans la fiche.',
  'Give the reason.': 'Indiquez le motif.',
  // features/results/ResultPage.jsx
  'Result published: {finalScore} ({grade})': 'Résultat publié : {finalScore} ({grade})',
  'Loading the result': 'Chargement du résultat',
  '← Offering results': "← Résultats de l'offre",
  '← My results': '← Mes résultats',
  'Return to draft': 'Renvoyer en brouillon',
  'Approve and publish': 'Approuver et publier',
  'Correct a score': 'Corriger une note',
  'Edit scores': 'Modifier les notes',
  Corrections: 'Corrections',
  Score: 'Note',
  'corrected; originally {score}': "corrigé ; à l'origine {score}",
  'No inspections.': 'Aucune inspection.',
  'Correction history': 'Historique des corrections',
  'No corrections.': 'Aucune correction.',
  'Publish the result of {farmerName}?': 'Publier le résultat de {farmerName} ?',
  'The farmer will see the final score and grade. After publication, a score can change only through a correction with a reason.':
    "L'agriculteur verra la note finale et le grade. Après la publication, une note ne change que par une correction motivée.",
  'Return this result to the Field Officer?': "Renvoyer ce résultat à l'agent de terrain ?",
  'It goes back to DRAFT so the Field Officer can change the scores and submit again.':
    "Il redevient un brouillon : l'agent de terrain peut changer les notes et le soumettre de nouveau.",
  'Result returned to draft': 'Résultat renvoyé en brouillon',
  'Score corrected; final score now {finalScore} ({grade})':
    'Note corrigée ; la note finale est maintenant {finalScore} ({grade})',
  // features/results/ScoreEntryPage.jsx
  'Loading the scores': 'Chargement des notes',
  'This enrolment was cancelled; no scores can be entered.':
    'Cette inscription a été annulée ; aucune note ne peut être saisie.',
  'This result is submitted and waiting for the District Agronomist; scores can be changed only while it is a draft.':
    "Ce résultat est soumis et attend l'agronome de district ; les notes ne peuvent être changées que dans un brouillon.",
  'This result is published; scores can be changed only while it is a draft.':
    'Ce résultat est publié ; les notes ne peuvent être changées que dans un brouillon.',
  'Enter at least one score.': 'Saisissez au moins une note.',
  'Scores saved as a draft': 'Notes enregistrées en brouillon',
  'Result submitted for approval: {finalScore} ({grade})': 'Résultat soumis pour approbation : {finalScore} ({grade})',
  'Scores: {farmerName}': 'Notes : {farmerName}',
  'Open the result': 'Ouvrir le résultat',
  "This offering has no inspections yet. Define them on the offering's Inspections tab.":
    "Cette offre n'a pas encore d'inspections. Définissez-les dans l'onglet Inspections de l'offre.",
  '0 to {maxScore} · weight {weight}%': '0 à {maxScore} · poids {weight} %',
  'Save draft': 'Enregistrer le brouillon',
  'Submit for approval': 'Soumettre pour approbation',
  'Submit the result of {farmerName}?': 'Soumettre le résultat de {farmerName} ?',
  Submit: 'Soumettre',
  "The District Agronomist will review it. You will not be able to change the scores unless it is returned to you, and the offering's inspections can no longer change.":
    "L'agronome de district l'examinera. Vous ne pourrez plus changer les notes, sauf s'il vous est renvoyé, et les inspections de l'offre ne pourront plus changer.",
  // features/results/resultFields.js
  'Enter a score.': 'Saisissez une note.',
  'Use a number with at most 2 decimals.': 'Utilisez un nombre avec au plus 2 décimales.',
  'The score must be between 0 and {maxScore}.': 'La note doit être entre 0 et {maxScore}.',
  // features/seasons/SeasonDialog.jsx
  'New season': 'Nouvelle saison',
  'Starts on': 'Commence le',
  'Enter the start date.': 'Saisissez la date de début.',
  'Ends on': 'Se termine le',
  'Enter the end date.': 'Saisissez la date de fin.',
  'The end must be after the start.': 'La fin doit être après le début.',
  'Maximum land per farmer (ha)': 'Superficie maximale par agriculteur (ha)',
  'Enter the land limit.': 'Saisissez la limite de superficie.',
  'Enter more than 0, with at most 2 decimals.': 'Saisissez plus de 0, avec au plus 2 décimales.',
  'Distribution date': 'Date de distribution',
  'When inputs are handed out; inside the season.': 'Quand les intrants sont remis ; pendant la saison.',
  'Enter the distribution date.': 'Saisissez la date de distribution.',
  'The distribution date must be inside the season.': 'La date de distribution doit être pendant la saison.',
  // features/seasons/SeasonPage.jsx
  'Season saved': 'Saison enregistrée',
  'Enrolment window opened': "Période d'inscription ouverte",
  'Enrolment window closed': "Période d'inscription fermée",
  'Loading the season': 'Chargement de la saison',
  '← Seasons': '← Saisons',
  'Close enrolment window': 'Fermer les inscriptions',
  'Open enrolment window': 'Ouvrir les inscriptions',
  "These details can no longer be edited: an enrolment window has been opened for this season, and farmers' enrolments depend on them.":
    "Ces informations ne peuvent plus être modifiées : une période d'inscription a été ouverte pour cette saison et les inscriptions des agriculteurs en dépendent.",
  'Land limit per farmer': 'Limite de superficie par agriculteur',
  '{maxLandHectares} ha': '{maxLandHectares} ha',
  'Enrolment window history': "Historique des périodes d'inscription",
  Open: 'Ouverte',
  Closed: 'Fermée',
  Opened: 'Ouverte le',
  'Opened by': 'Ouverte par',
  'Closed by': 'Fermée par',
  'No enrolment window has been opened for this season yet.':
    "Aucune période d'inscription n'a encore été ouverte pour cette saison.",
  'Open enrolment for {name}?': 'Ouvrir les inscriptions pour {name} ?',
  'Close enrolment for {name}?': 'Fermer les inscriptions pour {name} ?',
  'Open window': 'Ouvrir la période',
  'Close window': 'Fermer la période',
  "Farmers will be able to enrol in this season's offerings until you close the window. After the first window is opened, the season's dates and land limit can no longer be edited.":
    "Les agriculteurs pourront s'inscrire aux offres de cette saison jusqu'à la fermeture de la période. Après l'ouverture de la première période, les dates et la limite de superficie de la saison ne peuvent plus être modifiées.",
  'Farmers will no longer be able to enrol. You can open a new window later while the season lasts.':
    "Les agriculteurs ne pourront plus s'inscrire. Vous pourrez ouvrir une nouvelle période tant que la saison dure.",
  // features/seasons/SeasonsListPage.jsx
  'Season {name} created': 'Saison {name} créée',
  Seasons: 'Saisons',
  'Growing seasons, their land limit per farmer and their enrolment windows.':
    "Les saisons de culture, leur limite de superficie par agriculteur et leurs périodes d'inscription.",
  'Search seasons': 'Rechercher des saisons',
  'Enrolment window': "Période d'inscription",
  Starts: 'Début',
  Ends: 'Fin',
  'Land limit (ha)': 'Limite de superficie (ha)',
  Distribution: 'Distribution',
  'No seasons match this search.': 'Aucune saison ne correspond à cette recherche.',
  'No seasons yet.': 'Aucune saison pour le moment.',
  // features/seasons/WindowBadge.jsx
  'Enrolment closed': 'Inscriptions fermées',
  // navigation/features.js: other words people may search for
  'payments, money, fees': 'paiements, argent, frais',
  'accounts, people, roles': 'comptes, personnes, rôles',
  'name, username, email, role, picture, photo, language, dark mode, colours':
    'nom, utilisateur, e-mail, rôle, photo, image, langue, mode sombre, couleurs',
  'marks, scores, grades': 'notes, points, mentions',
  'history, events, logins': 'historique, événements, connexions',
  // navigation/menu.js
  'My area': 'Mon espace',
  Operations: 'Opérations',
  Finance: 'Finances',
  Permits: 'Permis',
  Insight: 'Analyse',
  Setup: 'Configuration',
  Administration: 'Administration',
  // routes/RequireAuth.jsx
  'Checking your session': 'Vérification de votre session',
  // types/auth.js
  'District Agronomist': 'Agronome de district',
  'Union Registrar': "Registraire de l'Union",
  'Finance Officer': 'Responsable des finances',
  'System Administrator': 'Administrateur système',
  // Audit log: the names of the events (humanize in features/admin/accountRules.js)
  'Login success': 'Connexion réussie',
  'Login failure': 'Échec de connexion',
  'Login blocked': 'Connexion bloquée',
  'Password changed': 'Mot de passe changé',
  'Password change failed': 'Échec du changement de mot de passe',
  'Password reset': 'Mot de passe réinitialisé',
  'Password reset requested': 'Réinitialisation du mot de passe demandée',
  'Password reset failed': 'Échec de la réinitialisation du mot de passe',
  'Email change requested': "Changement d'e-mail demandé",
  'Email change failed': "Échec du changement d'e-mail",
  'Email changed': 'E-mail changé',
  'Username changed': "Nom d'utilisateur changé",
  'Username change failed': "Échec du changement de nom d'utilisateur",
  'Role requested': 'Rôle demandé',
  'Role request cancelled': 'Demande de rôle annulée',
  'Role request approved': 'Demande de rôle approuvée',
  'Role request denied': 'Demande de rôle refusée',
  'Demo link created': 'Lien de démo créé',
  'Demo link turned off': 'Lien de démo désactivé',
  'Profile updated': 'Profil modifié',
  'User details changed': "Informations de l'utilisateur modifiées",
  'Profile picture changed': 'Photo de profil changée',
  'Profile picture removed': 'Photo de profil supprimée',
  'User created': 'Utilisateur créé',
  'User registered': 'Utilisateur inscrit',
  'User role changed': "Rôle de l'utilisateur changé",
  'User enabled': 'Utilisateur activé',
  'User disabled': 'Utilisateur désactivé',
  'Email verification failed': "Échec de la vérification de l'e-mail",
  'Access denied': 'Accès refusé',
  'Farmer status changed': "Statut de l'agriculteur changé",
  'Season created': 'Saison créée',
  'Season updated': 'Saison modifiée',
  'Offering created': 'Offre créée',
  'Offering updated': 'Offre modifiée',
  'Enrolment created': 'Inscription créée',
  'Enrolment cancelled': 'Inscription annulée',
  'Contribution created': 'Cotisation créée',
  'Contribution adjusted': 'Cotisation ajustée',
  'Payment requested': 'Paiement demandé',
  'Payment request repeated': 'Demande de paiement répétée',
  'Payment confirmed': 'Paiement confirmé',
  'Payment failed': 'Paiement échoué',
  'Inspection created': 'Inspection créée',
  'Inspection updated': 'Inspection modifiée',
  'Inspection deleted': 'Inspection supprimée',
  'Scores entered': 'Notes saisies',
  'Result submitted': 'Résultat soumis',
  'Result returned': 'Résultat renvoyé',
  'Result published': 'Résultat publié',
  'Result corrected': 'Résultat corrigé',
  'Grading scale changed': 'Barème changé',
  Authentication: 'Authentification',
  Contribution: 'Cotisation',
  'Http request': 'Requête HTTP',
  'Inspection result': "Résultat d'inspection",
  Payment: 'Paiement',
  'Programme offering': 'Offre de programme',
  User: 'Utilisateur',
}
