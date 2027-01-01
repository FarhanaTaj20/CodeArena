from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class ResourceLimits:
    time_limit_ms: int = 2000
    memory_limit_mb: int = 256
    cpu_limit: float = 1.0
    output_limit_bytes: int = 1024 * 1024
    max_processes: int = 64


DEFAULT_LIMITS = ResourceLimits()


def get_resource_limits(
    time_limit_ms: int | None = None,
    memory_limit_mb: int | None = None,
) -> ResourceLimits:
    time_limit = (
        time_limit_ms
        if time_limit_ms is not None
        else DEFAULT_LIMITS.time_limit_ms
    )

    memory_limit = (
        memory_limit_mb
        if memory_limit_mb is not None
        else DEFAULT_LIMITS.memory_limit_mb
    )

    if not 100 <= time_limit <= 30000:
        raise ValueError("Time limit must be between 100 and 30000 ms.")

    if not 16 <= memory_limit <= 2048:
        raise ValueError("Memory limit must be between 16 and 2048 MB.")

    return ResourceLimits(
        time_limit_ms=time_limit,
        memory_limit_mb=memory_limit,
        cpu_limit=DEFAULT_LIMITS.cpu_limit,
        output_limit_bytes=DEFAULT_LIMITS.output_limit_bytes,
        max_processes=DEFAULT_LIMITS.max_processes,
    )