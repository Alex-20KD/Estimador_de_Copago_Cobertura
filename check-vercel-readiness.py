#!/usr/bin/env python3
"""
Verifica la configuración de VIACOPAGO antes de desplegar en Vercel.

Regla de seguridad:
- frontend/.env solo debe contener BACKEND_API_URL.
- GEMINI_API_KEY y SUPABASE_SERVICE_ROLE_KEY son secretos del backend.

El script no imprime valores de variables, solo nombres.
"""

import json
import os
import sys
from pathlib import Path

FRONTEND_ENV = Path("frontend/.env")
BACKEND_ENV = Path("backend/.env")

FRONTEND_REQUIRED = ["BACKEND_API_URL"]
FRONTEND_FORBIDDEN = [
    "GEMINI_API_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
]
BACKEND_REQUIRED = ["GEMINI_API_KEY", "SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"]


def read_env_file(path: Path) -> dict[str, str]:
    """Lee un .env sin ejecutarlo y sin mostrar sus valores."""
    values: dict[str, str] = {}

    if not path.exists():
        return values

    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue

        key, value = line.split("=", 1)
        values[key.strip()] = value.strip().strip('"').strip("'")

    return values


def check_file(path: Path, description: str) -> bool:
    if path.exists():
        print(f"✅ {description}")
        return True

    print(f"❌ {description} - No encontrado: {path}")
    return False


def main() -> int:
    print("🚀 Verificando configuración para Vercel...\n")

    print("📁 Verificando estructura del proyecto...")
    required_files = [
        (Path("vercel.json"), "vercel.json"),
        (Path("frontend/package.json"), "Frontend package.json"),
        (Path("frontend/next.config.js"), "Next.js config"),
        (Path("frontend/app/api/health/route.js"), "Health endpoint"),
        (Path("frontend/app/api/analyze-symptom/route.js"), "Analyze symptom endpoint"),
        (Path("frontend/app/api/estimate-copay/route.js"), "Estimate copay endpoint"),
        (Path("backend/package.json"), "Backend package.json"),
    ]

    files_ok = True
    for path, description in required_files:
        if not check_file(path, description):
            files_ok = False
    print()

    print("🔐 Verificando variables del frontend...")
    frontend_env = read_env_file(FRONTEND_ENV)
    frontend_missing = [
        name for name in FRONTEND_REQUIRED if not frontend_env.get(name, "").strip()
    ]
    forbidden_present = [
        name for name in FRONTEND_FORBIDDEN if frontend_env.get(name, "").strip()
    ]

    if frontend_missing:
        print("❌ Faltan variables obligatorias en frontend/.env:")
        for name in frontend_missing:
            print(f"   - {name}")
    else:
        print("✅ frontend/.env define BACKEND_API_URL")

    if forbidden_present:
        print("❌ El frontend no debe contener secretos ni variables de Supabase:")
        for name in forbidden_present:
            print(f"   - {name}")
        print("   Mueve esos valores a backend/.env o al panel de Vercel/Render.")
    else:
        print("✅ No hay claves secretas en frontend/.env")
    print()

    print("🔐 Verificando variables del backend (solo nombres)...")
    backend_env = read_env_file(BACKEND_ENV)
    backend_missing = []
    for name in BACKEND_REQUIRED:
        value = os.environ.get(name, "").strip() or backend_env.get(name, "").strip()
        if not value:
            backend_missing.append(name)

    if backend_missing:
        print("⚠️  Variables del backend no configuradas localmente:")
        for name in backend_missing:
            print(f"   - {name}")
        print("   Configúralas en backend/.env o en el panel de Vercel/Render.")
    else:
        print("✅ Variables del backend presentes (entorno o backend/.env)")
    print()

    print("📦 Verificando dependencias...")
    deps_ok = True

    frontend_package = Path("frontend/package.json")
    if frontend_package.exists():
        package_data = json.loads(frontend_package.read_text(encoding="utf-8"))
        frontend_deps = package_data.get("dependencies", {})
        for dependency in ["next", "react", "react-dom"]:
            if dependency in frontend_deps:
                print(f"✅ frontend: {dependency}")
            else:
                print(f"❌ frontend: falta {dependency}")
                deps_ok = False

    backend_package = Path("backend/package.json")
    if backend_package.exists():
        package_data = json.loads(backend_package.read_text(encoding="utf-8"))
        backend_deps = package_data.get("dependencies", {})
        for dependency, description in {
            "@google/generative-ai": "clasificación con Gemini",
            "@supabase/supabase-js": "consultas a Supabase",
        }.items():
            if dependency in backend_deps:
                print(f"✅ backend: {dependency} ({description})")
            else:
                print(f"❌ backend: falta {dependency} ({description})")
                deps_ok = False
    print()

    print("=" * 60)
    print("📋 RESUMEN")
    print("=" * 60)

    hard_failures = (
        not files_ok
        or bool(frontend_missing)
        or bool(forbidden_present)
        or not deps_ok
    )

    if hard_failures:
        print("\n❌ Hay problemas que resolver antes de desplegar.")
        return 1

    if backend_missing:
        print("\n⚠️  El frontend está listo, pero el backend necesita variables en producción.")
        print("   Configúralas en Vercel (servicio backend) o en Render.")
    else:
        print("\n✅ ¡Listo para desplegar en Vercel!")

    print("\nPróximos pasos:")
    print("1. Verifica BACKEND_API_URL en Vercel.")
    print("2. Configura los secretos solo en el backend.")
    print("3. git push")
    print("4. Vercel desplegará automáticamente.\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
