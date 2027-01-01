# MyRestaurantCity Status

See how your restaurant is doing in one small popup, without leaving what you're doing in the game. For Chrome, Edge and Firefox.

It only reads the game. It doesn't play for you or change anything in your game.

<img src="images/popup.png" width="340" alt="The popup with the opening timer, today's market, your restaurant's details, the coin estimate, the Gourmet King and the Food Quiz">

## What it shows

- **Opening timer:** how long your restaurant stays open
- **Mail:** the number on your envelope
- **Clean and repair:** a yellow **!** when there is litter or something is broken
- **Garden:** sparkles when something is ready to harvest
- **Today's market:** the three ingredients, their prices and a countdown to the next reset (8 PM Malaysia time)
- **Gourmet King:** his card tells you when he is at your restaurant, one you're visiting, or the street you're looking at. You can also switch on a notification for it
- **Food Quiz:** switch it on, and a green ring marks the right answer when you open a quiz letter. You still click it yourself. The site lists the same answers on its [food quiz page](https://myrestaurantcity.com/food-quiz)
- **Your restaurant:** star rating, level, coins, gourmet points, popularity, staff and customers
- **Coin estimate:** about how many coins you earn a minute and an hour

![The top of the popup: opening timer, mail, clean and repair, garden and today's market](images/top.png)

Rest your mouse on an icon to see more details.

The Gourmet King alert looks like this on Windows:

![A Windows notification that says: The Gourmet King is here! He is at your restaurant.](images/king-alert.png)

## Install

First, open the [latest release](https://github.com/liekos47/myrestaurantcity-web-plugins/releases/latest) and download the zip for your browser, under **Assets**. Unzip it and keep the folder: the browser needs it.

### Chrome (111 or later)

1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Press **Load unpacked** and pick the unzipped folder (the one with `manifest.json` in it).
4. Refresh the game page.

### Edge (111 or later)

1. Open `edge://extensions`.
2. Turn on **Developer mode**.
3. Press **Load unpacked** and pick the unzipped folder (the one with `manifest.json` in it).
4. Refresh the game page.

### Firefox (128 or later)

1. Open `about:debugging#/runtime/this-firefox`.
2. Press **Load Temporary Add-on** and pick `manifest.json` in the unzipped folder.
3. Refresh the game page.

Firefox removes the plugin when you close it, so you need to load it again next time.

## Update

1. Download the new zip from the [latest release](https://github.com/liekos47/myrestaurantcity-web-plugins/releases/latest) and replace the files in your old folder with the new ones.
2. Press the reload arrow on the plugin in your browser's extensions page. In Firefox, load it again.
3. Refresh the game page.

## Questions

**It says "The game is not open".**
Open https://myrestaurantcity.com and wait until your restaurant has loaded.

**It says "Waiting for the game".**
Refresh the game page and give it a minute. The plugin works with the HTML5 version of the game, not the Flash (Ruffle) version.

![The popup while it waits for the game](images/waiting.png)

**The hammer and garden are faded, and customers shows "-".**
Those only show while you're in your own restaurant.

**The coin estimate says "Measuring".**
Stay in your open restaurant for about 3 minutes. Refreshing the game starts it again.

**The Gourmet King alert doesn't show.**
Switch on **Alert** on the Gourmet King card in the popup. A first notification should appear at once. If it doesn't, check that your computer allows notifications from your browser and that Do Not Disturb is off. The alert works only while the game is open, and only for the place you're in.

**The market is out of date.**
The game loads the market when the page opens, so refresh it after the reset.

## Privacy

- The plugin works only on myrestaurantcity.com.
- It sends nothing to anyone. There is no tracking and no advertising.
- From your inbox it uses only the number of letters, never who sent them or what they say.
- The Food Quiz ring is off until you switch it on. It then reads the open quiz to find the right answer.
- The Gourmet King alert is off until you switch it on. It's made on your own computer.
- Your character's picture, your player and restaurant name, and your choices in the popup are saved only in your browser. Removing the plugin deletes them.

## Help and support

- Found a problem? [Report an issue](https://github.com/liekos47/myrestaurantcity-web-plugins/issues)
- Like the plugin? [Support me on Ko-fi](https://ko-fi.com/liekos47)

## License

All rights reserved. You may install and use the plugin for yourself, free of charge, but not copy, change, republish or sell it. See [LICENSE](LICENSE).

## Unofficial

This is a fan-made plugin. It isn't made or approved by MyRestaurantCity. The game's name, pictures and font belong to their owners.
