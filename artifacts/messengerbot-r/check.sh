#!/bin/sh
set -e
cd "$(dirname "$0")"
node --check flover-bot.js
cat chunks/flover-bot.part*.js > /tmp/flover-bot.combined.js
cmp /tmp/flover-bot.combined.js flover-bot.js
echo "OK: syntax valid and chunks in sync"