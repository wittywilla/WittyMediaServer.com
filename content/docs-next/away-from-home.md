# Away from home

Use your server from your phone, TV or laptop when you are somewhere else. It is off until you turn it on.

This works **peer to peer**: your device talks to your own server, with no company holding your movies in between. You do two things: turn it on, and let each device in once (called **pairing**).

WittyMediaServer is alpha software and has had no independent security check. You run it, so what you open is your responsibility.

## Turn it on

1. On the server, an administrator opens **Settings → Away from home**.
2. Choose **Reach my server from outside**. Read who is contacted, tick the box, and choose **Turn on**.
3. The page now says how it stands, in one line, and what would help. **Check now** tries it the way a phone away from home would. It takes up to a minute and a half.

## Let a device in

Under **Connect a device**:

| Way | Good for |
|---|---|
| QR code | A phone or tablet beside you. Works once, for fifteen minutes |
| Invitation file | Someone far away, or a USB stick. You choose how long it works and for how many devices |
| Code | A device that can't scan. It shows a code, and you type it here |
| Set up a TV | Start it in the app on your phone. Both show the same picture; confirm on the phone |

**About the file's password.** A password is made for you. It is shown once and can't be recovered. Send it another way than the file, for example by phone. If the file or its password gets lost, take the invitation back and make a new one.

**If a device waits for a yes,** it shows six digits. Ask whoever holds it to read them to you, and type them under **Away from home**.

Every invitation and device is listed on the same page. **Take back** and **Remove** work at once.

## If the way is blocked

Some networks block the direct way: hotels, offices, and some internet providers. A **relay** is a computer that passes the connection along. It can see which addresses are connected and how much passes, never what you watch. Most of the time you don't need one. Choose **Add a relay**:

- **A friend's server.** If theirs can be reached from outside, they open **Settings → Relay** and make a code or a file for you.
- **A computer of your own.** For people who know Linux: a small rented computer, which runs in Docker for now. From the relay's first release, one line sets it up. Either way it shows a relay code.

Paste or scan the code, or open the file. The server tries the relay and says whether it works.

The rewritten relay uses one port, the one secure web pages use, so strict networks are less likely to block it. It has its own page for health, limits and codes. It can also be opened to everybody, with monthly amounts; the project runs no public relay.

## Help a friend

Under **Settings → Relay**, make a code for each friend whose server can't be reached. The page says whether yours can help: it has to be reachable from outside. You choose how much of your connection friends may use. Take a code back, and that server is cut off.

## When something is wrong

Press **Check now** and follow what it says. **Details for fixing a problem** has a report you can copy; it holds no address, name or code.

**Not tried yet:** two real home networks. It has been tried on simulated ones of many kinds.
