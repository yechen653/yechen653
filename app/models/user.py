"""用户表。

这里只描述"数据库长什么样"，不掺接口的事。
"""

from datetime import datetime

from sqlalchemy import Boolean, DateTime, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)

    # unique=True → 数据库层面加唯一约束（不允许两个人重名）
    # index=True  → 登录时要按用户名查，加索引更快
    username: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    email: Mapped[str] = mapped_column(String(120), unique=True, index=True)

    # 关键：列名就叫 hashed_password，而不是 password。
    # 名字本身就在提醒你——这一列存的永远是哈希串，绝不放明文。
    # String(255)：bcrypt 结果是 60 个字符；留宽一点，将来换算法不用改表。
    hashed_password: Mapped[str] = mapped_column(String(255))

    # 停用开关：不删用户，只标记停用（阶段9 的"是否允许登录"会用到）
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    def __repr__(self) -> str:
        # 注意：repr 里也不要打印 hashed_password（日志同样可能泄露）
        return f"<User id={self.id} username={self.username!r}>"
