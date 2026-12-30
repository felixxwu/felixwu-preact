#!/usr/bin/env bash
# Builds the 3D laptop into src/laptop3d/pkg; the output is committed because CI has no Rust toolchain.
# Needs wasm-bindgen-cli 0.2.104.
set -euo pipefail
cd "$(dirname "$0")"
OUT=../src/laptop3d/pkg
export PATH="$HOME/.cargo/bin:$PATH"
rustc --test src/pose.rs --edition 2021 -A dead_code -o target/pose_test && target/pose_test
cargo build --release --locked --target wasm32-unknown-unknown
wasm-bindgen target/wasm32-unknown-unknown/release/laptop.wasm --out-dir "$OUT" --target web \
  --remove-name-section --remove-producers-section
npx -y -p binaryen@125 wasm-opt -Oz --enable-bulk-memory --enable-reference-types --enable-nontrapping-float-to-int \
  --enable-sign-ext --enable-mutable-globals --enable-multivalue "$OUT/laptop_bg.wasm" -o "$OUT/laptop_bg.wasm"
