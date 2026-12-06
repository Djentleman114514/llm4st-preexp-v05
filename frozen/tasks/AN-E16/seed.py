"""AN-E16 (eval): 角色权限配置脏态还原与保存持久化 — 可合并 Django ORM 合成种子脚本。

用法:
    python manage.py shell < /path/to/frozen/tasks/AN-E16/seed.py
无硬编码数据库主键，按 Role.code / User.username 自然键幂等写入。
"""

import json
import os
from pathlib import Path

from django.contrib.auth import get_user_model
from django.db import transaction

from Account.management.commands.seed_ci_api import require_ci_database
from Account.models import Permission, Role, RolePermission
from Yard.models import UserProfile

DEFAULT_SYNTH_PASS = os.environ.get("LLM4ST_SYNTHETIC_PASSWORD", "LocalSynthFixture-V05!")
TEST_ROLE_CODE = "staff_e16_test"
TEST_ROLE_NAME = "E16权限测试岗"
INITIAL_PERM_CODES = ["announce:view", "station:view_public"]


def _load_credential(role_key: str, default_phone: str) -> tuple[str, str]:
    accounts_file = os.environ.get("LLM4ST_ACCOUNTS_FILE", "").strip()
    if accounts_file and Path(accounts_file).is_file():
        data = json.loads(Path(accounts_file).read_text(encoding="utf-8"))
        entry = (data.get("ainong") or {}).get(role_key)
        if entry and entry.get("username") and entry.get("password"):
            return str(entry["username"]), str(entry["password"])
    return default_phone, DEFAULT_SYNTH_PASS


def seed() -> dict:
    require_ci_database()
    prov_phone, prov_pwd = _load_credential("province_admin", "19900050005")
    with transaction.atomic():
        role_prov = Role.objects.get(code=UserProfile.ROLE_PROVINCE_ADMIN)
        prov_user, _ = get_user_model().objects.get_or_create(username=prov_phone)
        prov_user.is_active = True
        prov_user.is_staff = False
        prov_user.is_superuser = False
        prov_user.set_password(prov_pwd)
        prov_user.save()
        profile, _ = UserProfile.objects.update_or_create(
            user=prov_user,
            defaults={
                "phone": prov_phone,
                "real_name": "吴建国",
                "role": role_prov,
                "depot": None,
                "verified": True,
                "is_delete": False,
            },
        )
        profile.roles.set([role_prov])

        test_role, _ = Role.objects.update_or_create(
            code=TEST_ROLE_CODE,
            defaults={
                "name": TEST_ROLE_NAME,
                "category": Role.CATEGORY_STAFF,
                "description": "V0.5 AN-E16 独立权限配置测试岗位（非管理员自身岗位）",
                "is_system": False,
                "is_active": True,
                "is_delete": False,
            },
        )
        RolePermission.objects.filter(role=test_role).delete()
        for code in INITIAL_PERM_CODES:
            perm = Permission.objects.get(code=code, is_delete=False)
            RolePermission.objects.create(role=test_role, permission=perm)

    result = {
        "task_id": "AN-E16",
        "province_admin_username": prov_phone,
        "test_role_code": TEST_ROLE_CODE,
        "test_role_name": TEST_ROLE_NAME,
        "initial_perm_count": len(INITIAL_PERM_CODES),
    }
    print(f"[seed AN-E16] ready: {json.dumps(result, ensure_ascii=False)}")
    return result


if __name__ in ("__main__", "django.core.management.commands.shell"):
    seed()
