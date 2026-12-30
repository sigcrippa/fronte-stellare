set -e
cd /home/claude/work; O=/home/claude/fronte-stellare/scacchi; mkdir -p $O
npx esbuild src/main.js --bundle --minify --format=iife --target=es2021,safari15 --legal-comments=none --outfile=$O/gioco.js
npx esbuild src/ai.js --bundle --minify --format=iife --target=es2021 --legal-comments=none --outfile=$O/ai.js
cp src/index.html $O/; F=node_modules/@fontsource
cp $F/grenze-gotisch/files/grenze-gotisch-latin-700-normal.woff2 $O/grenze-700.woff2
for w in 500 800; do cp $F/alegreya-sans/files/alegreya-sans-latin-$w-normal.woff2 $O/alegreya-$w.woff2; done
npx esbuild src/prova.js --bundle --minify --format=iife --target=es2021 --outfile=$O/prova.js
cp src/prova-rete.html $O/
cp src/reale.bin $O/
