#!/bin/sh
# Arma los dos archivos que usa la página: base.js (todos) y viaje3d.js (solo computadoras con fuerza)
cd "$(dirname "$0")"; ES=../node_modules/.bin/esbuild
python3 - <<'P'
d=open('js/marcas.json').read(); s=open('js/base.js').read().replace('__MARCAS__',d); open('/tmp/base.js','w').write(s)
P
$ES /tmp/base.js --minify --target=es2017 --outfile=base.js --allow-overwrite
NODE_PATH=../node_modules $ES js/viaje.js --bundle --minify --format=iife --target=es2020 --outfile=viaje3d.js --allow-overwrite --alias:three/addons=../node_modules/three/examples/jsm
