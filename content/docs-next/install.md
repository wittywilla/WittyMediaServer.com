# Install

Install the server on the computer that holds your media. Phones and TVs don't need it: they use a browser or the app.

1. Get the file for your system from the Download page.

| System | Take |
|---|---|
| Windows 10 or 11 | The `.msi` installer |
| macOS 11 or later | The `.pkg` for your chip (Apple silicon or Intel) |
| Debian, Ubuntu and relatives | The `.deb` |
| Fedora, RHEL and relatives | The `.rpm` |
| Other Linux | AppImage, Flatpak or snap |
| FreeBSD 14 or later | The `.pkg` |
| NAS or container | The image `ghcr.io/wittywilla/wittymediaserver` |

2. Run it. On Windows and macOS, setup opens in your browser. Elsewhere, open `http://<this computer>:9797`.

FFmpeg comes with the download. The one exception is FreeBSD on ARM64: run `pkg install ffmpeg`.

Already have an earlier beta? Read [Upgrade from an earlier beta](upgrade.md) first.

**In progress:** not every system has been tried on a real computer yet.
