# When something goes wrong

Start with **Settings → Repair**. It checks the server, says what it found and fixes what it can. Your media files are never changed. **Settings → WittyLog** shows what happened.

Can't open the app? On the server computer, run `wittymediaserver doctor` (looks only) or `wittymediaserver doctor --fix`.

| What you see | What to try |
|---|---|
| Other devices can't open the server | Use the computer's network address, not `localhost`. Allow port 9797 in the firewall. On Windows, set the network to Private |
| The app doesn't list the server | Guest Wi-Fi can keep devices apart. Type the address instead |
| A folder isn't found | Check the server is allowed to read it |
| A disc is listed but won't play | Add its module in **Settings → Modules**. Encrypted discs don't play |
| It doesn't work away from home | See [Away from home](away-from-home.md) |
