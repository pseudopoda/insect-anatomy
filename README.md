# Insect anatomy

A phone-friendly trainer for learning insect anatomy and telling insect orders apart.

**Parts:** tap-to-learn diagrams, each with *Learn*, *Find it* and *Name it* modes:

- **Basics:** a generalized insect's whole body, the head from the front, and a leg.
- **Orders:** a cricket (Orthoptera), beetle (Coleoptera), mantis (Mantodea), stink bug (Hemiptera), wasp (Hymenoptera), fly (Diptera), dragonfly (Odonata) and butterfly (Lepidoptera).
- **Butterfly wing:** margins, apex and tornus, the main vein groups (Sc, R, M, CuA, A, using Comstock–Needham names), the discal cell, and how cells are named.

**Order quiz:** a research-grade insect photo from [iNaturalist](https://www.inaturalist.org), mostly from the San Francisco Bay Area. Guess which of 12 orders it belongs to. Wrong answers explain how to tell the two orders apart. *Hard* mode always includes common lookalike orders among the choices.

**Butterflies:** every butterfly family, subfamily, genus and species recorded within 120 km of San Francisco on iNaturalist, with hand-written ID notes for each family and subfamily. *Browse* goes down a level at a time (e.g. Nymphalidae › Nymphalinae › *Vanessa* › Painted Lady). *Quiz* shows a local sighting's photo and asks for its family, subfamily or genus. The tree is cached on the device for a week.

Progress and settings are saved in the browser only.

## Running it

It's a static site with no build step. Serve the folder with any web server, for example `python3 -m http.server`, or publish it with GitHub Pages: *Settings → Pages → Deploy from a branch → `main` / root*.

Links can open a view directly: `#cole`, `#wing`, `#quiz` and so on.

## Files

- `index.html`: page layout and styles.
- `js/data.js`: text for every part, the list of views, the orders, and lookalike tips.
- `js/views.js`: the SVG drawings. Each tappable shape has `data-k` set to its part key.
- `js/app.js`: the parts trainer.
- `js/quiz.js`: the order quiz, using the iNaturalist API.
- `js/butterfly-notes.js`: ID notes for butterfly families and subfamilies.
- `js/butterflies.js`: the Bay Area butterfly browser and quiz (iNaturalist `species_counts` + taxon ancestors).

Quiz photos belong to their iNaturalist observers and are shown with the attribution and license that iNaturalist provides.
