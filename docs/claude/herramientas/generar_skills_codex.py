"""Genera las skills de Codex (.agents/skills) a partir de las de Claude Code (.claude/skills).

Fuente única: .claude/skills/<nombre>/. No edites .agents/skills a mano: edita la skill de
Claude y vuelve a ejecutar este script desde la raíz del repositorio:

    python -I docs/claude/herramientas/generar_skills_codex.py .

Transformaciones:
- Frontmatter: Codex solo usa `name` y `description`. `disable-model-invocation: true`
  se traduce a agents/openai.yaml con `policy.allow_implicit_invocation: false`.
- `$ARGUMENTS` (sustitución de Claude Code) se sustituye por una explicación de la entrada.
- `context: fork` (aislamiento automático de Claude) se convierte en una nota para abrir
  una sesión nueva de Codex en modo de solo lectura.
- Los archivos de apoyo de cada skill se copian tal cual (misma profundidad de rutas,
  así que los enlaces relativos a docs/ siguen funcionando).
"""
from __future__ import annotations

import shutil
import sys
from pathlib import Path

CLAUDE_DIR = Path(".claude/skills")
CODEX_DIR = Path(".agents/skills")
MARCA = "<!-- Generado desde .claude/skills/{name}/SKILL.md con docs/claude/herramientas/generar_skills_codex.py. No editar aquí. -->"


def parse_skill(text: str) -> tuple[dict[str, str], str]:
    """Devuelve (frontmatter, cuerpo). Frontmatter simple de una línea por clave."""
    if not text.startswith("---\n"):
        raise ValueError("SKILL.md sin frontmatter")
    end = text.index("\n---\n", 4)
    meta: dict[str, str] = {}
    for line in text[4:end].splitlines():
        if not line.strip():
            continue
        key, _, value = line.partition(":")
        value = value.strip()
        if len(value) >= 2 and value[0] == value[-1] == '"':
            value = value[1:-1]
        meta[key.strip()] = value
    return meta, text[end + 5:]


def yaml_str(value: str) -> str:
    return '"' + value.replace("\\", "\\\\").replace('"', '\\"') + '"'


def codex_skill(meta: dict[str, str], body: str) -> str:
    name = meta["name"]
    hint = meta.get("argument-hint", "").strip()
    entrada = f"el texto que acompaña a `${name}`" + (f" (formato: `{hint}`)" if hint else "")
    body = body.replace("Entrada: `$ARGUMENTS`", f"Entrada: {entrada}")
    body = body.replace("`$ARGUMENTS`", "la entrada").replace("$ARGUMENTS", "la entrada")

    notas = []
    if meta.get("context") == "fork":
        notas.append(
            "> **Codex:** esta skill no se aísla automáticamente. Ejecútala en una **sesión nueva** "
            "de Codex, distinta de la de implementación, y trabaja en **solo lectura**: no edites archivos."
        )
    if meta.get("disable-model-invocation") == "true":
        notas.append(f"> **Codex:** skill de invocación manual (`${name}`). No la ejecutes por iniciativa propia.")

    head = f"---\nname: {name}\ndescription: {yaml_str(meta['description'])}\n---\n"
    marca = MARCA.format(name=name)
    extra = ("\n" + "\n>\n".join(notas) + "\n") if notas else ""
    return f"{head}{marca}\n{extra}{body}"


def openai_yaml(meta: dict[str, str]) -> str | None:
    if meta.get("disable-model-invocation") != "true":
        return None
    return "policy:\n  allow_implicit_invocation: false\n"


def build(root: Path) -> dict[Path, str]:
    """Calcula el contenido esperado de .agents/skills (ruta relativa -> texto)."""
    out: dict[Path, str] = {}
    for skill_dir in sorted((root / CLAUDE_DIR).iterdir()):
        if not (skill_dir / "SKILL.md").is_file():
            continue
        name = skill_dir.name
        for f in sorted(skill_dir.rglob("*")):
            if not f.is_file():
                continue
            rel = f.relative_to(skill_dir)
            text = f.read_text(encoding="utf-8")
            if rel == Path("SKILL.md"):
                meta, body = parse_skill(text)
                text = codex_skill(meta, body)
                y = openai_yaml(meta)
                if y:
                    out[CODEX_DIR / name / "agents" / "openai.yaml"] = y
            out[CODEX_DIR / name / rel] = text
    return out


def main() -> int:
    root = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
    if not (root / CLAUDE_DIR).is_dir():
        print(f"No existe {root / CLAUDE_DIR}", file=sys.stderr)
        return 1
    target = root / CODEX_DIR
    if target.exists():
        shutil.rmtree(target)
    files = build(root)
    for rel, text in files.items():
        dest = root / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(text, encoding="utf-8", newline="\n")
    skills = sorted({p.parts[2] for p in files})
    print(f"Generadas {len(skills)} skills de Codex en {target}: {', '.join(skills)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
