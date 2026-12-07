"""AN-E07 (eval): 企业客户信用代码校验与限额隔离更新 — 可合并 Django ORM 合成种子脚本。

用法:
    python manage.py shell < /path/to/frozen/tasks/AN-E07/seed.py
无硬编码数据库主键，按 (depot, credit_code_digest) 自然键幂等写入。
"""

from decimal import Decimal
import json
import os
from pathlib import Path

from django.contrib.auth import get_user_model
from django.db import transaction

from Account.management.commands.seed_ci_api import require_ci_database
from Account.models import Role
from Account.v2.services import digest_identity, mask_identity
from Booking.models import EnterpriseBookingLimit
from Yard.models import Depot, UserProfile

DEPOT_CODE = "V05-DEPOT-LC01"
DEPOT_NAME = "聊城东昌府实验收储点"
DEFAULT_SYNTH_PASS = os.environ.get("LLM4ST_SYNTHETIC_PASSWORD", "LocalSynthFixture-V05!")

# 18 位合成统一社会信用代码（仅使用 GB 32100 字符集 0-9A-HJ-NPQRTUWXY）
ENTERPRISE_A = {
    "name": "东昌府宏丰粮贸有限公司",
    "credit_code": "91371500MA3U05A001",
    "annual_tonnage_limit": Decimal("300.00"),
    "daily_vehicle_limit": 5,
}
ENTERPRISE_B = {
    "name": "聊城润田农业发展有限公司",
    "credit_code": "91371500MA3U05B002",
    "annual_tonnage_limit": Decimal("420.00"),
    "daily_vehicle_limit": 6,
}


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
        admin_user, _ = get_user_model().objects.get_or_create(username=admin_phone)
        admin_user.is_active = True
        admin_user.set_password(admin_pwd)
        admin_user.save()
        profile, _ = UserProfile.objects.update_or_create(
            user=admin_user,
            defaults={
                "phone": admin_phone,
                "real_name": "陈明远",
                "role": role_admin,
                "depot": depot,
                "verified": True,
                "is_delete": False,
            },
        )
        profile.roles.set([role_admin])

        for ent in (ENTERPRISE_A, ENTERPRISE_B):
            digest = digest_identity(ent["credit_code"])
            masked = mask_identity(ent["credit_code"])
            EnterpriseBookingLimit.objects.update_or_create(
                depot=depot,
                credit_code_digest=digest,
                defaults={
                    "enterprise_name": ent["name"],
                    "credit_code_masked": masked,
                    "annual_tonnage_limit": ent["annual_tonnage_limit"],
                    "daily_vehicle_limit": ent["daily_vehicle_limit"],
                },
            )

    result = {
        "task_id": "AN-E07",
        "depot_code": depot.code,
        "enterprise_a": ENTERPRISE_A["name"],
        "enterprise_b": ENTERPRISE_B["name"],
    }
    print(f"[seed AN-E07] ready: {json.dumps(result, ensure_ascii=False)}")
    return result


if __name__ in ("__main__", "django.core.management.commands.shell"):
    seed()
