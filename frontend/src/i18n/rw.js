// Kinyarwanda: the English sentence, then the translation, in the order of the pages. Every sentence stands here once, under
// the first page that uses it. {names} are values and must stay as they are.
export default {
  // api/errors.js
  'The ACMS server could not be reached. Check your connection, or try again in a moment.':
    'Seriveri ya ACMS ntiyabonetse. Reba niba ufite interineti, cyangwa wongere ugerageze mu kanya.',
  'The request failed (HTTP {status}).': 'Ibyo wasabye byanze (HTTP {status}).',
  'Something went wrong. Please try again.': 'Habaye ikibazo. Ongera ugerageze.',
  // components/ServerStartNotice.jsx
  'ACMS was asleep and is starting. This can take a minute or two. Keep this page open: it continues by itself.':
    'ACMS yari isinziriye, irimo kongera gutangira. Bishobora gufata umunota umwe cyangwa ibiri. Ntufunge iyi paji: irakomeza ubwayo.',
  // components/layout/AppShell.jsx
  'Skip to content': 'Jya ku biri kuri paji',
  'Close menu': 'Gufunga menu',
  // components/layout/DemoNotice.jsx
  Demo: 'Demo',
  'Demo, as {role}: you can look at everything, but not change anything.':
    'Demo, nka {role}: ushobora kureba byose, ariko nta cyo ushobora guhindura.',
  'Leave the demo': 'Gusohoka muri demo',
  // components/layout/FeatureSearch.jsx
  'Search a page or action…': 'Shakisha paji cyangwa igikorwa…',
  'Pages and actions': "Amapaji n'ibikorwa",
  'Nothing found. Try another word.': 'Nta cyabonetse. Gerageza irindi jambo.',
  'Close search': 'Gufunga ishakiro',
  'Open search': 'Gufungura ishakiro',
  'Recent searches': 'Ibyashakishijwe vuba',
  // components/layout/LanguageSelect.jsx
  Language: 'Ururimi',
  // components/layout/LazyOutlet.jsx
  'Loading the page': 'Paji irimo gufunguka',
  // components/layout/PictureEditor.jsx
  'This file could not be opened as a picture. Choose a JPEG or PNG picture.':
    "Iyi dosiye ntiyashoboye gufungurwa nk'ifoto. Hitamo ifoto ya JPEG cyangwa PNG.",
  'The profile picture has been saved.': "Ifoto y'umwirondoro yabitswe.",
  'Profile picture': "Ifoto y'umwirondoro",
  'Add a picture': 'Ongeraho ifoto',
  'Change picture': 'Hindura ifoto',
  'The profile picture has been removed.': "Ifoto y'umwirondoro yakuweho.",
  'Remove picture': 'Kuraho ifoto',
  // components/layout/Sidebar.jsx
  'Expand menu': 'Kwagura menu',
  'Collapse menu': 'Kugabanya menu',
  Main: "Iby'ingenzi",
  // components/layout/ThemeButton.jsx
  'Dark mode': 'Ibara ryijimye',
  'Light mode': 'Ibara ryera',
  '{count} waiting': '{count} butegereje',
  // components/layout/TopBar.jsx
  'Open menu': 'Gufungura menu',
  // components/layout/UserMenu.jsx
  'Your account': 'Konti yawe',
  'Profile settings': "Igenamiterere ry'umwirondoro",
  'Change password': "Guhindura ijambo ry'ibanga",
  'Log out': 'Gusohoka',
  // components/ui/Button.jsx
  'Please wait': 'Tegereza gato',
  // components/ui/ConfirmDialog.jsx
  Cancel: 'Guhagarika',
  // components/ui/DataTable.jsx
  Loading: 'Birimo gufunguka',
  // components/ui/Dialog.jsx
  Close: 'Gufunga',
  // components/ui/Pagination.jsx
  Pagination: 'Amapaji',
  'Page {page} of {pages}': 'Paji ya {page} kuri {pages}',
  '{count} record': '{count} yanditswe',
  '{count} records': '{count} byanditswe',
  Rows: 'Imirongo',
  Previous: 'Ibibanza',
  Next: 'Ibikurikira',
  // components/ui/PasswordField.jsx
  'Hide {label}': 'Guhisha {label}',
  'Show {label}': 'Kwerekana {label}',
  Hide: 'Guhisha',
  Show: 'Kwerekana',
  // features/account/AccountPage.jsx
  'Your profile has been saved.': 'Umwirondoro wawe wabitswe.',
  'Full name': 'Amazina yose',
  'Shown in the menu at the top. Leave it empty to show your username.':
    'Agaragara muri menu iri hejuru. Nutayandika, hazagaragara izina ryawe ryo kwinjira.',
  'Use at most 150 characters.': 'Ntukarenze inyuguti 150.',
  'Save changes': 'Kubika ibyahinduwe',
  'Your picture, name, password, language and colours.': "Ifoto yawe, amazina, ijambo ry'ibanga, ururimi n'amabara.",
  'Your profile': 'Umwirondoro wawe',
  'Your name comes from your farmer record. If it is wrong, ask the Union Registrar to correct it.':
    "Amazina yawe ava mu mwirondoro wawe w'umuhinzi. Niba atari yo, saba Umwanditsi w'Ihuriro kuyakosora.",
  'Open my farmer record': "Gufungura umwirondoro wanjye w'umuhinzi",
  Username: 'Izina ryo kwinjira',
  'Email address': 'Imeri',
  'Email verified': 'Imeri yagenzuwe',
  'Email not verified': 'Imeri ntiragenzurwa',
  Password: "Ijambo ry'ibanga",
  'Use a password that you do not use anywhere else.': "Koresha ijambo ry'ibanga udakoresha ahandi.",
  'Language and colours': "Ururimi n'amabara",
  'Remembered in this browser only.': 'Bibikwa muri iyi mushakisha gusa.',
  Colours: 'Amabara',
  'Same as this device': "Nk'iki gikoresho",
  Light: 'Yera',
  Dark: 'Yijimye',
  'Your role': 'Inshingano zawe',
  'Your role decides what you can do: {role}. An administrator must approve another one.':
    'Inshingano zawe ni zo zigena ibyo ushobora gukora: {role}. Umuyobozi agomba kwemeza izindi.',
  'Your username is now {username}.': 'Izina ukoresha ubu ni {username}.',
  // features/account/ChangeEmailDialog.jsx
  'Change email address': 'Hindura imeri',
  'New email address': 'Imeri nshya',
  'We send a link to this address. Your email address changes when you open it.':
    'Twohereza linki kuri iyi imeri. Imeri yawe ihinduka iyo uyifunguye.',
  // features/account/ChangeUsernameDialog.jsx
  'Change username': 'Hindura izina ukoresha',
  'New username': 'Izina rishya ukoresha',
  'You need it the next time you log in. Lowercase letters, digits, dot, underscore or hyphen.':
    'Uzarikenera ubutaha winjira. Inyuguti nto, imibare, akadomo, akarongo ko hasi cyangwa akanyuzo.',
  // features/account/RoleRequestPanel.jsx
  'Your request has been cancelled.': 'Ubusabe bwawe bwahagaritswe.',
  'You asked for the role {role} on {date}. An administrator will decide.':
    'Wasabye inshingano: {role}, ku wa {date}. Umuyobozi azafata icyemezo.',
  'Your reason: {reason}': 'Impamvu yawe: {reason}',
  'Your request for the role {role} was approved on {date}.':
    "Ubusabe bwawe bw'inshingano ({role}) bwemejwe ku wa {date}.",
  'Your request for the role {role} was denied on {date}.':
    "Ubusabe bwawe bw'inshingano ({role}) bwanzwe ku wa {date}.",
  "The administrator's reason: {reason}": "Impamvu y'umuyobozi: {reason}",
  'Cancel the request': 'Hagarika ubusabe',
  'Ask for another role': 'Saba izindi nshingano',
  'Your request has been sent to the administrators.': 'Ubusabe bwawe bwohererejwe abayobozi.',
  'Cancel the request?': 'Guhagarika ubusabe?',
  'Administrators will no longer see it. You can ask again later.':
    'Ntibuzaba bugitegereje icyemezo. Ushobora kongera gusaba nyuma.',
  'Send the request': 'Ohereza ubusabe',
  'Tell the administrators why you need this role. At most 500 characters.':
    'Bwira abayobozi impamvu ukeneye izi nshingano. Ntirenze inyuguti 500.',
  // features/admin/AccountBadges.jsx
  Enabled: 'Irakora',
  Disabled: 'Yahagaritswe',
  'Farmer #{farmerId}': 'Umuhinzi #{farmerId}',
  'Not linked': 'Ntirahuzwa',
  // features/admin/AccountRoleFields.jsx
  Role: 'Inshingano',
  'Choose a role.': 'Hitamo inshingano.',
  'Choose a role…': 'Hitamo inshingano…',
  District: 'Akarere',
  "A {role} works only with this district's farmers and offerings.":
    "{role} akorana gusa n'abahinzi na porogaramu z'igihembwe by'aka karere.",
  'Choose a district.': 'Hitamo akarere.',
  'Choose a district…': 'Hitamo akarere…',
  'Farmer record': "Umwirondoro w'umuhinzi",
  'Search the registered farmers by name or membership number.':
    "Shakisha umuhinzi wanditswe ukoresheje izina cyangwa nimero y'umunyamuryango.",
  // features/admin/AuditLogPage.jsx
  'IP address': 'Aderesi ya IP',
  'Audit log': "Igitabo cy'ibyakozwe",
  'Logins, refused requests and every change the backend records. Entries cannot be edited or deleted.':
    "Kwinjira, ibyasabwe bikangwa n'impinduka zose zabitswe. Ibyanditswe ntibishobora guhindurwa cyangwa gusibwa.",
  When: 'Igihe',
  Event: 'Igikorwa cyabaye',
  Outcome: 'Uko byagenze',
  Succeeded: 'Byagenze neza',
  Failed: 'Byanze',
  By: 'Byakozwe na',
  'User #{actorUserId}': 'Ukoresha sisitemu #{actorUserId}',
  Affected: 'Icyahindutse',
  'User #{targetId}': 'Ukoresha sisitemu #{targetId}',
  Details: 'Ibisobanuro',
  'The audit log is empty.': "Igitabo cy'ibyakozwe nta kintu kirimo.",
  // features/admin/ChangeRoleDialog.jsx
  Save: 'Kubika',
  "The change applies from {username}'s next request.":
    'Impinduka itangira gukurikizwa ubwo {username} azongera gukoresha sisitemu.',
  // features/admin/DemoLinksPage.jsx
  'Demo links': 'Linki za demo',
  'The demo link has been turned off.': 'Linki ya demo yahagaritswe.',
  'Show ACMS to somebody without an account. Whoever has the link can look at everything, farmers included, but cannot change anything.':
    "Ereka ACMS umuntu udafite konti. Ufite linki wese ashobora kureba byose, n'abahinzi barimo, ariko nta cyo ashobora guhindura.",
  'Make a demo link': 'Gukora linki ya demo',
  For: 'Igenewe',
  State: 'Uko imeze',
  Works: 'Irakora',
  'Turned off': 'Yahagaritswe',
  Ended: 'Yararangiye',
  'Works until': 'Izakora kugeza',
  Visits: 'Inshuro yafunguwe',
  'Last: {when}': 'Iheruka: {when}',
  Made: 'Yakozwe',
  'Turn off the link for {label}': 'Guhagarika linki ya {label}',
  'Turn off': 'Guhagarika',
  'There are no demo links yet.': 'Nta linki ya demo irakorwa.',
  'Turn off this demo link?': 'Guhagarika iyi linki ya demo?',
  'The link for {label} stops at once, also for visitors who are looking around now.':
    'Linki ya {label} ihita ihagarara, no ku bashyitsi barimo kureba ubu.',
  'Make the link': 'Gukora linki',
  'Who is it for?': 'Ni iya nde?',
  'Only administrators see this, for example: Interview on Monday.':
    "Bibonwa n'abayobozi ba sisitemu gusa, urugero: Ikiganiro cyo ku wa Mbere.",
  'Say who the link is for.': 'Andika uwo linki igenewe.',
  'How long does it work?': 'Izamara igihe kingana iki ikora?',
  '1 day': 'Umunsi 1',
  '7 days': 'Iminsi 7',
  '30 days': 'Iminsi 30',
  'The demo link is ready': 'Linki ya demo yabonetse',
  'Copy the link': 'Gukoporora linki',
  'Copy the link now: ACMS does not show it again.': 'Koporora linki nonaha: ACMS ntizongera kuyerekana.',
  'Link for {label}': 'Linki ya {label}',
  'Copied. Paste it in a message.': 'Byakoporowe. Bishyire mu butumwa.',
  'This browser did not allow copying. Select the link and copy it yourself.':
    'Iyi porogaramu ya interineti ntiyemeye gukoporora. Hitamo linki uyikoporore ubwawe.',
  // features/admin/EditAccountDialog.jsx
  'Edit account': 'Hindura konti',
  'Change your own email address in Profile settings.': "Hindura imeri yawe bwite mu igenamiterere ry'umwirondoro.",
  'A new address must be confirmed before the next login.': 'Imeri nshya igomba kwemezwa mbere yo kongera kwinjira.',
  'The user is told about the change by email. A new address also gets a new one-time password.':
    "Ukoresha konti amenyeshwa iyo mpinduka kuri imeri. Imeri nshya yohererezwa n'ijambo ry'ibanga rishya rikoreshwa rimwe.",
  'The user is told about the change by email. The password stays the same.':
    "Ukoresha konti amenyeshwa iyo mpinduka kuri imeri. Ijambo ry'ibanga ntirihinduka.",
  'This account is disabled, so no email is sent. After enabling it, use "Reset password".':
    "Iyi konti yarahagaritswe, ni yo mpamvu nta imeri yoherezwa. Numara kuyifungura, koresha «Gusimbuza ijambo ry'ibanga».",
  // features/admin/NewUserPage.jsx
  'Account {username} created. A one-time password was emailed to {email}.':
    "Konti ya {username} yafunguwe. Ijambo ry'ibanga rikoreshwa rimwe ryoherejwe kuri {email}.",
  '← Users': '← Abakoresha sisitemu',
  'Create account': 'Gufungura konti',
  'The system generates a one-time password and emails it; the user must change it at first login.':
    "Sisitemu ikora ijambo ry'ibanga rikoreshwa rimwe ikaryohereza kuri imeri; ukoresha sisitemu agomba kurihindura yinjiye bwa mbere.",
  'Lowercase letters, digits, dot, underscore or hyphen.':
    'Inyuguti nto, imibare, akadomo, akarongo ko hasi cyangwa akanyuzo.',
  Email: 'Imeri',
  'The one-time password is sent here.': "Ijambo ry'ibanga rikoreshwa rimwe ryoherezwa hano.",
  // features/admin/PermissionMatrixPage.jsx
  'Loading the permission matrix': "Imbonerahamwe y'uburenganzira irimo gufunguka",
  'Permission matrix': "Imbonerahamwe y'uburenganzira",
  'What each role may do. Your role, {role}, holds {held} of {total} permissions.':
    'Ibyo buri nshingano yemerewe gukora. Inshingano yawe, {role}, ifite uburenganzira {held} kuri {total}.',
  'Permission table': "Imbonerahamwe y'uburenganzira",
  Permission: 'Uburenganzira',
  '(you)': '(wowe)',
  Yes: 'Yego',
  No: 'Oya',
  // features/admin/RoleRequestsPage.jsx
  Waiting: 'Butegereje',
  Approved: 'Bwemejwe',
  Denied: 'Bwanzwe',
  'Cancelled by the user': "Bwahagaritswe n'umukoresha",
  'Role requests': "Ubusabe bw'inshingano",
  'Users who ask for another role. They see your decision, and get it by email.':
    'Abakoresha basaba izindi nshingano. Babona icyemezo cyawe, bakanagihabwa kuri imeri.',
  'All requests': 'Ubusabe bwose',
  'Role when asking': 'Inshingano yari afite',
  'Asks for': 'Asaba',
  Decision: 'Icyemezo',
  'Your own request: another administrator must decide.': 'Ubusabe bwawe bwite: undi muyobozi agomba gufata icyemezo.',
  Approve: 'Emeza',
  Deny: 'Anga',
  'No request waits for a decision.': 'Nta busabe butegereje icyemezo.',
  'There are no such requests.': "Nta busabe nk'ubwo buhari.",
  "Deny {username}'s request?": 'Kwanga ubusabe bwa {username}?',
  'The role stays the same. The user sees your reason, and gets it by email.':
    'Inshingano ntizihinduka. Ukoresha abona impamvu yawe, akanayihabwa kuri imeri.',
  'The request has been denied.': 'Ubusabe bwanzwe.',
  "Approve {username}'s request?": 'Kwemeza ubusabe bwa {username}?',
  'The role changes from {from} to {to}.': 'Inshingano zihinduka ziva kuri {from} zijya kuri {to}.',
  'Reason: {reason}': 'Impamvu: {reason}',
  // features/admin/UserPage.jsx
  'You cannot change your own role.': 'Ntushobora guhindura inshingano zawe bwite.',
  'You cannot disable your own account.': 'Ntushobora guhagarika konti yawe bwite.',
  'Loading the account': 'Konti irimo gufunguka',
  'Link to a farmer record': "Guhuza n'umwirondoro w'umuhinzi",
  'Change role': 'Guhindura inshingano',
  'This is your own account.': 'Iyi ni konti yawe bwite.',
  'This farmer account is not linked to a farmer record yet, so the farmer cannot use the system. Use {button}.':
    "Iyi konti y'umuhinzi ntirahuzwa n'umwirondoro w'umuhinzi, ni yo mpamvu umuhinzi adashobora gukoresha sisitemu. Koresha {button}.",
  Account: 'Konti',
  'One-time password, not changed yet': "Ijambo ry'ibanga rikoreshwa rimwe, ntirirahindurwa",
  'Set by the user': "Ryashyizweho na nyir'ubwite",
  Created: 'Byakozwe',
  'Last changed': 'Byahinduwe bwa nyuma',
  'Disable account': 'Guhagarika konti',
  'Enable account': 'Gukoresha konti',
  'Reset password': "Gusimbuza ijambo ry'ibanga",
  '{username} is now linked to Farmer #{farmerId}': "{username} yahujwe n'umuhinzi #{farmerId}",
  'Saved. A link to confirm the new address was emailed to {email}.':
    'Byabitswe. Umurongo wo kwemeza imeri nshya woherejwe kuri {email}.',
  'The account has been saved.': 'Konti yabitswe.',
  '{username} is now {role}': '{username} ubu afite inshingano: {role}',
  'Disable {username}?': 'Guhagarika {username}?',
  'Enable {username}?': 'Kongera gukoresha {username}?',
  Disable: 'Guhagarika',
  Enable: 'Gukoresha',
  '{username} will be refused from their next request and cannot log in until the account is enabled again. Nothing they recorded is deleted.':
    '{username} ntazongera kwemererwa gukoresha sisitemu kandi ntazashobora kwinjira kugeza konti yongeye gukora. Ibyo yanditse ntibisibwa.',
  '{username} will be able to log in again.': '{username} azongera ashobore kwinjira.',
  "Reset {username}'s password?": "Gusimbuza ijambo ry'ibanga rya {username}?",
  'Email a new password': "Kohereza ijambo ry'ibanga rishya",
  'A new one-time password is emailed to {email}. The current password stops working, and the user must choose a new one at the next login.':
    "Ijambo ry'ibanga rishya rikoreshwa rimwe ryoherezwa kuri {email}. Iririho ubu rihagarika gukora, kandi nyir'ubwite agomba guhitamo irindi yongeye kwinjira.",
  'the user': 'ukoresha sisitemu',
  // features/admin/UsersListPage.jsx
  Users: 'Abakoresha sisitemu',
  'Staff and farmer accounts. Open one to change its role, enable or disable it, or reset its password.':
    "Konti z'abakozi n'iz'abahinzi. Fungura imwe kugira ngo uhindure inshingano, uyihagarike, wongere uyikoreshe cyangwa usimbuze ijambo ry'ibanga.",
  'User accounts': "Konti z'abakoresha sisitemu",
  'There are no user accounts.': "Nta konti z'abakoresha sisitemu zihari.",
  // features/admin/accountRules.js
  'Enter a username.': 'Andika izina ryo kwinjira.',
  '3 to 50 characters: lowercase letters, digits, dot, underscore or hyphen.':
    'Inyuguti 3 kugeza kuri 50: inyuguti nto, imibare, akadomo, akarongo ko hasi cyangwa akanyuzo.',
  'Enter an email address.': 'Andika imeri.',
  'The email address is too long.': 'Imeri ni ndende cyane.',
  'Enter a valid email address.': 'Andika imeri yanditse neza.',
  'Choose the farmer record this account belongs to.': "Hitamo umwirondoro w'umuhinzi iyi konti ari iye.",
  // features/auth/AuthLayout.jsx
  'Agricultural Cooperative Management System': "Sisitemu yo gucunga amakoperative y'ubuhinzi",
  'Every farmer, every season, in one place': 'Buri muhinzi, buri gihembwe, ahantu hamwe',
  'For the Rwanda Cooperative Union: farmer registration, seasonal enrolment, field inspections, contributions and collection permits.':
    "Ku Ihuriro ry'Amakoperative mu Rwanda: kwandika abahinzi, kwiyandikisha mu gihembwe, kugenzura imirima, imisanzu n'impushya zo gufata inyongeramusaruro.",
  // features/auth/ChangePasswordPage.jsx
  'Your password has been changed.': "Ijambo ry'ibanga ryawe ryahinduwe.",
  'Choose your own password': "Hitamo ijambo ry'ibanga ryawe",
  'You logged in with a one-time password. Choose your own password to continue.':
    "Winjiye ukoresheje ijambo ry'ibanga rikoreshwa rimwe. Hitamo iryawe kugira ngo ukomeze.",
  'Enter your current password and the new one.': "Andika ijambo ry'ibanga usanganywe n'irishya.",
  'One-time password': "Ijambo ry'ibanga rikoreshwa rimwe",
  'Current password': "Ijambo ry'ibanga usanganywe",
  'Enter your current password.': "Andika ijambo ry'ibanga usanganywe.",
  'New password': "Ijambo ry'ibanga rishya",
  '12 to 72 characters, different from the current password.':
    "Inyuguti 12 kugeza kuri 72, ritandukanye n'iryo usanganywe.",
  'Enter a new password.': "Andika ijambo ry'ibanga rishya.",
  'Use at least 12 characters.': 'Koresha nibura inyuguti 12.',
  'Use at most 72 characters.': 'Ntukarenze inyuguti 72.',
  'The new password must differ from the current one.':
    "Ijambo ry'ibanga rishya rigomba gutandukana n'iryo usanganywe.",
  'Confirm new password': "Emeza ijambo ry'ibanga rishya",
  'Type the new password again.': "Ongera wandike ijambo ry'ibanga rishya.",
  'The two new passwords do not match.': "Amagambo y'ibanga abiri mashya ntahuye.",
  'Save new password': "Kubika ijambo ry'ibanga rishya",
  'Log out instead': 'Gusohoka',
  // features/auth/DemoPage.jsx
  'This link is incomplete. Open the link exactly as you received it.': 'Iyi linki ntiyuzuye. Yifungure uko wayihawe.',
  'Look around in ACMS': 'Tembera muri ACMS',
  'You see what the role you choose sees, but you cannot change anything.':
    'Ubona ibyo ufite inshingano wahisemo abona, ariko nta cyo ushobora guhindura.',
  'Opening the demo': 'Gufungura demo',
  'Look around as:': 'Reba nka:',
  // features/auth/ForgotPasswordPage.jsx
  'Check your email': 'Reba imeri yawe',
  'The link works once, for 30 minutes. Nothing after a few minutes? Look in your spam folder, or ask your system administrator.':
    "Iyi linki ikora inshuro imwe gusa, mu minota 30. Nta cyo ubonye nyuma y'iminota mike? Reba mu bubiko bwa spam, cyangwa ubaze umuyobozi wa sisitemu.",
  'Back to log in': 'Gusubira aho binjirira',
  'Forgot your password?': "Wibagiwe ijambo ry'ibanga?",
  'Enter the email address of your account. We send you a link to choose a new password.':
    "Andika imeri ya konti yawe. Turakoherereza linki yo guhitamo ijambo ry'ibanga rishya.",
  'Enter your email address.': 'Andika imeri yawe.',
  'This email address is too long.': 'Iyi imeri ni ndende cyane.',
  'Send the link': 'Kohereza linki',
  // features/auth/LoginPage.jsx
  'Log in': 'Kwinjira',
  'Use the account given to you by the system administrator.': "Koresha konti wahawe n'umuyobozi wa sisitemu.",
  'Your session has expired. Please log in again.': 'Igihe cyo gukoresha konti cyarangiye. Ongera winjire.',
  'Your password was changed. Please log in with your new password.':
    "Ijambo ry'ibanga ryawe ryahinduwe. Injira ukoresheje irishya.",
  'Enter your username.': 'Andika izina ryawe ryo kwinjira.',
  'A username has at most 100 characters.': 'Izina ryo kwinjira ntirirenza inyuguti 100.',
  'Enter your password.': "Andika ijambo ry'ibanga ryawe.",
  'A password has at most 72 characters.': "Ijambo ry'ibanga ntirirenza inyuguti 72.",
  'Farmer without an account? {link}': 'Uri umuhinzi udafite konti? {link}',
  Register: 'Kwiyandikisha',
  // features/auth/NotLinkedPage.jsx
  'Your account is not linked yet': 'Konti yawe ntirahuzwa',
  'Your account {name} is not yet linked to a farmer record, so there is nothing to show yet.':
    "Konti yawe {name} ntirahuzwa n'umwirondoro w'umuhinzi, ni yo mpamvu nta kintu cyo kwerekana gihari.",
  'Please contact the system administrator of the Rwanda Cooperative Union and ask them to link your account to your farmer registration.':
    "Vugisha umuyobozi wa sisitemu w'Ihuriro ry'Amakoperative mu Rwanda, umusabe guhuza konti yawe n'umwirondoro wawe w'umuhinzi.",
  // features/auth/RegisterPage.jsx
  'Open the verification link in the email, then log in with the one-time password it contains.':
    "Fungura linki yo kwemeza iri muri imeri, hanyuma winjire ukoresheje ijambo ry'ibanga rikoreshwa rimwe ririmo.",
  'Go to log in': 'Kujya aho binjirira',
  'Create an account': 'Gufungura konti',
  'For farmers of the Rwanda Cooperative Union.': "Ni iy'abahinzi bo mu Ihuriro ry'Amakoperative mu Rwanda.",
  'Choose a username.': 'Hitamo izina ryo kwinjira.',
  'Use 3 to 50 lowercase letters, digits, dots, underscores or hyphens.':
    'Koresha inyuguti nto 3 kugeza kuri 50, imibare, utudomo, uturongo two hasi cyangwa utunyuzo.',
  'Already have an account? {link}': 'Usanzwe ufite konti? {link}',
  // features/auth/ResetPasswordPage.jsx
  'Choose a new password': "Hitamo ijambo ry'ibanga rishya",
  'This link is incomplete. Open the link exactly as it appears in the email.':
    'Iyi linki ntiyuzuye. Fungura linki uko yakabaye muri imeri.',
  'Ask for a new link': 'Gusaba linki nshya',
  'Your password is changed': "Ijambo ry'ibanga ryawe ryahindutse",
  'Then log in with it. The link from your email works once.':
    'Hanyuma winjire urikoresheje. Linki yo muri imeri yawe ikora inshuro imwe gusa.',
  '12 to 72 characters, without your username in it.': 'Inyuguti 12 kugeza kuri 72, ritarimo izina ryawe ryo kwinjira.',
  // features/auth/VerifyEmailPage.jsx
  'Confirm your email address': 'Emeza imeri yawe',
  'This link is incomplete. Open the link exactly as it appears in your account email.':
    'Iyi linki ntiyuzuye. Fungura linki uko yakabaye muri imeri ya konti yawe.',
  'Confirming your email address': 'Imeri yawe irimo kwemezwa',
  'A link works once, for 24 hours. If you already used it, simply log in. Otherwise ask your system administrator to send you a new email (Reset password).':
    "Linki ikora inshuro imwe gusa, mu masaha 24. Niba warayikoresheje, injira gusa. Bitabaye ibyo, saba umuyobozi wa sisitemu kukoherereza indi imeri (Gusimbuza ijambo ry'ibanga).",
  'Email address confirmed': 'Imeri yemejwe',
  'If the email also gave you a one-time password, log in with it. You will then choose your own password.':
    "Niba imeri yaguhaye n'ijambo ry'ibanga rikoreshwa rimwe, injira urikoresheje. Nyuma uzihitiramo ijambo ry'ibanga ryawe.",
  // features/contributions/AdjustAmountDialog.jsx
  'Adjust the amount owed': 'Guhindura amafaranga agomba kwishyurwa',
  Adjust: 'Guhindura',
  'New amount due': 'Amafaranga mashya agomba kwishyurwa',
  'Now {amountDue}; {confirmedPaid} already confirmed.': 'Ubu ni {amountDue}; {confirmedPaid} yamaze kwemezwa.',
  'the new amount': 'amafaranga mashya',
  Reason: 'Impamvu',
  'Kept in the adjustment history with the old and new amounts.':
    "Bibikwa mu mateka y'impinduka hamwe n'amafaranga ya mbere n'amashya.",
  'Give the reason for the change.': "Andika impamvu y'impinduka.",
  'Use at most 500 characters.': 'Ntukarenze inyuguti 500.',
  // features/contributions/ConfirmPaymentDialog.jsx
  'Confirm this payment?': 'Kwemeza ubu bwishyu?',
  'Confirm payment': 'Kwemeza ubwishyu',
  '{amount} by {method}, reference {reference}. Once confirmed it counts towards the balance, and it cannot be undone.':
    '{amount} binyuze kuri {method}, nimero {reference}. Iyo bwemejwe bubarwa mu yishyuwe, kandi ntibushobora gusubizwa inyuma.',
  'Provider reference': "Nimero y'uwakiriye amafaranga",
  'The mobile-money or bank reference that proves the money arrived.':
    'Nimero yo kuri telefoni cyangwa ya banki yemeza ko amafaranga yageze kuri konti.',
  'Enter the provider reference.': "Andika nimero y'uwakiriye amafaranga.",
  'Use at most 100 characters.': 'Ntukarenze inyuguti 100.',
  // features/contributions/ContributionFlags.jsx
  'May enrol': 'Yemerewe kwiyandikisha',
  'Cannot enrol yet': 'Ntaremererwa kwiyandikisha',
  'May collect inputs': 'Yemerewe gufata inyongeramusaruro',
  'Cannot collect yet': 'Ntaremererwa gufata inyongeramusaruro',
  // features/contributions/ContributionPage.jsx
  'Payment of {amount} recorded; it counts once confirmed': 'Ubwishyu bwa {amount} bwanditswe; bubarwa bumaze kwemezwa',
  'Already received: the original payment was kept, nothing was added':
    'Bwari bwarakiriwe: ubwishyu bwa mbere bwagumyeho, nta kindi cyongeweho',
  'Amount due changed to {amountDue}': 'Amafaranga agomba kwishyurwa yahindutse {amountDue}',
  'Loading the contribution': 'Umusanzu urimo gufunguka',
  '← Contributions': '← Imisanzu',
  '← My contributions': '← Imisanzu yanjye',
  'Amount due': 'Agomba kwishyurwa',
  'Paid (confirmed)': 'Yishyuwe (yemejwe)',
  Pending: 'Birategereje',
  Outstanding: 'Asigaye kwishyurwa',
  Paid: 'Byishyuwe',
  Requested: 'Byasabwe',
  'Transaction reference': "Nimero y'ubwishyu",
  Amount: 'Amafaranga',
  Method: 'Uburyo bwo kwishyura',
  Status: 'Imimerere',
  'Provider ref.': "Nimero y'uwakiriye",
  'Waiting for confirmation': 'Bitegereje kwemezwa',
  Actions: 'Ibikorwa',
  'Confirm {transactionReference}': 'Kwemeza {transactionReference}',
  Confirm: 'Kwemeza',
  'Mark {transactionReference} failed': 'Kwandika ko {transactionReference} byanze',
  'Mark failed': 'Kwandika ko byanze',
  '{membershipNumber} · input contribution': "{membershipNumber} · umusanzu w'inyongeramusaruro",
  'Adjust amount': 'Guhindura amafaranga',
  'Record payment': 'Kwandika ubwishyu',
  Balance: 'Uko umusanzu uhagaze',
  Payments: 'Ubwishyu',
  'No payments recorded yet.': 'Nta bwishyu buranditswe.',
  'Adjustment history': "Amateka y'impinduka",
  'The amount has never been adjusted.': 'Amafaranga ntarahinduka na rimwe.',
  'Payment confirmed; the balance is updated': 'Ubwishyu bwemejwe; asigaye yavuguruwe',
  'Mark this payment as failed?': 'Kwandika ko ubu bwishyu bwanze?',
  '{amount}, reference {transactionReference}. A failed payment never counts and cannot be confirmed later.':
    '{amount}, nimero {transactionReference}. Ubwishyu bwanze ntibubarwa kandi ntibushobora kwemezwa nyuma.',
  'Payment marked as failed': 'Byanditswe ko ubwishyu bwanze',
  // features/contributions/ContributionsListPage.jsx
  'Contribution of {farmerName} for {seasonName} created':
    'Umusanzu wa {farmerName} mu gihembwe {seasonName} wanditswe',
  Contributions: 'Imisanzu',
  "What each farmer owes for a season's inputs, what is paid, and what that allows.":
    "Ibyo buri muhinzi agomba kwishyura ku nyongeramusaruro z'igihembwe, ibyishyuwe n'ibyo bimwemerera.",
  'New contribution': 'Umusanzu mushya',
  'No contributions match these filters.': "Nta musanzu uhuye n'ibyo wahisemo.",
  'No contributions recorded yet.': 'Nta musanzu uranditswe.',
  // features/contributions/ContributionsTable.jsx
  Farmer: 'Umuhinzi',
  Season: 'Igihembwe',
  Due: 'Agomba kwishyurwa',
  Allows: 'Icyo byemerera',
  // features/contributions/FarmerPicker.jsx
  'Change {label}': 'Guhindura {label}',
  Change: 'Guhindura',
  'Name or membership number': "Izina cyangwa nimero y'umunyamuryango",
  'Farmers matching {term}': 'Abahinzi bahuye na {term}',
  'Searching…': 'Birimo gushakishwa…',
  'No farmer found.': 'Nta muhinzi wabonetse.',
  // features/contributions/MyContributionsPage.jsx
  'My contributions': 'Imisanzu yanjye',
  "Paying at least 30% of a season's contribution lets you enrol; paying 100% lets you collect inputs.":
    "Kwishyura nibura 30% by'umusanzu w'igihembwe bikwemerera kwiyandikisha; kwishyura 100% bikwemerera gufata inyongeramusaruro.",
  'No contribution has been recorded for you yet. The Finance office records it each season.':
    "Nta musanzu wawe uranditswe. Ibiro by'imari biwandika buri gihembwe.",
  // features/contributions/NewContributionDialog.jsx
  Create: 'Gukora',
  'Find and choose the farmer.': 'Shakisha kandi uhitemo umuhinzi.',
  'Choose a season.': 'Hitamo igihembwe.',
  'Choose a season…': 'Hitamo igihembwe…',
  'Seed, fertiliser and other inputs for the season.': "Imbuto, ifumbire n'izindi nyongeramusaruro z'igihembwe.",
  'the amount due': 'amafaranga agomba kwishyurwa',
  // features/contributions/PaymentStatusBadge.jsx
  Confirmed: 'Byemejwe',
  // features/contributions/RecordPaymentDialog.jsx
  'No answer came back, so the payment may or may not have been recorded. Press Retry: it sends the same transaction reference, so the payment can never be recorded twice.':
    "Nta gisubizo cyaje, bityo ntibizwi niba ubwishyu bwanditswe. Kanda Kongera kugerageza: hoherezwa nimero y'ubwishyu imwe, bityo ubwishyu ntibushobora kwandikwa kabiri.",
  'This payment was already sent once with these details. To record a different amount or method, close this dialog and start a new payment.':
    "Ubu bwishyu bwamaze koherezwa rimwe n'aya makuru. Kugira ngo wandike andi mafaranga cyangwa ubundi buryo, funga iri dirishya utangire ubwishyu bushya.",
  'Record a payment': 'Kwandika ubwishyu',
  Retry: 'Kongera kugerageza',
  '{farmerName}, {seasonName}: {outstanding} outstanding, of which {pending} is waiting for confirmation.':
    '{farmerName}, {seasonName}: hasigaye kwishyurwa {outstanding}, muri yo {pending} ategereje kwemezwa.',
  'the amount': 'amafaranga',
  'Choose how it was paid.': 'Hitamo uburyo byishyuwemo.',
  'Choose…': 'Hitamo…',
  'Transaction reference {reference}. It counts only after confirmation.':
    "Nimero y'ubwishyu {reference}. Bubarwa ari uko bumaze kwemezwa.",
  // features/contributions/contributionFields.js
  'Enter {label}.': 'Andika {label}.',
  'Enter at least 0.01, with at most 10 digits before the point and 2 after.':
    "Andika nibura 0.01, utarengeje imibare 10 mbere y'akadomo na 2 nyuma yako.",
  'Mobile money': 'Amafaranga yo kuri telefoni',
  'Bank transfer': 'Kohereza kuri banki',
  // features/dashboard/DashboardCard.jsx
  'Loading {title}': 'Birimo gufunguka: {title}',
  // features/dashboard/FarmerDashboard.jsx
  'My profile': 'Umwirondoro wanjye',
  'Open my profile': 'Gufungura umwirondoro wanjye',
  'No season has been created yet.': 'Nta gihembwe kirashyirwaho.',
  '{startsOn} – {endsOn} · inputs distributed {distributionDate}':
    '{startsOn} – {endsOn} · inyongeramusaruro zitangwa {distributionDate}',
  'See the offerings you can enrol in →': 'Reba porogaramu ushobora kwiyandikishamo →',
  'Enrolment is closed for now.': 'Kwiyandikisha birafunze ubu.',
  'My balance': 'Uko umusanzu wanjye uhagaze',
  'Open my contributions': 'Gufungura imisanzu yanjye',
  'No contribution has been set for you yet.': 'Nta musanzu wawe urashyirwaho.',
  '{seasonName}: {paidPercent}% paid': '{seasonName}: hishyuwe {paidPercent}%',
  'My enrolments': 'Aho niyandikishije',
  'Open my enrolments': 'Gufungura aho niyandikishije',
  'You are not enrolled in any programme.': 'Nta porogaramu wiyandikishijemo.',
  'Latest results': 'Ibyavuyemo biheruka',
  'Open my results': 'Gufungura ibyavuyemo byanjye',
  'No result has been published for you yet.': 'Nta byavuyemo byawe biratangazwa.',
  'Grade {grade}': 'Urwego {grade}',
  '{finalScore} points': 'amanota {finalScore}',
  'My permits': 'Impushya zanjye',
  'Open my permits': 'Gufungura impushya zanjye',
  'You have no collection permit yet.': 'Nta ruhushya rwo gufata inyongeramusaruro urabona.',
  'Collect {distributionDate}': 'Gufata ku wa {distributionDate}',
  // features/dashboard/OpenSeasonsCard.jsx
  'Enrolment windows': 'Ibihe byo kwiyandikisha',
  'Search open seasons': 'Gushakisha ibihembwe bifunguye',
  'Season name': "Izina ry'igihembwe",
  'Search a season…': 'Shakisha igihembwe…',
  Search: 'Gushakisha',
  '{count} open season matches “{name}”': 'Igihembwe {count} gifunguye gihuye na “{name}”',
  '{count} open seasons match “{name}”': 'Ibihembwe {count} bifunguye bihuye na “{name}”',
  '{count} season has an open enrolment window': 'Igihembwe {count} gifunguye kwiyandikisha',
  '{count} seasons have an open enrolment window': 'Ibihembwe {count} bifunguye kwiyandikisha',
  'No open season matches this search.': "Nta gihembwe gifunguye gihuye n'ibyo washakishije.",
  'No enrolment window is open.': 'Nta gihe cyo kwiyandikisha gifunguye.',
  'Enrolment open': 'Kwiyandikisha birafunguye',
  'See all {count} →': 'Reba byose ({count}) →',
  'Open seasons →': 'Gufungura ibihembwe →',
  // features/dashboard/StaffDashboards.jsx
  'A role request waits for your decision.': "Hari ubusabe bw'inshingano butegereje icyemezo cyawe.",
  '{count} role requests wait for your decision.': "Hari ubusabe {count} bw'inshingano butegereje icyemezo cyawe.",
  'Open role requests': "Fungura ubusabe bw'inshingano",
  'Only the {limit} newest of {total} offerings are checked.': 'Harebwa gusa porogaramu {limit} ziheruka kuri {total}.',
  'My offerings': 'Porogaramu zanjye',
  'Open my offerings': 'Gufungura porogaramu zanjye',
  'No offering is assigned to you.': 'Nta porogaramu wahawe gukurikirana.',
  enrolled: 'abiyandikishije',
  'Results still in draft': 'Ibyavuyemo bitararangira',
  'draft results to finish and submit': 'ibyavuyemo bitararangira bigomba kuzuzwa no koherezwa',
  'No draft results: every result is submitted.': 'Nta bitararangira: ibyavuyemo byose byoherejwe.',
  'Open an offering to enter scores and submit.': 'Fungura porogaramu wandike amanota hanyuma uyohereze.',
  'Collection permits': 'Impushya zo gufata inyongeramusaruro',
  'Verify a permit': 'Kugenzura uruhushya',
  'At input distribution, check a farmer’s permit number before handing over inputs.':
    "Mu gihe cyo gutanga inyongeramusaruro, banza ugenzure nimero y'uruhushya rw'umuhinzi mbere yo kuzimuha.",
  'Waiting for your approval': 'Bitegereje ko ubyemeza',
  'submitted results to approve or return': 'ibyavuyemo byoherejwe bigomba kwemezwa cyangwa gusubizwa',
  'Nothing is waiting for approval.': 'Nta gitegereje kwemezwa.',
  "Open an offering's results to approve or return them.":
    'Fungura ibyavuyemo bya porogaramu ubyemeze cyangwa ubisubize.',
  'Grades in your district': 'Inzego mu karere kawe',
  'Open the report': 'Gufungura raporo',
  'Published results': 'Ibyavuyemo byatangajwe',
  'Not yet published': 'Bitaratangazwa',
  'Average final score': "Impuzandengo y'amanota ya nyuma",
  Farmers: 'Abahinzi',
  '{cooperatives} cooperatives': 'amakoperative {cooperatives}',
  Active: 'Akora',
  Suspended: "Yahagaritswe by'agateganyo",
  Withdrawn: 'Yavuyemo',
  Retired: 'Yavuyemo burundu',
  'Offering capacity': 'Ubushobozi bwa porogaramu',
  'Capacity used': 'Imyanya yakoreshejwe',
  Enrolled: 'Yiyandikishije',
  'of {maxParticipants} places': 'ku myanya {maxParticipants}',
  'Full offerings': 'Porogaramu zuzuye',
  'of {offerings}': 'kuri {offerings}',
  'Outstanding (RWF)': 'Asigaye kwishyurwa (RWF)',
  Collected: 'Ayakusanyijwe',
  'Pending payments (RWF)': 'Ubwishyu butegereje (RWF)',
  'not counted as paid yet': "ntiburabarwa nk'ubwishyuwe",
  'Outstanding per season': 'Asigaye kwishyurwa kuri buri gihembwe',
  'No contribution has been set yet.': 'Nta musanzu urashyirwaho.',
  '{collectedPercent} collected': 'hakusanyijwe {collectedPercent}',
  'Latest contributions': 'Imisanzu iheruka',
  'Open contributions': 'Gufungura imisanzu',
  'outstanding · {paidPercent}% paid': 'asigaye · hishyuwe {paidPercent}%',
  Accounts: 'Konti',
  'Open users': 'Gufungura abakoresha sisitemu',
  'accounts in total': 'konti zose hamwe',
  'There are no accounts.': 'Nta konti zihari.',
  '{role} · created {date}': '{role} · yafunguwe {date}',
  'Latest audit events': 'Ibikorwa biheruka',
  'Open the audit log': "Gufungura igitabo cy'ibyakozwe",
  unknown: 'ntabwo bizwi',
  // features/enrolment/CancelEnrolmentDialog.jsx
  'Cancel this enrolment?': 'Guhagarika uku kwiyandikisha?',
  'Keep enrolment': 'Kugumana ubwiyandikishe',
  'Cancel enrolment': 'Guhagarika ubwiyandikishe',
  '{farmer} will leave {programme} ({season}), and the place goes back to the offering.':
    '{farmer} azava muri {programme} ({season}), umwanya usubire muri porogaramu.',
  'Reason (optional)': 'Impamvu (si ngombwa)',
  "At most 500 characters. Kept in the enrolment's record.":
    "Ntukarenze inyuguti 500. Bibikwa mu makuru y'ubwiyandikishe.",
  'Give the reason for cancelling.': 'Andika impamvu yo guhagarika.',
  // features/enrolment/EligibilityChecklist.jsx
  Eligibility: 'Ibisabwa ngo wiyandikishe',
  'Not known yet: ': 'Ntibiramenyekana: ',
  'Yes: ': 'Yego: ',
  'No: ': 'Oya: ',
  // features/enrolment/EnrolmentPage.jsx
  'Loading the enrolment': 'Ubwiyandikishe burimo gufunguka',
  '← Offering enrolments': '← Abiyandikishije muri porogaramu',
  '← My enrolments': '← Aho niyandikishije',
  'Membership number': "Nimero y'umunyamuryango",
  'Crop programme': "Porogaramu y'igihingwa",
  Hectares: 'Hegitari',
  '{hectares} ha': 'ha {hectares}',
  Cancelled: 'Byahagaritswe',
  'Enrolment of {farmerName}': 'Ubwiyandikishe bwa {farmerName}',
  'Get permit': 'Gusaba uruhushya',
  // features/enrolment/MyEnrolmentsPage.jsx
  Programme: 'Porogaramu',
  'Reason: {cancellationReason}': 'Impamvu: {cancellationReason}',
  'Get the permit for {programmeName}': 'Gusaba uruhushya rwa {programmeName}',
  'Cancel {programmeName}': 'Guhagarika {programmeName}',
  'The crop programmes you are enrolled in, season by season.':
    "Porogaramu z'ibihingwa wiyandikishijemo, igihembwe ku kindi.",
  All: 'Byose',
  'No enrolments match these filters.': "Nta bwiyandikishe buhuye n'ibyo wahisemo.",
  'You have not enrolled in any programme yet.': 'Nta porogaramu uriyandikishamo.',
  // features/enrolment/OfferingCard.jsx
  '{seasonName} · {hectaresPerParticipant} ha · Field Officer {fieldOfficerUsername}':
    '{seasonName} · ha {hectaresPerParticipant} · Umukozi wo mu murima {fieldOfficerUsername}',
  '{met} of {total} met': '{met} kuri {total} byujujwe',
  Full: 'Yuzuye',
  'See my enrolments': 'Reba aho niyandikishije',
  Enrol: 'Kwiyandikisha',
  'The checklist is a guide; the system decides when you enrol.':
    'Uru rutonde ni ubuyobozi gusa; sisitemu ni yo ifata icyemezo igihe wiyandikisha.',
  // features/enrolment/OfferingEnrolmentsTab.jsx
  'Membership no.': "Nimero y'umunyamuryango",
  Scores: 'Amanota',
  'Scores of {farmerName}': 'Amanota ya {farmerName}',
  'Cancel the enrolment of {farmerName}': 'Guhagarika ubwiyandikishe bwa {farmerName}',
  'Enrolled farmers': 'Abahinzi biyandikishije',
  'No farmer has enrolled yet.': 'Nta muhinzi uriyandikisha.',
  'No cancelled enrolments.': 'Nta bwiyandikishe bwahagaritswe.',
  // features/enrolment/OfferingsForMePage.jsx
  'Enrolled in {programmeName}, {seasonName} ({hectares} ha)':
    'Wiyandikishije muri {programmeName}, {seasonName} (ha {hectares})',
  'Offerings for me': 'Porogaramu nakwiyandikishamo',
  'Crop programmes offered in your district. Check what you need, then enrol.':
    "Porogaramu z'ibihingwa zitangwa mu karere kawe. Reba ibyo usabwa, hanyuma wiyandikishe.",
  'No offerings in your district for this season.': 'Nta porogaramu iri mu karere kawe muri iki gihembwe.',
  'No offerings in your district yet.': 'Nta porogaramu iraboneka mu karere kawe.',
  'Checking the offerings for you': 'Harimo kurebwa porogaramu zikubereye',
  'Ordered by how many requirements you meet: those you can enrol in come first.':
    'Zikurikirana hakurikijwe ibyo wujuje: izo ushobora kwiyandikishamo ziza mbere.',
  'Enrol in {programmeName}, {seasonName}?': 'Kwiyandikisha muri {programmeName}, {seasonName}?',
  'You will farm {land} under this programme, with Field Officer {officer}. You can cancel while the enrolment window is open.':
    "Uzahinga {land} muri iyi porogaramu, ukurikiranwa n'umukozi wo mu murima {officer}. Ushobora kubihagarika igihe cyo kwiyandikisha kikiri gifunguye.",
  // features/enrolment/eligibility.js
  'Checking…': 'Birimo kugenzurwa…',
  'Enrolment window open': 'Igihe cyo kwiyandikisha kirafunguye',
  'Enrolment for {name} is open.': 'Kwiyandikisha mu gihembwe {name} birafunguye.',
  'Enrolment for {name} is closed.': 'Kwiyandikisha mu gihembwe {name} birafunze.',
  'Your status is Active': 'Imimerere yawe ni: Akora',
  'You are Active.': 'Uri mu bakora.',
  'Your status is {status}.': 'Imimerere yawe ni: {status}.',
  'At least 30% of the contribution paid': "Nibura 30% by'umusanzu byishyuwe",
  'No input contribution is recorded for you in {seasonName}.':
    "Nta musanzu w'inyongeramusaruro wanditswe kuri wowe muri {seasonName}.",
  'You have paid {paidPercent}% of the {seasonName} contribution.':
    "Wishyuye {paidPercent}% by'umusanzu wa {seasonName}.",
  'Prerequisite trainings completed': 'Amahugurwa asabwa yararangiye',
  'All prerequisite trainings completed.': 'Amahugurwa yose asabwa yararangiye.',
  'Still needed: {trainings}.': 'Haracyakenewe: {trainings}.',
  'Places left': 'Imyanya isigaye',
  '{remainingPlaces} of {maxParticipants} places left.': 'Hasigaye imyanya {remainingPlaces} kuri {maxParticipants}.',
  'This offering is full.': 'Iyi porogaramu yuzuye.',
  // features/enrolment/useCancelEnrolment.js
  'Enrolment in {programmeName} ({seasonName}) cancelled':
    'Ubwiyandikishe muri {programmeName} ({seasonName}) bwahagaritswe',
  // features/errors/ForbiddenPage.jsx
  'Not available to you': 'Ntiwemerewe kuyibona',
  'Your role does not include access to this page. If you need it for your work, ask the system administrator.':
    'Inshingano yawe ntikwemerera kubona iyi paji. Niba uyikeneye mu kazi, baza umuyobozi wa sisitemu.',
  'Back to the dashboard': 'Gusubira ahabanza',
  // features/errors/NotFoundPage.jsx
  'Page not found': 'Paji ntiyabonetse',
  'The address you opened does not exist in ACMS.': 'Aderesi wafunguye ntiba muri ACMS.',
  'Back to the start page': 'Gusubira ahabanza',
  // features/errors/PageError.jsx
  Error: 'Ikosa',
  'Something went wrong': 'Habaye ikibazo',
  'This page stopped because of an unexpected error. Reload it to try again. If it happens again, tell the system administrator what you were doing.':
    'Iyi paji yahagaze kubera ikosa ritari ryitezwe. Yongere uyifungure. Nibyongera kuba, bwira umuyobozi wa sisitemu icyo wakoraga.',
  'Reload the page': 'Kongera gufungura paji',
  'Technical details': 'Ibisobanuro bya tekiniki',
  // features/farmers/ChangeStatusDialog.jsx
  'Change the status of {fullName}': 'Guhindura imimerere ya {fullName}',
  'Retire farmer': 'Kumukuramo burundu',
  'Change status': 'Guhindura imimerere',
  'Current status: {status}': "Imimerere y'ubu: {status}",
  'New status': 'Imimerere mishya',
  'Choose a status…': 'Hitamo imimerere…',
  'Retirement is final. Once {fullName} is retired, the status can never be changed again.':
    'Gukurwamo burundu ntibisubirwaho. {fullName} namara gukurwamo burundu, imimerere ye ntizongera guhinduka.',
  // features/farmers/EditFarmerDialog.jsx
  'Edit {fullName}': 'Guhindura {fullName}',
  'Phone number (optional)': 'Nimero ya telefoni (si ngombwa)',
  'The national ID and the cooperative cannot be changed after registration.':
    'Indangamuntu na koperative ntibishobora guhindurwa nyuma yo kwandikwa.',
  // features/farmers/FarmerDetailPage.jsx
  Trainings: 'Amahugurwa',
  'Missing prerequisites': 'Amahugurwa abura',
  Results: 'Ibyavuyemo',
  'Loading the farmer': 'Umuhinzi arimo gufunguka',
  '← Farmers': '← Abahinzi',
  // features/farmers/FarmerDetailsCard.jsx
  'National ID': 'Indangamuntu',
  'Phone number': 'Nimero ya telefoni',
  Cooperative: 'Koperative',
  'Farmer details': "Amakuru y'umuhinzi",
  // features/farmers/FarmerDetailsTab.jsx
  'Farmer details saved': "Amakuru y'umuhinzi yabitswe",
  Edit: 'Guhindura',
  // features/farmers/FarmerResultsTab.jsx
  Draft: 'Bitararangira',
  Submitted: 'Byoherejwe',
  Published: 'Byatangajwe',
  'Season results': "Ibyavuyemo by'igihembwe",
  'Final score': 'Amanota ya nyuma',
  Grade: 'Urwego',
  'No results you can see for this farmer yet.': "Nta byavuyemo by'uyu muhinzi ushobora kubona.",
  // features/farmers/FarmerStatusTab.jsx
  'Status changed to {status}': 'Imimerere yahindutse: {status}',
  "Can be changed to: {statuses}. Only the Union Registrar changes a farmer's status.":
    "Ishobora guhinduka: {statuses}. Umwanditsi w'Ihuriro ni we wenyine uhindura imimerere y'umuhinzi.",
  // features/farmers/FarmerTrainingsTab.jsx
  '{trainingName} recorded': '{trainingName} yanditswe',
  'Completed trainings': 'Amahugurwa yarangiye',
  'Record training': 'Kwandika amahugurwa',
  // features/farmers/FarmersListPage.jsx
  Name: 'Izina',
  Registered: 'Yanditswe',
  "Search the Union's registered farmers.": 'Shakisha abahinzi banditswe mu Ihuriro.',
  'Register farmer': 'Kwandika umuhinzi',
  'Search farmers': 'Gushakisha abahinzi',
  'Choose a district first.': 'Banza uhitemo akarere.',
  'All cooperatives': 'Amakoperative yose',
  'All statuses': 'Imimerere yose',
  Clear: 'Gusiba',
  'No farmers match this search.': "Nta muhinzi uhuye n'ibyo washakishije.",
  'No farmers registered yet.': 'Nta muhinzi uranditswe.',
  // features/farmers/MissingPrerequisitesTab.jsx
  'Missing prerequisite trainings': 'Amahugurwa asabwa abura',
  'Programmes of {districtName} district': 'Porogaramu zo mu karere ka {districtName}',
  'Choose a programme…': 'Hitamo porogaramu…',
  'Checking the trainings': 'Amahugurwa arimo kugenzurwa',
  'None missing: {fullName} has completed every prerequisite training of {programmeName}.':
    'Nta kibura: {fullName} yarangije amahugurwa yose asabwa muri {programmeName}.',
  '{fullName} still needs this training to enrol in {programmeName}:':
    '{fullName} aracyakeneye aya mahugurwa kugira ngo yiyandikishe muri {programmeName}:',
  '{fullName} still needs these trainings to enrol in {programmeName}:':
    '{fullName} aracyakeneye aya mahugurwa kugira ngo yiyandikishe muri {programmeName}:',
  'Missing trainings': 'Amahugurwa abura',
  // features/farmers/MyProfilePage.jsx
  'Your membership record with the Rwanda Cooperative Union.':
    "Umwirondoro wawe w'umunyamuryango mu Ihuriro ry'Amakoperative mu Rwanda.",
  'Loading your profile': 'Umwirondoro wawe urimo gufunguka',
  'My completed trainings': 'Amahugurwa narangije',
  'If any of these details are wrong, ask the Union Registrar to correct them.':
    "Niba hari amakuru atari yo, saba Umwanditsi w'Ihuriro kuyakosora.",
  // features/farmers/RecordTrainingDialog.jsx
  'Record a completed training': 'Kwandika amahugurwa yarangiye',
  Record: 'Kwandika',
  Training: 'Amahugurwa',
  'Choose a training.': 'Hitamo amahugurwa.',
  'Choose a training…': 'Hitamo amahugurwa…',
  'Completed on': 'Yarangiye ku wa',
  'Enter the completion date.': 'Andika itariki yarangiriyeho.',
  'The completion date cannot be in the future.': 'Itariki yarangiriyeho ntishobora kuba iyo mu gihe kizaza.',
  // features/farmers/RegisterFarmerPage.jsx
  '16 digits': 'Imibare 16',
  '{fullName} registered with membership number {membershipNumber}':
    "{fullName} yanditswe kuri nimero y'umunyamuryango {membershipNumber}",
  'The membership number is created by the system when you save.':
    "Nimero y'umunyamuryango itangwa na sisitemu iyo ubitse.",
  'This district has no cooperatives yet (Reference data).': 'Aka karere nta koperative karagira (Amakuru shingiro).',
  'Choose a cooperative.': 'Hitamo koperative.',
  'Choose a cooperative…': 'Hitamo koperative…',
  // features/farmers/TrainingRecordsTable.jsx
  'No completed trainings recorded yet.': 'Nta mahugurwa yarangiye aranditswe.',
  // features/farmers/farmerRules.js
  'Enter the full name.': 'Andika amazina yose.',
  'Enter the national ID.': "Andika nimero y'indangamuntu.",
  'The national ID has exactly 16 digits.': "Nimero y'indangamuntu igira imibare 16 yuzuye.",
  'Use 9 to 15 digits, optionally starting with +.': 'Koresha imibare 9 kugeza kuri 15, ishobora gutangizwa na +.',
  // features/farmers/farmerStatus.js
  'May enrol in programmes and receive collection permits when the other conditions are met.':
    'Yemerewe kwiyandikisha muri porogaramu no guhabwa impushya zo gufata inyongeramusaruro iyo ibindi bisabwa byuzuye.',
  'May not enrol or receive a collection permit while suspended.':
    'Ntashobora kwiyandikisha cyangwa guhabwa uruhushya rwo gufata inyongeramusaruro igihe agihagaritswe.',
  'Has left the Union; may not enrol or receive a collection permit. Can be reactivated.':
    'Yavuye mu Ihuriro; ntashobora kwiyandikisha cyangwa guhabwa uruhushya rwo gufata inyongeramusaruro. Ashobora kugarurwa.',
  'Final: the status can no longer be changed.': 'Ntibisubirwaho: imimerere ntishobora guhinduka ukundi.',
  // features/home/HomePage.jsx
  'Your farm, this season': 'Umurima wawe, muri iki gihembwe',
  'Find an offering': 'Gushaka porogaramu',
  'Your fields, from seed to score': 'Imirima yawe, kuva ku mbuto kugera ku manota',
  'My assigned offerings': 'Porogaramu nahawe gukurikirana',
  'Good results start with a careful check': 'Umusaruro mwiza utangirira ku igenzura ryitondewe',
  'Review offerings': 'Gusuzuma porogaramu',
  'See the grades': 'Reba inzego',
  'Register a farmer': 'Kwandika umuhinzi',
  'Plan the seasons': 'Gutegura ibihembwe',
  'Every contribution, accounted for': 'Buri musanzu urabaruwe',
  'See what is owed': 'Reba ibisigaye kwishyurwa',
  'The right access for the right people': 'Uburenganzira bukwiye ku bantu bakwiye',
  'Read the audit log': "Gusoma igitabo cy'ibyakozwe",
  Dashboard: 'Ahabanza',
  'Welcome, {username} · {role}': 'Murakaza neza, {username} · {role}',
  'The menu shows what your role can open.': 'Menu yerekana ibyo inshingano yawe yemerewe gufungura.',
  // features/inspections/InspectionDialog.jsx
  'Edit {name}': 'Guhindura {name}',
  'Add an inspection': 'Kongeramo igenzura',
  Add: 'Kongeramo',
  'Soil and land preparation': "Gutegura ubutaka n'umurima",
  'Enter a name.': 'Andika izina.',
  'Maximum score': 'Amanota ntarengwa',
  'Enter the maximum score.': 'Andika amanota ntarengwa.',
  'Enter at least 0.01, with at most 4 digits before the point and 2 after.':
    "Andika nibura 0.01, utarengeje imibare 4 mbere y'akadomo na 2 nyuma yako.",
  'Weight (%)': 'Uburemere (%)',
  '{freeWeight}% of the 100% is still free.': 'Hasigaye {freeWeight}% kuri 100%.',
  'Enter the weight.': 'Andika uburemere.',
  'Enter a percentage from 0.01 to 100, with at most 2 decimals.':
    "Andika ijanisha kuva kuri 0.01 kugeza ku 100, ritarengeje imibare 2 nyuma y'akadomo.",
  // features/inspections/OfferingInspectionsTab.jsx
  'Results of this offering have been submitted, so its inspections can no longer change (they decide the scores).':
    "Ibyavuyemo by'iyi porogaramu byaroherejwe, bityo amagenzura yayo ntashobora guhinduka ukundi (ni yo agena amanota).",
  'Inspection {name} saved': 'Igenzura {name} ryabitswe',
  'Inspection {name} deleted': 'Igenzura {name} ryasibwe',
  Inspection: 'Igenzura',
  Weight: 'Uburemere',
  'Delete {name}': 'Gusiba {name}',
  Delete: 'Gusiba',
  'Weights total {total} of 100%': 'Uburemere bwose ni {total} kuri 100%',
  Complete: 'Byuzuye',
  'Not complete': 'Ntibyuzuye',
  Frozen: 'Ntibigihinduka',
  'Add inspection': 'Kongeramo igenzura',
  Inspections: 'Amagenzura',
  'No inspections defined yet.': 'Nta genzura rirashyirwaho.',
  'Delete {name}?': 'Gusiba {name}?',
  'The inspection is removed from this offering. Its weight becomes free again.':
    'Igenzura rikurwa muri iyi porogaramu. Uburemere bwaryo burongera buboneke.',
  // features/offerings/EditOfferingDialog.jsx
  '{fieldOfficerUsername} (no longer available)': '{fieldOfficerUsername} (ntakiboneka)',
  'Edit {programmeName}, {seasonName}': 'Guhindura {programmeName}, {seasonName}',
  'Loading the Field Officers': 'Abakozi bo mu murima barimo gufunguka',
  'Field Officer': 'Umukozi wo mu murima',
  'Enabled Field Officers of {districtName}.': 'Abakozi bo mu murima bakora muri {districtName}.',
  'Choose a Field Officer.': 'Hitamo umukozi wo mu murima.',
  'Hectares per participant': 'Hegitari kuri buri wiyandikishije',
  'Cannot change: {enrolledCount} farmer(s) already enrolled with this land size.':
    'Ntibishobora guhinduka: abahinzi {enrolledCount} bamaze kwiyandikisha kuri ubu buso.',
  'Maximum participants': "Umubare ntarengwa w'abiyandikisha",
  '{enrolledCount} already enrolled: the maximum cannot go below that.':
    'Abamaze kwiyandikisha ni {enrolledCount}: umubare ntarengwa ntushobora kujya munsi yabo.',
  // features/offerings/MyOfferingsPage.jsx
  'The offerings you are the Field Officer for: you inspect and score their farmers.':
    'Porogaramu ubereye umukozi wo mu murima: ugenzura abahinzi bazirimo ukabaha amanota.',
  'You are not assigned to any offering yet.': 'Nta porogaramu urahabwa gukurikirana.',
  // features/offerings/NewOfferingPage.jsx
  '{programmeName} offered in {seasonName}': '{programmeName} yashyizwe mu gihembwe {seasonName}',
  '← Offerings': "← Porogaramu z'igihembwe",
  'New offering': "Porogaramu nshya y'igihembwe",
  'Offer a crop programme in a season, with its Field Officer.':
    "Shyira porogaramu y'igihingwa mu gihembwe, hamwe n'umukozi wo mu murima uyikurikirana.",
  'This district has no crop programmes yet (Reference data).':
    "Aka karere nta porogaramu y'igihingwa karagira (Amakuru shingiro).",
  'Choose a crop programme.': "Hitamo porogaramu y'igihingwa.",
  'This district has no enabled Field Officer. Ask the administrator to create one.':
    'Aka karere nta mukozi wo mu murima ukora gafite. Saba umuyobozi wa sisitemu kumwandika.',
  'Enabled Field Officers of the chosen district.': 'Abakozi bo mu murima bakora mu karere wahisemo.',
  'Choose a Field Officer…': 'Hitamo umukozi wo mu murima…',
  '{name} allows at most {maxLandHectares} ha per farmer.':
    '{name} yemera ha {maxLandHectares} ntarengwa kuri buri muhinzi.',
  'Set by the seed and fertiliser stock available.': "Bigenwa n'imbuto n'ifumbire bihari.",
  'Create offering': 'Gukora porogaramu',
  // features/offerings/OfferingOverviewTab.jsx
  '{hectaresPerParticipant} ha': 'ha {hectaresPerParticipant}',
  'Enrolled / maximum': 'Abiyandikishije / ntarengwa',
  // features/offerings/OfferingPage.jsx
  Overview: 'Incamake',
  Enrolments: 'Abiyandikishije',
  'Offering saved': 'Porogaramu yabitswe',
  'Loading the offering': 'Porogaramu irimo gufunguka',
  '{districtName} district': 'Akarere ka {districtName}',
  Offering: "Porogaramu y'igihembwe",
  // features/offerings/OfferingsListPage.jsx
  Offerings: "Porogaramu z'igihembwe",
  'Crop programmes offered in each season, with their Field Officer and places.':
    "Porogaramu z'ibihingwa zitangwa muri buri gihembwe, umukozi wo mu murima uzikurikirana n'imyanya yazo.",
  'All programmes': 'Porogaramu zose',
  'No offerings match these filters.': "Nta porogaramu ihuye n'ibyo wahisemo.",
  'No offerings yet.': 'Nta porogaramu irashyirwaho.',
  // features/offerings/OfferingsTable.jsx
  'Programme offerings': "Porogaramu z'igihembwe",
  'Ha per farmer': 'Ha kuri buri muhinzi',
  'Enrolled / max': 'Abiyandikishije / ntarengwa',
  // features/offerings/SeasonFilter.jsx
  'All seasons': 'Ibihembwe byose',
  // features/offerings/offeringRules.js
  'Enter the hectares per participant.': 'Andika hegitari kuri buri wiyandikishije.',
  'Enter the maximum number of participants.': "Andika umubare ntarengwa w'abiyandikisha.",
  'Enter a whole number from 1 to 100,000.': 'Andika umubare wuzuye kuva kuri 1 kugeza ku 100,000.',
  // features/permits/GetPermitDialog.jsx
  'Collection permit: {programmeName}, {seasonName}':
    'Uruhushya rwo gufata inyongeramusaruro: {programmeName}, {seasonName}',
  'Asking for the permit': 'Uruhushya rurimo gusabwa',
  'Your permit has been issued. Show this number at the store on the distribution day.':
    'Uruhushya rwawe rwatanzwe. Erekana iyi nimero ku bubiko ku munsi wo gutanga inyongeramusaruro.',
  'You already have this permit for this enrolment. It is the same number as before.':
    "Usanzwe ufite uru ruhushya kuri ubu bwiyandikishe. Ni nimero imwe n'iya mbere.",
  'See and print my permits': 'Reba kandi ucape impushya zanjye',
  // features/permits/MyPermitsPage.jsx
  'Show the permit number at the store on the distribution day.':
    "Erekana nimero y'uruhushya ku bubiko ku munsi wo gutanga inyongeramusaruro.",
  Print: 'Gucapa',
  'Loading your permits': 'Impushya zawe zirimo gufunguka',
  'No permits yet. Get one from My enrolments once your contribution is fully paid.':
    'Nta ruhushya urabona. Rusabe uciye muri “Aho niyandikishije” umaze kwishyura umusanzu wose.',
  // features/permits/PermitAttemptsPage.jsx
  Issued: 'Rwatanzwe',
  'Already issued': 'Rwari rwaratanzwe',
  Refused: 'Rwanzwe',
  'Permit attempts': 'Impushya zasabwe',
  'Every request for a collection permit, issued or refused.':
    "Buri busabe bw'uruhushya rwo gufata inyongeramusaruro, rwatanzwe cyangwa rwanzwe.",
  'Enrolment number': "Nimero y'ubwiyandikishe",
  Filter: 'Kuyungurura',
  'All outcomes': 'Uko byagenze kose',
  Enrolment: 'Ubwiyandikishe',
  'No permit attempts match these filters.': "Nta busabe bw'uruhushya buhuye n'ibyo wahisemo.",
  // features/permits/PermitCard.jsx
  'Permit {permitNumber}': 'Uruhushya {permitNumber}',
  'Collection permit': 'Uruhushya rwo gufata inyongeramusaruro',
  'Distribution day': 'Umunsi wo gutanga inyongeramusaruro',
  // features/permits/VerifyPermitPage.jsx
  "Type the number printed on the farmer's permit.": "Andika nimero iri ku ruhushya rw'umuhinzi.",
  'Permit number': "Nimero y'uruhushya",
  Check: 'Kugenzura',
  'Verification result': 'Ibyavuye mu igenzura',
  'No permit has the number {notFound}.': 'Nta ruhushya rufite nimero {notFound}.',
  Problems: 'Ibibazo',
  // features/permits/permitNumber.js
  'Enter the permit number.': "Andika nimero y'uruhushya.",
  'Permit numbers never contain I, L, O, 0 or 1, as they are easy to confuse. Check the number on the permit again.':
    "Nimero z'impushya ntizijya zibamo I, L, O, 0 cyangwa 1, kuko byoroshye kubyitiranya. Ongera urebe nimero iri ku ruhushya.",
  'A permit number looks like CP-ABCD-EFGH-JKMN: CP, then three groups of four letters or digits.':
    "Nimero y'uruhushya isa na CP-ABCD-EFGH-JKMN: CP, hanyuma amatsinda atatu y'inyuguti cyangwa imibare bine.",
  // features/reference/CooperativesTab.jsx
  'Cooperative {name} created': 'Koperative {name} yanditswe',
  'Cooperative renamed to {name}': 'Koperative yahinduriwe izina: {name}',
  'Rename {name}': 'Guhindura izina rya {name}',
  Rename: 'Guhindura izina',
  'New cooperative': 'Koperative nshya',
  Cooperatives: 'Amakoperative',
  'No cooperatives yet in this district.': 'Nta koperative iraba muri aka karere.',
  // features/reference/DistrictFilter.jsx
  'You see your own district only.': 'Ubona akarere kawe gusa.',
  'All districts': 'Uturere twose',
  // features/reference/DistrictsTab.jsx
  "District names come from Rwanda's official list. Only correct a spelling to the official name: any other name makes the system add the official district again at its next start-up, as a separate, empty district.":
    "Amazina y'uturere ava ku rutonde rwemewe rw'u Rwanda. Kosora gusa imyandikire uyihuze n'izina ryemewe: irindi zina ryose rituma sisitemu yongera kwandika akarere kemewe ubutaha itangiye, nk'akandi karere karimo ubusa.",
  'District renamed to {name}': 'Akarere kahinduriwe izina: {name}',
  Province: 'Intara',
  'All provinces': 'Intara zose',
  Districts: 'Uturere',
  'No districts match this filter.': "Nta karere gahuye n'ibyo wahisemo.",
  // features/reference/GradingScalePage.jsx
  'Grading scale saved': "Igipimo cy'inzego cyabitswe",
  'One band must start at 0, so that every score gets a grade.':
    'Icyiciro kimwe kigomba gutangirira kuri 0, kugira ngo buri manota abone urwego.',
  'Grading scale': "Igipimo cy'inzego",
  'How a final score (0 to 100) becomes a quality grade when results are published.':
    "Uko amanota ya nyuma (0 kugeza ku 100) ahinduka urwego rw'ubwiza igihe ibyavuyemo bitangajwe.",
  'Edit scale': 'Guhindura igipimo',
  'From score': 'Guhera ku manota',
  Description: 'Ibisobanuro',
  'No grading scale has been defined yet.': "Nta gipimo cy'inzego kirashyirwaho.",
  'Band {number}': 'Icyiciro {number}',
  'Required.': 'Birasabwa.',
  'Max 5 characters.': 'Ntukarenze inyuguti 5.',
  'Used twice.': 'Byakoreshejwe kabiri.',
  'Description (optional)': 'Ibisobanuro (si ngombwa)',
  'Max 100 characters.': 'Ntukarenze inyuguti 100.',
  'Remove band {number}': 'Gukuraho icyiciro {number}',
  Remove: 'Gukuraho',
  'Add band': 'Kongeramo icyiciro',
  'Save scale': 'Kubika igipimo',
  'Up to {max} bands. Saving replaces the whole scale.': 'Ntukarenze ibyiciro {max}. Kubika bisimbura igipimo cyose.',
  // features/reference/NameDialog.jsx
  'Use at most {maxLength} characters.': 'Ntukarenze inyuguti {maxLength}.',
  // features/reference/ProgrammeDetailPage.jsx
  'Prerequisite training added': 'Amahugurwa asabwa yongeweho',
  'Prerequisite training removed': 'Amahugurwa asabwa yakuweho',
  'Crop programme renamed to {name}': "Porogaramu y'igihingwa yahinduriwe izina: {name}",
  'Loading the crop programme': "Porogaramu y'igihingwa irimo gufunguka",
  '← Crop programmes': "← Porogaramu z'ibihingwa",
  'Crop programme of {districtName} district': "Porogaramu y'igihingwa yo mu karere ka {districtName}",
  'Prerequisite trainings': 'Amahugurwa asabwa',
  'A farmer must have completed all of these trainings to enrol in this programme.':
    'Umuhinzi agomba kuba yararangije aya mahugurwa yose kugira ngo yiyandikishe muri iyi porogaramu.',
  'Training to add': 'Amahugurwa yongerwaho',
  'All trainings are already linked': 'Amahugurwa yose yamaze gushyirwamo',
  'Add training': 'Kongeramo amahugurwa',
  'Remove {name}': 'Gukuraho {name}',
  'No prerequisite trainings: any active farmer may enrol.':
    'Nta mahugurwa asabwa: umuhinzi wese ukora ashobora kwiyandikisha.',
  'Remove prerequisite training?': 'Gukuraho amahugurwa asabwa?',
  'Farmers will no longer need {training} to enrol in {programme}.':
    'Abahinzi ntibazongera gusabwa {training} kugira ngo biyandikishe muri {programme}.',
  // features/reference/ProgrammesTab.jsx
  'Crop programme {name} created': "Porogaramu y'igihingwa {name} yanditswe",
  None: 'Nta na kimwe',
  'New crop programme': "Porogaramu nshya y'igihingwa",
  'Crop programmes': "Porogaramu z'ibihingwa",
  'No crop programmes yet in this district.': "Nta porogaramu y'igihingwa iraba muri aka karere.",
  // features/reference/ReferencePage.jsx
  'Reference data': 'Amakuru shingiro',
  'Districts, cooperatives, crop programmes and trainings used across ACMS.':
    "Uturere, amakoperative, porogaramu z'ibihingwa n'amahugurwa bikoreshwa muri ACMS yose.",
  // features/reference/TrainingsTab.jsx
  'Training {name} created': 'Amahugurwa {name} yanditswe',
  'Training renamed to {name}': 'Amahugurwa yahinduriwe izina: {name}',
  'New training': 'Amahugurwa mashya',
  'No trainings yet.': 'Nta mahugurwa arandikwa.',
  // features/reports/CapacityReport.jsx
  'No programme offerings match these filters.': "Nta porogaramu y'igihembwe ihuye n'ibyo wahisemo.",
  '{cancelled} cancelled': '{cancelled} byahagaritswe',
  'Hectares enrolled': 'Hegitari zanditswe',
  'Enrolled and places left per offering': "Abiyandikishije n'imyanya isigaye kuri buri porogaramu",
  '{fieldOfficerUsername} · {capacityUsedPercent} used': '{fieldOfficerUsername} · hakoreshejwe {capacityUsedPercent}',
  'No field officer': 'Nta mukozi wo mu murima',
  Places: 'Imyanya',
  'offerings (newest season first)': 'porogaramu (igihembwe giheruka kibanza)',
  'Enrolments and capacity per offering': "Abiyandikishije n'imyanya kuri buri porogaramu",
  '{offerings} offerings': 'porogaramu {offerings}',
  'Field officer': 'Umukozi wo mu murima',
  Used: 'Byakoreshejwe',
  // features/reports/ContributionsReport.jsx
  'Confirmed paid': 'Ubwishyu bwemejwe',
  '{v} RWF': '{v} RWF',
  'Amount due (RWF)': 'Agomba kwishyurwa (RWF)',
  '{contributions} contributions': 'imisanzu {contributions}',
  'Confirmed paid (RWF)': 'Ubwishyu bwemejwe (RWF)',
  'Fully paid': 'Yishyuwe yose',
  '{partlyPaid} partly · {unpaid} unpaid': '{partlyPaid} yishyuwe igice · {unpaid} itarishyurwa',
  'Confirmed paid and outstanding (RWF) per season and district':
    "Ubwishyu bwemejwe n'asigaye kwishyurwa (RWF) kuri buri gihembwe n'akarere",
  '{collectedPercent} collected · {pendingPayments} pending':
    'hakusanyijwe {collectedPercent} · {pendingPayments} birategereje',
  'season and district rows': "imirongo y'igihembwe n'akarere",
  'Outstanding contributions per season and district': "Imisanzu isigaye kwishyurwa kuri buri gihembwe n'akarere",
  'Due (RWF)': 'Agomba kwishyurwa (RWF)',
  'Partly paid': 'Yishyuwe igice',
  Unpaid: 'Itarishyurwa',
  // features/reports/FarmersReport.jsx
  'There are no cooperatives in this district.': 'Nta makoperative ari muri aka karere.',
  'Farmers per cooperative, by status': 'Abahinzi muri buri koperative, hakurikijwe imimerere',
  Total: 'Byose hamwe',
  'cooperatives with farmers': 'amakoperative afite abahinzi',
  'Farmers per cooperative': 'Abahinzi muri buri koperative',
  // features/reports/GradesReport.jsx
  'Published results per grade': 'Ibyavuyemo byatangajwe kuri buri rwego',
  'No results are published yet, so there is no grade distribution to show.':
    'Nta byavuyemo biratangazwa, bityo nta kigaragaza inzego gihari.',
  'Grade distribution per offering': 'Uko inzego zigabanyije kuri buri porogaramu',
  'Active enrolments': 'Ubwiyandikishe bukora',
  'Average score': "Impuzandengo y'amanota",
  // features/reports/ReportCharts.jsx
  Legend: "Ibisobanuro by'amabara",
  Share: 'Umugabane',
  'Shares: {shares}': 'Imigabane: {shares}',
  // features/reports/ReportView.jsx
  'District: {name}': 'Akarere: {name}',
  'all districts': 'uturere twose',
  'Season: {name}': 'Igihembwe: {name}',
  'all seasons': 'ibihembwe byose',
  'Preparing the report': 'Raporo irimo gutegurwa',
  'Generated {generatedAt}': 'Yakozwe {generatedAt}',
  'Only the offerings assigned to you are counted.': 'Habarwa gusa porogaramu wahawe gukurikirana.',
  'How this report is calculated': 'Uko iyi raporo ibarwa',
  // features/reports/ReportsPage.jsx
  'Loading reports': 'Raporo zirimo gufunguka',
  Reports: 'Raporo',
  "Management reports, calculated the same way for every district from today's data.":
    "Raporo z'ubuyobozi, zibarwa kimwe kuri buri karere hakoreshejwe amakuru y'uyu munsi.",
  // features/reports/chartColors.js
  'The chart shows {limit} of {total} {what}; the table below lists all of them.':
    'Igishushanyo cyerekana {limit} kuri {total} ({what}); imbonerahamwe iri munsi irimo byose.',
  // features/reports/reportTabs.js
  'Outstanding contributions': 'Imisanzu isigaye kwishyurwa',
  'Grade distribution': 'Uko inzego zigabanyije',
  // features/results/CorrectionDialog.jsx
  'Correct a published score': 'Gukosora amanota yatangajwe',
  Correct: 'Gukosora',
  'Choose the inspection to correct.': 'Hitamo igenzura ryo gukosora.',
  'Choose an inspection…': 'Hitamo igenzura…',
  '{inspectionName} (now {currentScore} of {maxScore})': '{inspectionName} (ubu ni {currentScore} kuri {maxScore})',
  'Corrected score': 'Amanota akosoye',
  '0 to {maxScore}; now {currentScore}.': '0 kugeza kuri {maxScore}; ubu ni {currentScore}.',
  'Kept in the correction history with the original score.': "Bibikwa mu mateka y'ibyakosowe hamwe n'amanota ya mbere.",
  'Give the reason for the correction.': 'Andika impamvu yo gukosora.',
  // features/results/MyResultsPage.jsx
  'My results': 'Ibyavuyemo byanjye',
  'Your published season results, with their quality grade.':
    "Ibyavuyemo byawe byatangajwe muri buri gihembwe, n'urwego rw'ubwiza.",
  'No published results yet. They appear here once the District Agronomist approves them.':
    "Nta byavuyemo biratangazwa. Bigaragara hano iyo Impuguke mu buhinzi y'Akarere imaze kubyemeza.",
  // features/results/OfferingResultsTab.jsx
  'No results with this status.': 'Nta byavuyemo bifite iyi mimerere.',
  'No scores have been entered yet.': 'Nta manota arandikwa.',
  // features/results/ReasonDialog.jsx
  'At most 500 characters. Kept in the record.': 'Ntukarenze inyuguti 500. Bibikwa mu nyandiko.',
  'Give the reason.': 'Andika impamvu.',
  // features/results/ResultPage.jsx
  'Result published: {finalScore} ({grade})': 'Ibyavuyemo byatangajwe: {finalScore} ({grade})',
  'Loading the result': 'Ibyavuyemo birimo gufunguka',
  '← Offering results': '← Ibyavuyemo bya porogaramu',
  '← My results': '← Ibyavuyemo byanjye',
  'Return to draft': 'Gusubiza ngo byuzuzwe',
  'Approve and publish': 'Kwemeza no gutangaza',
  'Correct a score': 'Gukosora amanota',
  'Edit scores': 'Guhindura amanota',
  Corrections: 'Ibyakosowe',
  Score: 'Amanota',
  'corrected; originally {score}': 'yakosowe; yari {score}',
  'No inspections.': 'Nta genzura rihari.',
  'Correction history': "Amateka y'ibyakosowe",
  'No corrections.': 'Nta byakosowe.',
  'Publish the result of {farmerName}?': 'Gutangaza ibyavuyemo bya {farmerName}?',
  'The farmer will see the final score and grade. After publication, a score can change only through a correction with a reason.':
    "Umuhinzi azabona amanota ya nyuma n'urwego. Nyuma yo gutangazwa, amanota ahinduka gusa binyuze mu gukosora gufite impamvu.",
  'Return this result to the Field Officer?': 'Gusubiza ibi byavuyemo umukozi wo mu murima?',
  'It goes back to DRAFT so the Field Officer can change the scores and submit again.':
    'Bisubira kuba ibitararangira, kugira ngo umukozi wo mu murima ahindure amanota yongere abyohereze.',
  'Result returned to draft': 'Ibyavuyemo byasubijwe ngo byuzuzwe',
  'Score corrected; final score now {finalScore} ({grade})':
    'Amanota yakosowe; amanota ya nyuma ubu ni {finalScore} ({grade})',
  // features/results/ScoreEntryPage.jsx
  'Loading the scores': 'Amanota arimo gufunguka',
  'This enrolment was cancelled; no scores can be entered.':
    'Ubu bwiyandikishe bwahagaritswe; nta manota ashobora kwandikwa.',
  'This result is submitted and waiting for the District Agronomist; scores can be changed only while it is a draft.':
    "Ibi byavuyemo byoherejwe kandi bitegereje Impuguke mu buhinzi y'Akarere; amanota ahindurwa gusa igihe bitararangira.",
  'This result is published; scores can be changed only while it is a draft.':
    'Ibi byavuyemo byatangajwe; amanota ahindurwa gusa igihe bitararangira.',
  'Enter at least one score.': 'Andika nibura amanota amwe.',
  'Scores saved as a draft': 'Amanota yabitswe, ntaroherezwa',
  'Result submitted for approval: {finalScore} ({grade})': 'Ibyavuyemo byoherejwe ngo byemezwe: {finalScore} ({grade})',
  'Scores: {farmerName}': 'Amanota: {farmerName}',
  'Open the result': 'Gufungura ibyavuyemo',
  "This offering has no inspections yet. Define them on the offering's Inspections tab.":
    'Iyi porogaramu nta magenzura iragira. Yashyireho mu gice “Amagenzura” cya porogaramu.',
  '0 to {maxScore} · weight {weight}%': '0 kugeza kuri {maxScore} · uburemere {weight}%',
  'Save draft': 'Kubika bitararangira',
  'Submit for approval': 'Kohereza ngo byemezwe',
  'Submit the result of {farmerName}?': 'Kohereza ibyavuyemo bya {farmerName}?',
  Submit: 'Kohereza',
  "The District Agronomist will review it. You will not be able to change the scores unless it is returned to you, and the offering's inspections can no longer change.":
    "Impuguke mu buhinzi y'Akarere izabisuzuma. Ntuzongera guhindura amanota keretse ubisubijwe, kandi amagenzura ya porogaramu ntazongera guhinduka.",
  // features/results/resultFields.js
  'Enter a score.': 'Andika amanota.',
  'Use a number with at most 2 decimals.': "Koresha umubare utarengeje imibare 2 nyuma y'akadomo.",
  'The score must be between 0 and {maxScore}.': 'Amanota agomba kuba hagati ya 0 na {maxScore}.',
  // features/seasons/SeasonDialog.jsx
  'New season': 'Igihembwe gishya',
  'Starts on': 'Gitangira ku wa',
  'Enter the start date.': 'Andika itariki gitangiriraho.',
  'Ends on': 'Kirangira ku wa',
  'Enter the end date.': 'Andika itariki kirangiriraho.',
  'The end must be after the start.': "Itariki kirangiriraho igomba kuba nyuma y'iyo gitangiriraho.",
  'Maximum land per farmer (ha)': 'Ubuso ntarengwa kuri buri muhinzi (ha)',
  'Enter the land limit.': 'Andika ubuso ntarengwa.',
  'Enter more than 0, with at most 2 decimals.': "Andika umubare urenze 0, utarengeje imibare 2 nyuma y'akadomo.",
  'Distribution date': 'Itariki yo gutanga inyongeramusaruro',
  'When inputs are handed out; inside the season.': 'Igihe inyongeramusaruro zitangirwa; mu gihembwe imbere.',
  'Enter the distribution date.': 'Andika itariki yo gutanga inyongeramusaruro.',
  'The distribution date must be inside the season.':
    'Itariki yo gutanga inyongeramusaruro igomba kuba mu gihembwe imbere.',
  // features/seasons/SeasonPage.jsx
  'Season saved': 'Igihembwe cyabitswe',
  'Enrolment window opened': 'Igihe cyo kwiyandikisha cyafunguwe',
  'Enrolment window closed': 'Igihe cyo kwiyandikisha cyafunzwe',
  'Loading the season': 'Igihembwe kirimo gufunguka',
  '← Seasons': '← Ibihembwe',
  'Close enrolment window': 'Gufunga igihe cyo kwiyandikisha',
  'Open enrolment window': 'Gufungura igihe cyo kwiyandikisha',
  "These details can no longer be edited: an enrolment window has been opened for this season, and farmers' enrolments depend on them.":
    "Aya makuru ntashobora guhindurwa ukundi: igihe cyo kwiyandikisha cyafunguwe muri iki gihembwe, kandi ubwiyandikishe bw'abahinzi buyashingiraho.",
  'Land limit per farmer': 'Ubuso ntarengwa kuri buri muhinzi',
  '{maxLandHectares} ha': 'ha {maxLandHectares}',
  'Enrolment window history': "Amateka y'ibihe byo kwiyandikisha",
  Open: 'Birafunguye',
  Closed: 'Birafunze',
  Opened: 'Byafunguwe',
  'Opened by': 'Byafunguwe na',
  'Closed by': 'Byafunzwe na',
  'No enrolment window has been opened for this season yet.':
    'Nta gihe cyo kwiyandikisha kirafungurwa muri iki gihembwe.',
  'Open enrolment for {name}?': 'Gufungura kwiyandikisha muri {name}?',
  'Close enrolment for {name}?': 'Gufunga kwiyandikisha muri {name}?',
  'Open window': 'Gufungura',
  'Close window': 'Gufunga',
  "Farmers will be able to enrol in this season's offerings until you close the window. After the first window is opened, the season's dates and land limit can no longer be edited.":
    "Abahinzi bazashobora kwiyandikisha muri porogaramu z'iki gihembwe kugeza ufunze. Igihe cya mbere kimaze gufungurwa, amatariki n'ubuso ntarengwa by'igihembwe ntibishobora guhindurwa ukundi.",
  'Farmers will no longer be able to enrol. You can open a new window later while the season lasts.':
    'Abahinzi ntibazongera kwiyandikisha. Ushobora kongera gufungura ikindi gihe igihembwe kitararangira.',
  // features/seasons/SeasonsListPage.jsx
  'Season {name} created': 'Igihembwe {name} cyanditswe',
  Seasons: 'Ibihembwe',
  'Growing seasons, their land limit per farmer and their enrolment windows.':
    "Ibihembwe by'ihinga, ubuso ntarengwa kuri buri muhinzi n'ibihe byo kwiyandikisha.",
  'Search seasons': 'Gushakisha ibihembwe',
  'Enrolment window': 'Igihe cyo kwiyandikisha',
  Starts: 'Gitangira',
  Ends: 'Kirangira',
  'Land limit (ha)': 'Ubuso ntarengwa (ha)',
  Distribution: "Itangwa ry'inyongeramusaruro",
  'No seasons match this search.': "Nta gihembwe gihuye n'ibyo washakishije.",
  'No seasons yet.': 'Nta gihembwe kirashyirwaho.',
  // features/seasons/WindowBadge.jsx
  'Enrolment closed': 'Kwiyandikisha birafunze',
  // navigation/features.js: other words people may search for
  'payments, money, fees': 'ubwishyu, amafaranga',
  'accounts, people, roles': 'konti, abantu, inshingano',
  'name, username, email, role, picture, photo, language, dark mode, colours':
    'amazina, izina ukoresha, imeri, inshingano, ifoto, ururimi, ibara ryijimye, amabara',
  'marks, scores, grades': 'amanota, inzego',
  'history, events, logins': 'amateka, ibyabaye, kwinjira',
  // navigation/menu.js
  'My area': 'Ibyanjye',
  Operations: 'Ibikorwa',
  Finance: 'Imari',
  Permits: 'Impushya',
  Insight: 'Isesengura',
  Setup: 'Igenamiterere',
  Administration: 'Ubuyobozi',
  // routes/RequireAuth.jsx
  'Checking your session': 'Hagenzurwa ko winjiye',
  // types/auth.js
  'District Agronomist': "Impuguke mu buhinzi y'Akarere",
  'Union Registrar': "Umwanditsi w'Ihuriro",
  'Finance Officer': 'Umukozi ushinzwe imari',
  'System Administrator': 'Umuyobozi wa sisitemu',
  // Audit log: the names of the events (humanize in features/admin/accountRules.js)
  'Login success': 'Kwinjira byagenze neza',
  'Login failure': 'Kwinjira byanze',
  'Login blocked': 'Kwinjira byahagaritswe',
  'Password changed': "Ijambo ry'ibanga ryahinduwe",
  'Password change failed': "Guhindura ijambo ry'ibanga byanze",
  'Password reset': "Ijambo ry'ibanga ryasimbujwe",
  'Password reset requested': "Hasabwe gusimbuza ijambo ry'ibanga",
  'Password reset failed': "Gusimbuza ijambo ry'ibanga byanze",
  'Email change requested': 'Hasabwe guhindura imeri',
  'Email change failed': 'Guhindura imeri byanze',
  'Email changed': 'Imeri yahinduwe',
  'Username changed': 'Izina ukoresha ryahinduwe',
  'Username change failed': 'Guhindura izina ukoresha byanze',
  'Role requested': 'Hasabwe inshingano',
  'Role request cancelled': "Ubusabe bw'inshingano bwahagaritswe",
  'Role request approved': "Ubusabe bw'inshingano bwemejwe",
  'Role request denied': "Ubusabe bw'inshingano bwanzwe",
  'Demo link created': 'Hakozwe linki ya demo',
  'Demo link turned off': 'Linki ya demo yahagaritswe',
  'Profile updated': 'Umwirondoro wahinduwe',
  'User details changed': "Amakuru y'ukoresha sisitemu yahinduwe",
  'Profile picture changed': "Ifoto y'umwirondoro yahinduwe",
  'Profile picture removed': "Ifoto y'umwirondoro yakuweho",
  'User created': 'Ukoresha sisitemu yanditswe',
  'User registered': 'Ukoresha sisitemu yiyandikishije',
  'User role changed': "Inshingano z'ukoresha sisitemu zahinduwe",
  'User enabled': 'Konti yongeye gukora',
  'User disabled': 'Konti yahagaritswe',
  'Email verification failed': 'Kugenzura imeri byanze',
  'Access denied': 'Ntiyemerewe',
  'Farmer status changed': "Imimerere y'umuhinzi yahindutse",
  'Season created': 'Igihembwe cyanditswe',
  'Season updated': 'Igihembwe cyavuguruwe',
  'Offering created': "Porogaramu y'igihembwe yakozwe",
  'Offering updated': "Porogaramu y'igihembwe yavuguruwe",
  'Enrolment created': 'Ubwiyandikishe bwakozwe',
  'Enrolment cancelled': 'Ubwiyandikishe bwahagaritswe',
  'Contribution created': 'Umusanzu wanditswe',
  'Contribution adjusted': 'Umusanzu wahinduwe',
  'Payment requested': 'Ubwishyu bwasabwe',
  'Payment request repeated': 'Ubwishyu bwongeye gusabwa',
  'Payment confirmed': 'Ubwishyu bwemejwe',
  'Payment failed': 'Ubwishyu bwanze',
  'Inspection created': 'Igenzura ryashyizweho',
  'Inspection updated': 'Igenzura ryavuguruwe',
  'Inspection deleted': 'Igenzura ryasibwe',
  'Scores entered': 'Amanota yanditswe',
  'Result submitted': 'Ibyavuyemo byoherejwe',
  'Result returned': 'Ibyavuyemo byasubijwe',
  'Result published': 'Ibyavuyemo byatangajwe',
  'Result corrected': 'Ibyavuyemo byakosowe',
  'Grading scale changed': "Igipimo cy'inzego cyahinduwe",
  Authentication: 'Kwinjira muri sisitemu',
  Contribution: 'Umusanzu',
  'Http request': 'Ibyasabwe kuri seriveri',
  'Inspection result': 'Ibyavuye mu igenzura',
  Payment: 'Ubwishyu',
  'Programme offering': "Porogaramu y'igihembwe",
  User: 'Ukoresha sisitemu',
}
