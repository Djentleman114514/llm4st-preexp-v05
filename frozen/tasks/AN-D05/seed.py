"""AN-D05 (dev): 员工管理多条件组合筛选与重置 — 可合并 Django ORM 合成种子脚本。

用法:
    python manage.py shell < /path/to/frozen/tasks/AN-D05/seed.py
无硬编码数据库主键，全部基于自然键 (Depot.code / User.username) 幂等写入。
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
DEFAULT_SYNTH_PASS = os.environ.get("LLM4ST_SYNTHETIC_PASSWORD", "LocalSynthFixture-V05!")


def _load_credential(role_key: str, default_phone: str) -> tuple[str, str]:
    accounts_file = os.environ.get("LLM4ST_ACCOUNTS_FILE", "").strip()
    if accounts_file and Path(accounts_file).is_file():
        data = json.loads(Path(accounts_file).read_text(encoding="utf-8"))
        entry = (data.get("ainong") or {}).get(role_key)
        if entry and entry.get("username") and entry.get("password"):
            return str(entry["username"]), str(entry["password"])
    return default_phone, DEFAULT_SYNTH_PASS


def _upsert_user(phone: str, password: str, real_name: str, role: Role, depot: Depot):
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
            "real_name": real_name,
            "role": role,
            "depot": depot,
            "verified": True,
            "is_delete": False,
        },
    )
    profile.roles.set([role])
    return user


def seed() -> dict:
    require_ci_database()
    admin_phone, admin_pwd = _load_credential("depot_admin", "19900050001")
    with transaction.atomic():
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
        role_admin = Role.objects.get(code=UserProfile.ROLE_DEPOT_ADMIN)
        role_register = Role.objects.get(code=UserProfile.ROLE_STAFF_REGISTER)
        role_checkin = Role.objects.get(code=UserProfile.ROLE_STAFF_CHECKIN)
        role_sample = Role.objects.get(code=UserProfile.ROLE_STAFF_SAMPLE)

        _upsert_user(admin_phone, admin_pwd, "陈明远", role_admin, depot)

        # 合成现场员工：1 目标（登记员 + 张明） + 3 干扰（不同岗位同名 / 同岗位异名 / 异岗异名）
        staff_specs = [
            ("19900050101", "张明远", role_register),  # 目标：登记员 + 关键字「张明」
            ("19900050102", "张明涛", role_checkin),   # 干扰：打卡员 + 关键字「张明」
            ("19900050103", "李华伟", role_register),  # 干扰：登记员 + 非目标关键字
            ("19900050104", "王强峰", role_sample),    # 干扰：扦样员 + 非目标关键字
        ]
        for phone, name, role in staff_specs:
            _upsert_user(phone, DEFAULT_SYNTH_PASS, name, role, depot)

    result = {
        "task_id": "AN-D05",
        "depot_code": depot.code,
        "seeded_staff": [
            {"phone": p, "real_name": n, "role": r.code} for p, n, r in staff_specs
        ],
    }
    print(f"[seed AN-D05] ready: {json.dumps(result, ensure_ascii=False)}")
    return result


if __name__ in ("__main__", "django.core.management.commands.shell"):
    seed()
