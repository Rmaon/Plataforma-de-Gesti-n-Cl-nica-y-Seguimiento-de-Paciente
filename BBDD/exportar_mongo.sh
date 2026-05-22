#!/bin/bash
# Exporta la colección de historiales de MongoDB a JSON
# Requiere mongoexport (incluido en las MongoDB Database Tools)
# https://www.mongodb.com/try/download/database-tools

OUTPUT="$(dirname "$0")/historiales.json"

mongoexport \
  --host localhost \
  --port 27017 \
  --db clinica \
  --collection historiales \
  --out "$OUTPUT" \
  --jsonArray

echo "Exportado en: $OUTPUT"
