"""AN-D03 (dev): 打卡规则配置持久化 — 可合并 Django ORM 合成种子脚本。

用法（在 AiNong Backend 目录下，配合 Backend.settings.ci 与隔离 MySQL）:
    python manage.py shell < /path/to/frozen/tasks/AN-D03/seed.py
或在统一合并脚本中导入:
    from seed import seed; seed()

不硬编码任何数据库主键，全部以自然键 (code / username) 幂等写入。
账号凭据优先从环境变量 LLM4ST_ACCOUNTS_FILE 读取，避免在公开仓库硬编码敏感信息。
"""

import json
import os
from pathlib import Path

from django.contrib.auth import get_user_model
from django.db import transaction

from Account.management.commands.seed_ci_api import require_ci_database
from Account.models import Role
from Yard.models import Depot, UserProfile

DEPOT_CODE = "V05-DEPOT-LC01"
DEPOT_NAME = "聊城东昌府实验收储点"
DEFAULT_ACCOUNTS = {
    "depot_admin": ("19900050001", os.environ.get("LLM4ST_SYNTHETIC_PASSWORD", "LocalSynthFixture-V05!")),
}


def _load_credential(role_key: str) -> tuple[str, str]:
    accounts_file = os.environ.get("LLM4ST_ACCOUNTS_FILE", "").strip()
    if accounts_file and Path(accounts_file).is_file():
        data = json.loads(Path(accounts_file).read_text(encoding="utf-8"))
        entry = (data.get("ainong") or {}).get(role_key)
        if entry and entry.get("username") and entry.get("password"):
            return str(entry["username"]), str(entry["password"])
    return DEFAULT_ACCOUNTS[role_key]


def seed() -> dict:
    require_ci_database()
    phone, password = _load_credential("depot_admin")
    with transaction.atomic():
        depot_role = Role.objects.get(code=UserProfile.ROLE_DEPOT_ADMIN)
        depot, _ = Depot.objects.update_or_create(
            code=DEPOT_CODE,
            defaults={
                "name": DEPOT_NAME,
                "city": "聊城市",
                "district": "东昌府区",
                "address": "聊城市东昌府区实验路1号",
                "is_purchase_station": True,
                "booking_enabled": True,
                "camera_checkin_mode": Depot.CAMERA_CHECKIN_BOOKED_ONLY,
                "daily_vehicle_quota_limit": 30,
                "daily_online_quota_limit": 25,
                "daily_onsite_quota_limit": 5,
                "is_delete": False,
            },
        )
        user, _ = get_user_model().objects.get_or_create(username=phone)
        user.is_active = True
        user.is_staff = False
        user.is_superuser = False
        user.set_password(password)
        user.save()
        profile, _ = UserProfile.objects.update_or_create(
            user=user,
            defaults={
                "phone": phone,
                "real_name": "陈明远",
                "role": depot_role,
                "depot": depot,
                "verified": True,
                "is_delete": False,
            },
        )
        profile.roles.set([depot_role])
    result = {
        "task_id": "AN-D03",
        "depot_code": depot.code,
        "depot_name": depot.name,
        "camera_checkin_mode": depot.camera_checkin_mode,
        "depot_admin_username": phone,
    }
    print(f"[seed AN-D03] ready: {json.dumps(result, ensure_ascii=False)}")
    return result


if __name__ in ("__main__", "django.core.management.commands.shell"):
    seed()
