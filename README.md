# Kids Market Club

A pretend marketplace game at https://kidsmarketclub.com

- Make your own character (skin, hair, clothes, accessories) and pick a made-up player name
- Start with 1000 pretend coins and a few things to sell
- Buy from the bot kids in the Market, make offers, and watch the delivery truck bring it to your house
- Sell your stuff and pick your own price
- Collect houses, from a cardboard box to a castle
- Climb the Leaderboard: everyone who plays is ranked by coins

The kids selling in the Market are friendly bots and the coins are pretend. Each game is saved in the player's browser. The leaderboard shows only player names, characters, coins and number of houses.

## Files

- `index.html` - the page
- `styles.css` - colours, layout and animations
- `game.js` - the game rules, the item list, the bots and the screens
- `art.js` - the drawings made in code: the character, the houses, the delivery truck and the scenery
- `item-art.js` - the item pictures
- `favicon.svg` - the little icon in the browser tab
- `functions/api/leaderboard.js` - the leaderboard server, which runs on Cloudflare

Every change pushed to `main` goes live automatically through Cloudflare Pages. When you change `game.js`, `art.js`, `item-art.js` or `styles.css`, raise the `?v=` number in `index.html` so browsers pick up the new version.

## Leaderboard

Scores are kept in the Cloudflare D1 database `kidsmarketclub` (table `players`), linked to the site as `DB`.

- Names with rude words are refused. The word list is in both `game.js` and `functions/api/leaderboard.js`; keep them matching.
- Coins can only go up as fast as the game allows, so typing in a giant number is refused.
- Players who haven't played for 90 days drop off.
- To remove a player, open the database Console in Cloudflare and run: `DELETE FROM players WHERE name = 'TheirName';`

## Credits

Item pictures and icons are from [Twemoji](https://github.com/jdecked/twemoji), Copyright Twitter, Inc and other contributors, licensed under [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/).
