# ReadEase

A reading app that adapts to the reader, built from the ReadEase Figma design. Plain HTML, CSS and JavaScript: nothing to install or build.

Designed by Sanya Rao. Developed by Kuldeep Soni.

## Run it
    python3 -m http.server 8080 --bind 127.0.0.1
from this folder, then open http://localhost:8080

## Files
- `index.html` page shell · `styles.css` design tokens and components
- `library/` the shared library: `catalog.json` (the list), `books/` (one file per book), `covers/`
- `tools/add-book.py` adds, replaces or removes books
- `app.js` screens, reader and settings · `books.js` starter file and made-up community samples
- `sw.js`, `manifest.webmanifest` offline use and home-screen install · `img/` artwork from the Figma export

## Add a book (no app update needed)
    python3 tools/add-book.py mybook.txt --title "My Book" --author "A. Writer" --year 1901 --category Classics --blurb "One line about it."
Check the chapter titles it prints. Then upload the new book file, its cover if any, and last of all `catalog.json` to the host.
Other options: `--cover picture.webp`, `--tags "Fantasy,Children's"`, `--chapters PATTERN`, `--replace`, `--remove ID`, `--list`.
Only add books that are out of copyright or that you have permission to share.

To keep the library on another address, change `LIBRARY` at the top of `app.js`. That site must allow cross-origin (CORS) requests.

## Accounts (Firebase Authentication)
Sign-up, login, Google sign-in, email confirmation, password reset and account deletion are in `auth.js`. Everyone needs an account: signed-out people only see the welcome, sign-up and login screens. If `config.js` has no Firebase config, nobody can get in.
1. Create a project at https://console.firebase.google.com
2. Authentication, Sign-in method: enable Email/Password, and Google if wanted (then set `GOOGLE_SIGN_IN` to true in `config.js`)
3. Authentication, Settings, Authorized domains: add `sonikuldeeep.github.io`
4. Authentication, Settings, Password policy: require at least 8 characters
5. Project settings, Your apps, Web: register the app and copy its config into `config.js`

The web config is public by design. Never commit a service-account key.

## Not connected yet
- Sync, sharing and invites need a database. Books, notes, progress and settings are stored in the browser, even when signed in.
- Simplify uses versions prepared in advance, for the two short reads and a few opening paragraphs of Alice, Pride and Prejudice and Little Women. The user's own files need an AI service.
- Community shows made-up people.

## Content
Book texts come from works in the public domain in the USA, prepared by volunteers at Project Gutenberg. ReadEase isn't connected with Project Gutenberg. If you are outside the USA, check your own country's copyright rules. Classic covers are public domain, via Wikimedia Commons. The app design and illustrations are by Sanya Rao.

## Still needed
Final Terms and Privacy Policy text.
