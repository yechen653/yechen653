"""开发用脚本：建表 + 创建 demo 用户（在 blog-api 目录、已 conda activate 的前提下跑）。

    python -m app.seed            # 建表；没有 demo 用户就创建一个
    python -m app.seed --rebuild  # 删掉现有表再重建（【表结构改了之后用这个】）

为什么需要 --rebuild？
    create_all() 只建"还不存在的表"，已经存在的表它【一个字都不改】。
    所以给模型加了列之后，光跑 python -m app.seed 是没用的——
    旧表的列不会自动多出来，接口一查就会报 "Unknown column ..."。
    drop_all() + create_all() 就是开发阶段最粗暴也最省事的解法。
    （正式项目里做同样的事要用 Alembic 迁移：它生成 ALTER TABLE，
      能在【不丢数据】的前提下加列，这才是生产环境的做法。）

它和 Web 服务是两件事：服务只管读写，建表和造数据用脚本单独做。
"""

import sys

from sqlalchemy import select

from app.core.database import Base, SessionLocal, engine
from app.core.security import hash_password
# 导入模型包 → 触发 app/models/__init__.py → users 表注册到 Base.metadata
from app.models import User

# 开发用账号：跑完 seed 就能直接拿它登录，省得每次都去注册
DEMO_USER = {"username": "alice", "email": "alice@example.com", "password": "secret123"}


def get_or_create_demo_user(db) -> User:
    """拿到 demo 用户，没有就建一个。

    为什么不能直接 db.add(User(...))？
        username / email 上有唯一约束，第二次跑 seed 就会撞上。
        所以还是"先查后建"——和注册接口里的思路完全一样。
    """
    user = db.scalars(select(User).where(User.username == DEMO_USER["username"])).first()
    if user is None:
        user = User(
            username=DEMO_USER["username"],
            email=DEMO_USER["email"],
            hashed_password=hash_password(DEMO_USER["password"]),
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        print(f"      已创建 demo 用户：{user.username} / {DEMO_USER['password']}")
    else:
        print(f"      demo 用户已存在：{user.username}（密码是你注册时那个）")
    return user


def main() -> None:
    rebuild = "--rebuild" in sys.argv

    if rebuild:
        Base.metadata.drop_all(bind=engine)
        print("[0/1] 已删除现有表（表结构改动后必须重建）")

    # 建表：只建"还不存在的表"，已存在的表不动、不清数据
    Base.metadata.create_all(bind=engine)
    print("[1/1] 建表完成（已存在的表跳过）")

    with SessionLocal() as db:
        get_or_create_demo_user(db)


if __name__ == "__main__":
    main()
