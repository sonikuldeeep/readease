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

## Not connected yet
- Accounts, Google/Apple sign-in, password reset, sync, sharing and invites need a server. Everything is stored in the browser.
- Simplify uses versions prepared in advance, for the two short reads and a few opening paragraphs of Alice, Pride and Prejudice and Little Women. The user's own files need an AI service.
- Community shows made-up people.

## Content
Book texts come from works in the public domain in the USA, prepared by volunteers at Project Gutenberg. ReadEase isn't connected with Project Gutenberg. If you are outside the USA, check your own country's copyright rules. Classic covers are public domain, via Wikimedia Commons. The app design and illustrations are by Sanya Rao.

## Still needed
Final Terms and Privacy Policy text.
