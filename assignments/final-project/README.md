# Tabletop Party Manager

**Live site:** https://final-project-tabletop-party-manager.onrender.com/

A tool for tracking a party in a tabletop RPG. You can add and remove characters. Each character has a card with an HP bar that turns from green to yellow to red as they take damage, damage and heal buttons, and an inventory you can add items to and remove them from. Everything is saved in MongoDB.

## Going Deeper: More MongoDB

- Damage and heal: HP changes use an update pipeline with $add, $max, and $min so HP can never go below 0 or above max.
- Inventory: each character has an inventory array. New items are added with $push and removed with $pull. Adding an item the character already has uses $inc to increase quantity instead.
- No duplicate names: a unique index on name (case-insensitive) makes the database refuse a second character with the same name. The server catches the duplicate error and the page shows a message.

## Files to look at:

- server/server.js: for the MongoDB routes
- client/src/App.jsx: for where the page calls them
- client/src/CharacterCard.jsx and client/src/Inventory.jsx: for the buttons and forms that trigger them
