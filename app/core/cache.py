"""Redis 客户端：本项目的第一个"外部服务依赖"。

它现在承担两件事：
    1. 健康检查：/health/redis 用 PING 判断 Redis 是否连得上；
    2. 限流：登录 / 注册按 IP 计数，超过窗口额度返回 429。

和 database.py 的分工：
    database.py 管【要长期保存的数据】（用户等）；
    cache.py    管【随时可以丢掉的临时数据】（限流窗口）。
    两套独立连接，谁挂了都不影响对方。
"""

import redis

from app.core.config import settings

# 模块级单例：和 engine 一样，整个应用共用一个（内部自带连接池，多线程安全）。
#
# decode_responses=True：Redis 里存的是字节，不加这个参数取回来是 b"1"；
#   加上它，redis-py 自动按 UTF-8 解码成 "1"，省得每处都 .decode()。
#
# 注意：from_url() 是【懒连接】—— 这里并不会真的去连 Redis，
#   要等到第一次真正执行命令才建立连接。
#   所以【Redis 没启动，应用照样能起】。
redis_client = redis.Redis.from_url(settings.REDIS_URL, decode_responses=True)


def ping_redis() -> bool:
    """对 Redis 发 PING，返回 True 表示连通。

    这一函数**不**做异常处理——让 RedisError 冒上去，由 caller 决定是 fail-open 还是
    fail-closed。健康检查选择 fail-closed：Redis 挂了就回 503，如实回答。
    """
    return redis_client.ping()
