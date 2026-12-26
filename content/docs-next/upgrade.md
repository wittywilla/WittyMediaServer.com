# Upgrade from an earlier beta

Setup can bring your earlier server's things over. Your media files are never touched, and the old files are only read.

**Not tried yet:** this is written from the testing version's source. Don't replace an earlier beta that you rely on.

## Before you try it

1. Stop your old server.
2. Copy its whole data folder somewhere safe. It holds accounts, so keep the copy private.
3. Keep your old installer, in case you want to go back.

## Bring it over

When the new server finds the earlier server's data and has no account yet, setup says **We found your earlier server**. You can also choose **Start fresh**.

1. Type the setup code. It is in `setup-code.txt` in the server's data folder.
2. You're offered **Download your old settings**: one file with a copy of the old database and settings. It holds account data, so keep it private.
3. Choose what to bring over, pick which person you are and choose a new password.
4. If a library's folder has moved, say where it is now, or leave that library out. Then choose **Bring it over**.

## What comes over

- the server's name and colors, language, region, port, and metadata and sharing choices
- people, with their roles and limits
- libraries and their folders
- titles' details, your own changes, chosen artwork and collections
- what was watched, where you stopped, ratings, favorites and lists

## What doesn't

Passwords, two-step sign-in, API and service keys, modules' data, channels, recordings, statistics, play history, paired devices, share links, themes and caches. Give everyone else a new password in **Settings**, and add modules again.

At the end you get a list of what came across and what didn't.
