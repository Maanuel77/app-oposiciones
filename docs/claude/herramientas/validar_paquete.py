"""Valida el paquete de skills (Claude Code + Codex) y los documentos de docs/claude.

Uso, desde la raíz del repositorio:

    python -I docs/claude/herramientas/validar_paquete.py .

Sale con código 1 si hay errores. Los avisos no hacen fallar.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from generar_skills_codex import CLAUDE_DIR, CODEX_DIR, build, parse_skill  # noqa: E402

NOMBRE = re.compile(r"^[a-z0-9][a-z0-9-]{0,63}$")
CLAVES_CLAUDE = {
    "name", "description", "when_to_use", "argument-hint", "arguments", "disable-model-invocation",
    "user-invocable", "allowed-tools", "disallowed-tools", "model", "effort", "context", "agent",
    "background", "hooks", "paths", "shell", "metadata", "license", "compatibility",
}
# Datos que caducan: deben vivir solo en docs/claude/repositorio.md.
FOTOGRAFIA = re.compile(r"(Spring Boot \d|Java \d\d|Angular \^?\d\d|en la fotograf[ií]a|[0-9a-f]{40})")
SECRETOS = re.compile(r"(ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9]{20,})")
ENLACE = re.compile(r"\[[^\]]*\]\(([^)\s]+)\)")

errores: list[str] = []
avisos: list[str] = []


def check_skills(root: Path, base: Path, codex: bool) -> None:
    for d in sorted((root / base).iterdir()):
        f = d / "SKILL.md"
        if not f.is_file():
            errores.append(f"{d}: falta SKILL.md")
            continue
        text = f.read_text(encoding="utf-8")
        try:
            meta, body = parse_skill(text)
        except ValueError as e:
            errores.append(f"{f}: {e}")
            continue
        if meta.get("name") != d.name or not NOMBRE.match(d.name):
            errores.append(f"{f}: name '{meta.get('name')}' debe coincidir con la carpeta y ser kebab-case")
        desc = meta.get("description", "")
        if not desc:
            errores.append(f"{f}: description vacía")
        elif len(desc) > 1024:
            errores.append(f"{f}: description de {len(desc)} caracteres (máx. 1024)")
        if codex:
            if set(meta) - {"name", "description"}:
                errores.append(f"{f}: claves no soportadas por Codex: {sorted(set(meta) - {'name', 'description'})}")
            if "$ARGUMENTS" in body:
                errores.append(f"{f}: contiene $ARGUMENTS (solo Claude Code)")
        else:
            desconocidas = set(meta) - CLAVES_CLAUDE
            if desconocidas:
                errores.append(f"{f}: claves de frontmatter desconocidas: {sorted(desconocidas)}")
            if "argument-hint" in meta and "$ARGUMENTS" not in body:
                avisos.append(f"{f}: tiene argument-hint pero no usa $ARGUMENTS")
            if meta.get("context") == "fork" and "AskUserQuestion" in body:
                errores.append(f"{f}: usa AskUserQuestion dentro de context: fork (no disponible en subagentes)")
        lineas = text.count("\n")
        if lineas > 500:
            errores.append(f"{f}: {lineas} líneas (recomendado < 500)")
        if FOTOGRAFIA.search(body):
            errores.append(f"{f}: contiene datos fechados ({FOTOGRAFIA.search(body).group(0)!r}); muévelos a repositorio.md")


def check_links(root: Path) -> None:
    md_files = [root / "AGENTS.md", root / "CLAUDE.md"]
    for sub in ("docs/claude", ".claude", ".agents"):
        if (root / sub).is_dir():
            md_files += sorted((root / sub).rglob("*.md"))
    for f in md_files:
        if not f.is_file():
            errores.append(f"Falta {f.relative_to(root)}")
            continue
        text = f.read_text(encoding="utf-8")
        text = re.sub(r"```.*?```", "", text, flags=re.S)
        for target in ENLACE.findall(text):
            if re.match(r"^[a-z]+:", target) or target.startswith("#"):
                continue
            path = (f.parent / target.split("#")[0]).resolve()
            if path.exists():
                continue
            rel = f.relative_to(root)
            if "docs/docentes" in path.as_posix() or "/docentes/" in path.as_posix():
                avisos.append(f"{rel}: enlace a material docente local no presente: {target}")
            elif root.resolve() not in path.parents:
                avisos.append(f"{rel}: enlace fuera del paquete (se resolverá en el repo): {target}")
            else:
                errores.append(f"{rel}: enlace roto: {target}")


def main() -> int:
    root = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
    check_skills(root, CLAUDE_DIR, codex=False)
    if (root / CODEX_DIR).is_dir():
        check_skills(root, CODEX_DIR, codex=True)
        esperado = build(root)
        actual = {p.relative_to(root): p.read_text(encoding="utf-8")
                  for p in (root / CODEX_DIR).rglob("*") if p.is_file()}
        if esperado != actual:
            errores.append(".agents/skills no coincide con .claude/skills: ejecuta generar_skills_codex.py")
    else:
        avisos.append("No hay .agents/skills (versión Codex) generadas")

    claude_md = (root / "CLAUDE.md").read_text(encoding="utf-8") if (root / "CLAUDE.md").is_file() else ""
    if "@AGENTS.md" not in claude_md:
        errores.append("CLAUDE.md no importa @AGENTS.md")
    agents = root / "AGENTS.md"
    if agents.is_file() and agents.stat().st_size > 32 * 1024:
        errores.append("AGENTS.md supera 32 KiB (límite por defecto de Codex)")

    settings = root / ".claude/settings.json"
    if settings.is_file():
        try:
            data = json.loads(settings.read_text(encoding="utf-8"))
            if not data.get("permissions", {}).get("deny"):
                avisos.append(".claude/settings.json sin reglas deny")
        except json.JSONDecodeError as e:
            errores.append(f".claude/settings.json no es JSON válido: {e}")

    check_links(root)

    for sub in (".claude", ".agents", ".codex", "docs/claude"):
        for f in (root / sub).rglob("*") if (root / sub).is_dir() else []:
            if f.is_file() and f.suffix in {".md", ".json", ".yaml", ".rules", ".py"}:
                if SECRETOS.search(f.read_text(encoding="utf-8", errors="ignore")):
                    errores.append(f"{f.relative_to(root)}: posible secreto")

    for a in avisos:
        print(f"AVISO  {a}")
    for e in errores:
        print(f"ERROR  {e}")
    print(f"\n{len(errores)} errores, {len(avisos)} avisos")
    return 1 if errores else 0


if __name__ == "__main__":
    sys.exit(main())
