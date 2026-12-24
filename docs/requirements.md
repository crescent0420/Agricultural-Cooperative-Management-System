# ACMS requirements

What ACMS must do, for whom, and which rules it enforces. It describes the system as it is on `develop`; section 7
lists what is planned but not built. The code and its tests decide if this page and the code ever disagree.

## 1. The problem

The Rwanda Cooperative Union kept its records on paper, in spreadsheets and in unconnected applications. That led to
farmers registered twice, enrolment without the required training, programmes with too many participants, grade
changes nobody could explain, mobile-money payments counted twice, and reports that did not agree.

ACMS keeps one reliable record of each farmer, from registration to the season's quality grade, and enforces the
Union's rules at every step.

## 2. Users

| Role | Main work | Records they can see |
|---|---|---|
| Farmer | Enrols, follows payments and results, gets collection permits | Only their own; offerings of their district |
| Field Officer | Defines inspections, enters and submits scores | Farmers and offerings of their district; enrolments, scores and results only for offerings assigned to them |
| District Agronomist | Approves, returns and corrects results | Their own district |
| Union Registrar | Farmers, reference data, seasons, offerings, enrolment windows, grading scale | The whole Union |
| Finance Officer | Contributions and payments | Farmer list, contributions and payments of the whole Union; no field or quality data |
| System Administrator | Accounts, roles, audit log | The whole Union, except contributions, payments and a farmer's full details |

The exact rights (44 permissions) are in [`permission-matrix.md`](permission-matrix.md). A storekeeper has no
account: a member of staff verifies the permit number for them.

## 3. Functions

The codes are the ones used in comments in the frontend code (for example `FR-ENR-04`). They come from the detailed
User Requirements Document, which has one line and one acceptance criterion per requirement and is kept outside this
repository.

| Code | Area | What the system does |
|---|---|---|
| FR-AUTH | Accounts and login | Register, verify the email address, log in, change the one-time password, reset a forgotten password by email, fill in your own name, log out |
| FR-NAV | Navigation | Show each user only the pages and buttons their permissions allow |
| FR-REF | Reference data | Provinces, districts, cooperatives, trainings, crop programmes and their prerequisites, grading scale |
| FR-FAR | Farmers | Register, search, edit, change status, record trainings, check missing prerequisites |
| FR-SEA | Seasons | Create seasons; open and close enrolment windows and keep their history |
| FR-OFF | Offerings | Offer a crop programme in a season, with a Field Officer, land per farmer and a maximum number of farmers |
| FR-ENR | Enrolment | Show a farmer whether they qualify; enrol; cancel; list the farmers of an offering |
| FR-INS | Inspections | Define an offering's inspections: maximum score and weight |
| FR-RES | Results | Enter scores, submit, approve or return, publish, correct with a reason |
| FR-FIN | Contributions and payments | Record what a farmer owes, adjust it with a reason, record, confirm or fail payments |
| FR-PER | Collection permits | Issue a permit, verify its number, keep every attempt |
| FR-REP | Reports | Farmers per cooperative, offering capacity, outstanding contributions, grade distribution |
| FR-ADM | Administration | Create accounts, correct usernames and email addresses, change roles, enable or disable, reset passwords, read the audit log |

Each function's endpoints are in [`endpoints.md`](endpoints.md).

## 4. Business rules

