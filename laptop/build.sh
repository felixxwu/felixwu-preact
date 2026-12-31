#!/usr/bin/env bash
# Builds the 3D laptop into src/laptop3d/pkg; the output is committed because CI has no Rust toolchain.
set -euo pipefail
cd "$(dirname "$0")"
OUT=../src/laptop3d/pkg
export PATH="$HOME/.cargo/bin:$PATH"
# The tool has to be the same version as the wasm-bindgen crate, so it gets its own copy instead of the global one.
BINDGEN=target/tools/bin/wasm-bindgen
[[ "$($BINDGEN --version 2>/dev/null)" == *" 0.2.104" ]] ||
  cargo install wasm-bindgen-cli --version 0.2.104 --locked --root target/tools
rustc --test src/pose.rs --edition 2021 -A dead_code -o target/pose_test && target/pose_test
cargo build --release --locked --target wasm32-unknown-unknown
$BINDGEN target/wasm32-unknown-unknown/release/laptop.wasm --out-dir "$OUT" --target web \
  --remove-name-section --remove-producers-section
npx -y -p binaryen@125 wasm-opt -Oz --enable-bulk-memory --enable-reference-types --enable-nontrapping-float-to-int \
  --enable-sign-ext --enable-mutable-globals --enable-multivalue "$OUT/laptop_bg.wasm" -o "$OUT/laptop_bg.wasm"
