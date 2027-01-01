
import redis

from app.core.config import settings


# Central Redis connection
redis_client = redis.Redis.from_url(
    settings.REDIS_URL,
    decode_responses=True,
    socket_connect_timeout=5,
    socket_timeout=5,
    health_check_interval=30,
)


def get_redis() -> redis.Redis:
    return redis_client


def check_redis_connection() -> bool:
    try:
        return bool(redis_client.ping())
    except redis.RedisError:
        return False


def close_redis_connection() -> None:
    redis_client.close()
