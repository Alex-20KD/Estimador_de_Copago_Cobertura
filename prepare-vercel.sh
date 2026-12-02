#!/bin/bash
# Prepara y verifica el despliegue en Vercel.
# Regla de seguridad: el frontend SOLO conoce BACKEND_API_URL.
# GEMINI_API_KEY y SUPABASE_SERVICE_ROLE_KEY viven en el backend.

set -u

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR" || exit 1

FRONTEND_ENV="frontend/.env"
BACKEND_ENV="backend/.env"

echo "🚀 Preparando para despliegue en Vercel..."
echo ""

if [ ! -f "vercel.json" ]; then
  echo "❌ Error: No se encontró vercel.json"
  echo "Ejecuta este script desde la raíz del proyecto"
  exit 1
fi

echo "✅ Estructura del proyecto verificada"
echo ""

echo "📦 Verificando dependencias del frontend..."
cd frontend || exit 1

if [ ! -d "node_modules" ]; then
  echo "⚠️  node_modules no encontrado. Instalando dependencias..."
  npm install || exit 1
fi

if [ ! -f ".env" ]; then
  echo "⚠️  frontend/.env no encontrado. Creando desde .env.example..."
  cp .env.example .env
fi

cd "$ROOT_DIR" || exit 1
echo "✅ Dependencias verificadas"
echo ""

echo "🔐 Verificando variables del frontend..."
if ! grep -q '^BACKEND_API_URL=.' "$FRONTEND_ENV"; then
  echo "❌ Falta BACKEND_API_URL en $FRONTEND_ENV"
  echo "   Ejemplo: BACKEND_API_URL=http://localhost:4000"
  exit 1
fi

forbidden_vars=("GEMINI_API_KEY" "SUPABASE_SERVICE_ROLE_KEY" "NEXT_PUBLIC_SUPABASE_URL" "NEXT_PUBLIC_SUPABASE_ANON_KEY")
for var in "${forbidden_vars[@]}"; do
  if grep -q "^${var}=" "$FRONTEND_ENV"; then
    echo "❌ Variable secreta o innecesaria detectada en $FRONTEND_ENV: $var"
    echo "   El frontend solo debe definir BACKEND_API_URL."
    exit 1
  fi
done

echo "✅ El frontend solo usa BACKEND_API_URL"
echo ""

echo "🔐 Verificando variables del backend (solo nombres, sin mostrar valores)..."
backend_missing=()
for var in GEMINI_API_KEY SUPABASE_URL SUPABASE_SERVICE_ROLE_KEY; do
  if [ -z "${!var:-}" ] && ! grep -q "^${var}=." "$BACKEND_ENV" 2>/dev/null; then
    backend_missing+=("$var")
  fi
done

if [ ${#backend_missing[@]} -gt 0 ]; then
  echo "⚠️  Variables del backend no configuradas localmente:"
  for var in "${backend_missing[@]}"; do
    echo "   - $var"
  done
  echo ""
  echo "Configúralas en backend/.env para desarrollo local o en el panel de"
  echo "Vercel/Render para producción. Nunca las pongas en frontend/.env."
else
  echo "✅ Variables del backend presentes en $BACKEND_ENV"
fi

echo ""
echo "📝 Verificando build del frontend..."
cd frontend || exit 1
npm run build

if [ $? -eq 0 ]; then
  echo "✅ Build exitoso"
else
  echo "❌ Error en el build. Revisa los logs arriba"
  exit 1
fi

echo ""
echo "🎉 Preparación completada!"
echo ""
echo "Próximos pasos:"
echo "1. Configura BACKEND_API_URL en Vercel (frontend)."
echo "2. Configura GEMINI_API_KEY, SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en el backend."
echo "3. Push a GitHub: git push"
echo "4. Vercel desplegará automáticamente"
echo ""
echo "Para desplegar manualmente:"
echo "  vercel deploy --prod"
