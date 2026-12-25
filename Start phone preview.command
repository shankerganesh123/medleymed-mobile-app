#!/bin/bash
# Shows the prototype to phones on the same Wi-Fi. Close this window to stop.
cd "$(dirname "$0")/mobile" || exit 1
cp ../PharmaOS_Redesign.html index.html
IP=$(ipconfig getifaddr en0 || ipconfig getifaddr en1)
if [ -z "$IP" ]; then echo "This Mac is not on Wi-Fi. Connect it, then open this file again."; read -r; exit 1; fi
echo; echo "On your phone (same Wi-Fi), open:   http://$IP:8420"; echo; echo "Close this window to stop."
exec python3 -m http.server 8420 --bind "$IP"
