"""AN-E06 (eval): 公告列表三条件组合筛选 — 可合并 Django ORM 合成种子脚本。

用法:
    python manage.py shell < /path/to/frozen/tasks/AN-E06/seed.py
无硬编码数据库主键，按 (depot, title) 自然键幂等写入。
"""

import json
import os
from pathlib import Path

from django.contrib.auth import get_user_model
from django.db import transaction

from Account.management.commands.seed_ci_api import require_ci_database
from Account.models import Role
from Yard.models import Announcement, Depot, GrainType, UserProfile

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

        wheat = GrainType.objects.filter(name="小麦").first()
        corn = GrainType.objects.filter(name="玉米").first()

        # 1 条三条件全满足目标公告 + 3 条两两满足干扰公告
        announcements = [
            {
                "title": "V05夏粮小麦集中收购公告",
                "status": Announcement.STATUS_PUBLISHED,
                "category": Announcement.CATEGORY_PURCHASE,
                "grain_type": wheat,
                "body": "聊城东昌府实验收储点2026年夏粮小麦收购启动通知。",
                "sort_order": 40,
            },
            {
                "title": "V05夏粮小麦收购草稿通知",
                "status": Announcement.STATUS_DRAFT,
                "category": Announcement.CATEGORY_PURCHASE,
                "grain_type": wheat,
                "body": "干扰项1：草稿 + 收购公告 + 夏粮。",
                "sort_order": 30,
            },
            {
                "title": "V05夏粮托市收购政策信息",
                "status": Announcement.STATUS_PUBLISHED,
                "category": Announcement.CATEGORY_POLICY,
                "grain_type": wheat,
                "body": "干扰项2：已发布 + 政策信息 + 夏粮。",
                "sort_order": 20,
            },
            {
                "title": "V05秋粮玉米集中收购公告",
                "status": Announcement.STATUS_PUBLISHED,
                "category": Announcement.CATEGORY_PURCHASE,
                "grain_type": corn,
                "body": "干扰项3：已发布 + 收购公告 + 秋粮（不含夏粮）。",
                "sort_order": 10,
            },
        ]
        for item in announcements:
            Announcement.objects.update_or_create(
                depot=depot,
                title=item["title"],
                defaults={
                    "body": item["body"],
                    "category": item["category"],
                    "source_name": DEPOT_NAME,
                    "status": item["status"],
                    "scope": Announcement.SCOPE_DEPOT,
                    "city": "",
                    "grain_type": item["grain_type"],
                    "is_active": True,
                    "sort_order": item["sort_order"],
                    "created_by": admin_user,
                    "is_delete": False,
                },
            )

    result = {
        "task_id": "AN-E06",
        "depot_code": depot.code,
        "titles": [a["title"] for a in announcements],
    }
    print(f"[seed AN-E06] ready: {json.dumps(result, ensure_ascii=False)}")
    return result


if __name__ in ("__main__", "django.core.management.commands.shell"):
    seed()
