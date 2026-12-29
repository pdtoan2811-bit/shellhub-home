#!/bin/bash
# Rebuild the 3D stage: line art, then the bundle. Needs three (borrowed from ecvision) and esbuild.
cd "$(dirname "$0")/.."; # node _src/faces.mjs redraws the printed lines
NODE_PATH=${THREE:-$HOME/ecvision/.minami-worktrees/home-ads/frontend/node_modules} ${ESBUILD:-$HOME/hyperframes/node_modules/.bin/esbuild} _src/stage.js --bundle --minify --format=esm --outfile=assets/stage.js
