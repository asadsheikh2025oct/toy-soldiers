# usage: mkcopy.sh <name>  -> copy of the project's game files into scratchpad/<name>
SP="C:/Users/asadi/AppData/Local/Temp/claude/s/520220917348/scratchpad"; P="C:/Users/asadi/Documents/claude-local-drive/games/toy-soldiers"
rm -rf "$SP/$1"; mkdir -p "$SP/$1"; for f in "$P"/*.js "$P"/*.html "$P"/*.css "$P"/*.json "$P"/*.png; do [ -f "$f" ] && cp "$f" "$SP/$1/"; done; echo "$SP/$1"
