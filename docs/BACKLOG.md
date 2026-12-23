# Backlog

Things to do later, newest first. Nothing here is started. Turn an item into a feature card (Play 1) when it's time.

## Put the game on a website for friends to play
**Asked for by the developer, 2026-12-23.** The page will be public, and players are saved in each visitor's own
browser. Before it goes live, make sure the web host and the players are both protected.
The list below is a first suggestion and hasn't been checked against the code yet.

**The web host**
- [ ] Upload only the built static files (`npm run build`, the `dist/` folder), over HTTPS. No server code, no database.
- [ ] Give the game its own subdomain: browser saves are shared by everything on the same web address.
- [ ] Set security headers, including a strict Content Security Policy.
- [ ] Check the dependencies for known problems before each release (`npm audit`).
- [ ] Turn on two-step sign-in for the hosting, domain and GitHub accounts.

**The players**
- [ ] Ask for a nickname only, never a full name, and always show it as plain text.
- [ ] No trackers, adverts or scripts from other sites.
- [ ] Treat saved data as untrusted when loading it: check it and never crash on it.
- [ ] Keep an easy way to delete a player (Settings has one now).

This would change brief item B1 ("runs only on the developer's MacBook"), so update the playbook when it happens.

## Stage 3: the zoom bar
**Chosen by the developer, 2026-12-23, for after stage 2.** Bad guys start to tire the heroes out, but nobody ever dies.
A zoom bar (big pictures, no reading) goes down with bumps. When it's empty the hero sits down dizzy with stars round
their head, and a friend from an earlier level pops in with a hug and a snack, fills the bar up, and they carry on from
the same spot, keeping everything they've collected.
