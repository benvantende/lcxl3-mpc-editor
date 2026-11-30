# Contributing

Thanks for helping improve the LCXL3 Mode Editor.

## Reporting a problem

Open an issue with the **Bug report** template. The editor's version (the grey text next to its title) and the exact message from the orange bar help most.

## Changing the code

The editor is plain HTML, CSS and JavaScript in one file, with no framework and no packages.

- Edit **`src/editor.html`**, not `xl3mode.html`: the latter is built from it.
- Build with `node tools/build.mjs` (Node.js 18 or newer).
- Run the tests with `node --test`.
- Commit both `src/editor.html` and the rebuilt `xl3mode.html`, so the downloadable file stays current.

The code between `/*CORE-START*/` and `/*CORE-END*/` reads and writes the mode format and MPC projects, and is what the tests cover. It must not use the browser's page (no `document`), so it can run under Node.

[docs/protocol-notes.md](docs/protocol-notes.md) describes what the editor knows about the controller's protocol. Please update it when you learn something new, and say how you tested it.

## Third-party content

Don't commit custom modes, MPC projects or other files you didn't make yourself unless their licence allows it. The `example/` folder is ignored by git for keeping such files locally.