The backend enforces every rule below. The web app shows the answer but never decides. The last column names the test
class that covers the area; [README section 7](../README.md#7-automated-tests) says what each one proves.

**Accounts**

| No. | Rule | Tests |
|---|---|---|
| BR-01 | The first person to register becomes System Administrator. Everyone who registers after that is a Farmer. | `FirstUserRegistrationTest` |
| BR-02 | A new account must verify its email and replace its one-time password before it can do anything else. | `RegistrationFlowTest` |
| BR-03 | Field Officers and District Agronomists belong to exactly one district. A farmer record has at most one login. | `AccountScopeTest` |
| BR-24 | A forgotten password is reset with an emailed link that works once, for 30 minutes. At most one link per account every 2 minutes. The answer never says whether the address has an account. | `PasswordResetTest` |
| BR-25 | After 5 wrong passwords for a username from one internet address, or 20 from all addresses together, login is refused for 15 minutes. A password reset ends the wait. | `LoginLimitTest`, `LoginAttemptLimiterTest` |
| BR-26 | "Today" always means today in Kigali, for example when a season ends or a permit is still valid. | `KigaliTimeTest` |
| BR-27 | A password has 12 to 72 characters, does not contain the username, and differs from the current one. | `PasswordResetTest` |
| BR-28 | An administrator can correct a username or email address, but their own email address only as in BR-30. A new address must be confirmed before the next login, and links sent to the old one stop working. | `AccountDetailsTest` |
| BR-29 | Users choose their own profile picture; an administrator can also set or remove it. Only those two can see it. It is a JPEG of at most 300 KB and 512 pixels. | `ProfilePictureTest` |
| BR-30 | Users change their own email address with their password and a link sent to the new address, which works once, for 24 hours. The old address stays until then and is told about the change. The new address must not be in use, neither when asking nor when the link is opened. | `EmailChangeTest` |
| BR-31 | Users change their own username with their password. It must not be in use, and the next login needs the new one. | `UsernameChangeTest` |
| BR-32 | Users ask for another role with a reason. Nothing changes until an administrator approves; a denial needs a reason, which the user sees. One request waits at a time, and nobody decides about their own request. | `RoleRequestTest` |
| BR-33 | An administrator can make a demo link that works for 1 to 30 days. Whoever has it can look around as any demo role except System Administrator, and cannot change anything. The link can be turned off, which also ends the visits it opened. | `DemoLinkTest` |

**Farmers**

| No. | Rule | Tests |
|---|---|---|
| BR-04 | A national ID (16 digits) can be registered only once. The system gives each farmer a membership number, `RCU-000001` and up. | `FarmerTest` |
| BR-05 | Status changes: Active to Suspended, Withdrawn or Retired; Suspended to Active, Withdrawn or Retired; Withdrawn to Active. Retired is final. | `FarmerStatusTest` |

**Seasons and offerings**

| No. | Rule | Tests |
|---|---|---|
| BR-06 | A season has at most one open enrolment window. Once a window has been opened, the season's details cannot change. | `SeasonAndWindowTest` |
| BR-07 | A programme is offered at most once per season, and its Field Officer must work in the programme's district. | `ProgrammeOfferingTest` |
| BR-08 | The maximum cannot go below the number already enrolled, and the land per farmer cannot change once farmers have enrolled. | `ProgrammeOfferingTest` |

**Enrolment**

| No. | Rule | Tests |
|---|---|---|
| BR-09 | A farmer can enrol only if: the offering is in their district, the window is open, they are Active, at least **30%** of the season's contribution is paid, and every prerequisite training is done. | `EnrolmentTest` |
| BR-10 | A farmer enrols once per offering, and their total land in a season stays within the season's limit. | `EnrolmentTest` |
| BR-11 | An offering never exceeds its maximum, even when several farmers ask for the last place at the same moment. | `EnrolmentTest` |
| BR-12 | A farmer can cancel while the window is open. The Registrar can cancel until the season ends and must give a reason. The cancelled enrolment is kept. | `EnrolmentTest` |

**Contributions and payments**

| No. | Rule | Tests |
|---|---|---|
| BR-13 | A farmer has one contribution per season. Its amount changes only with a reason, and never below what is already paid. | `ContributionPaymentTest` |
| BR-14 | Only confirmed payments count. A farmer cannot pay more than they owe. | `ContributionPaymentTest` |
| BR-15 | Sending the same payment again returns the first one; it is never counted twice. | `ContributionPaymentTest` |

**Inspections and results**

| No. | Rule | Tests |
|---|---|---|
| BR-16 | A result can be submitted only when the inspection weights add up to exactly 100% and every score is entered. | `InspectionResultTest` |
| BR-17 | A result moves from Draft to Submitted to Published. The District Agronomist can return a Submitted result to Draft. Farmers see only Published results. | `InspectionResultTest` |
| BR-18 | Final score = the sum of (score / maximum) x weight, rounded to 2 decimals. The grade comes from the grading scale in force at publication. | `InspectionResultTest` |
| BR-19 | A published score changes only through a correction by the District Agronomist, with a reason. The original score is kept. | `InspectionResultTest` |

**Collection permits**

| No. | Rule | Tests |
|---|---|---|
| BR-20 | A permit is issued only for the farmer's own valid enrolment, while they are Active, before the distribution day, and when the contribution is **100%** paid. | `CollectionPermitTest` |
| BR-21 | An enrolment has one permit; asking again returns the same one. Every attempt is recorded, including refusals. | `CollectionPermitTest` |
| BR-22 | Verifying a permit checks today's data, so a farmer suspended after getting a permit is shown as not valid. | `CollectionPermitTest` |

**Reports**

| No. | Rule | Tests |
|---|---|---|
| BR-23 | District staff see only their own district in reports, and a report's totals always equal the sum of its rows. | `ReportTest` |

## 5. Quality requirements

| Area | Requirement |
|---|---|
| Security | Every request except login, opening the demo with a link, registration, email verification and the API documentation needs a valid token. New endpoints are closed until a permission opens them. |
| Traceability | Important actions, refused access and failed logins are in the audit log. Payments, corrections and permits cannot be rewritten, not even with direct SQL. |
| Languages | English, French or Kinyarwanda, chosen in the menu at the top right, in the profile settings or on the login page and remembered in that browser. The first time, the browser's own language is used. Error messages and emails use it too (an email uses the language of the person whose action sends it). Names people type in, such as seasons and programmes, stay as typed. |
| Usability | Refusals are explained in plain language. The web app works on phones, tablets and computers. |
| Accessibility | Form fields have labels, and colour is never the only signal. |
| Consistency | Every answer uses the same envelope, and every list is paged and sortable in the same way. |

## 6. Assumptions and limits

* The 30% and 100% payment rules apply to one contribution per farmer per season, not per offering.
* The land limit covers all of a farmer's enrolments in the season.
* A farmer with no contribution recorded for the season cannot enrol, because the Union cannot tell whether they paid.
* ACMS is not connected to a bank or mobile-money provider. The Finance Officer confirms each payment by hand.
* A suspended farmer keeps their enrolments but cannot get a permit.
* There is no mobile app: the web app adapts to phones.
* The language is remembered in the browser, not in the account.

## 7. Planned, not built yet

| Need | Today |
|---|---|
| Payments confirmed by a mobile-money provider | The Finance Officer confirms each payment by hand |
| The language saved in the account | It is remembered in each browser |
