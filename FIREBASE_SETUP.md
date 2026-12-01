# Firebase setup

1. Create a Firebase project and register a web app. Replace the empty values in `firebase-config.js` with the matching values from the Firebase console.
2. In Firebase Authentication, enable the **Email/Password** sign-in provider.
3. Create a Cloud Firestore database and deploy the rules in `firestore.rules`.
4. Serve this site over HTTPS (or localhost during development). Firebase modules do not run from a `file://` URL.
5. Consider enabling Firebase App Check before collecting real newsletter sign-ups. The public newsletter form permits anonymous creates, while Firestore rules prevent clients from reading, changing, or deleting subscriber records.

The Firebase web configuration identifies the project; it is not a server credential. Never put service-account keys in this site.

Newsletter sign-ups are stored in Firestore. This site does not send newsletter emails; connect a mailing-list provider or trusted server-side function before promising email delivery.
