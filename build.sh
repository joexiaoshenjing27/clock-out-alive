set -e
mkdir -p dist
cp art/* index.html style.css dist/
node_modules/.bin/esbuild client.mjs --bundle --target=es2020 --minify --outfile=dist/game.js
