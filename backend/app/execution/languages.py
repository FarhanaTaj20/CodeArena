
from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class LanguageConfig:
    name: str
    slug: str
    version: str
    file_extension: str
    docker_image: str
    source_filename: str
    compiler_command: tuple[str, ...] | None
    execution_command: tuple[str, ...]


LANGUAGE_CONFIGS = {
    "c": LanguageConfig(
        name="C",
        slug="c",
        version="C17",
        file_extension=".c",
        docker_image="gcc:14-bookworm",
        source_filename="main.c",
        compiler_command=(
            "gcc", "-std=c17", "-O2", "-pipe",
            "-o", "/workspace/program", "/workspace/main.c",
        ),
        execution_command=("/workspace/program",),
    ),

    "cpp": LanguageConfig(
        name="C++",
        slug="cpp",
        version="C++17",
        file_extension=".cpp",
        docker_image="gcc:14-bookworm",
        source_filename="main.cpp",
        compiler_command=(
            "g++", "-std=c++17", "-O2", "-pipe",
            "-o", "/workspace/program", "/workspace/main.cpp",
        ),
        execution_command=("/workspace/program",),
    ),

    "python": LanguageConfig(
        name="Python",
        slug="python",
        version="Python 3.12",
        file_extension=".py",
        docker_image="python:3.12-slim",
        source_filename="main.py",
        compiler_command=None,
        execution_command=("python", "/workspace/main.py"),
    ),

    "java": LanguageConfig(
        name="Java",
        slug="java",
        version="Java 21",
        file_extension=".java",
        docker_image="eclipse-temurin:21-jdk",
        source_filename="Main.java",
        compiler_command=("javac", "/workspace/Main.java"),
        execution_command=(
            "java", "-cp", "/workspace", "Main",
        ),
    ),

    "javascript": LanguageConfig(
        name="JavaScript",
        slug="javascript",
        version="Node.js 22",
        file_extension=".js",
        docker_image="node:22-slim",
        source_filename="main.js",
        compiler_command=None,
        execution_command=("node", "/workspace/main.js"),
    ),
}


# Database slugs and user-provided aliases mapped to runner slugs.
LANGUAGE_ALIASES = {
    "c": "c",
    "c-lang": "c",
    "c language": "c",
    "cpp": "cpp",
    "c++": "cpp",
    "python": "python",
    "py": "python",
    "java": "java",
    "javascript": "javascript",
    "js": "javascript",
}


def normalize_language_slug(slug: str) -> str:
    if not isinstance(slug, str) or not slug.strip():
        raise ValueError("Programming language is required.")

    normalized = slug.strip().lower()
    canonical_slug = LANGUAGE_ALIASES.get(normalized)

    if canonical_slug is None:
        raise ValueError(f"Unsupported programming language: {slug}")

    return canonical_slug


def get_language_config(slug: str) -> LanguageConfig:
    canonical_slug = normalize_language_slug(slug)
    return LANGUAGE_CONFIGS[canonical_slug]


def get_supported_languages() -> list[LanguageConfig]:
    return list(LANGUAGE_CONFIGS.values())


def is_language_supported(slug: str) -> bool:
    try:
        normalize_language_slug(slug)
        return True
    except ValueError:
        return False
