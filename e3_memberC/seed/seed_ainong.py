"""Seed the three Member C eval tasks on an isolated AiNong CI database."""
import json
import os
from datetime import timedelta
from pathlib import Path

from django.contrib.auth import get_user_model
from django.db import connection, transaction
from django.utils import timezone

from Account.management.commands.seed_ci_api import require_ci_database
from Booking.models import AppointmentRiskEvent, AppointmentUserRestriction
from Yard.models import Announcement, UserProfile


def subject(alias, name):
    user, _ = get_user_model().objects.update_or_create(
        username=f"fixture-v05-{alias.lower()}", defaults={"first_name": name}
    )
    if user.has_usable_password():
        user.set_unusable_password()
        user.save(update_fields=["password"])
    return user


@transaction.atomic
def seed():
    require_ci_database()
    if connection.settings_dict["NAME"] != "ainong_pr_ci_llm4st_v05":
        raise RuntimeError("Expected the dedicated V0.5 experiment database")

    accounts = json.loads(Path(os.environ["LLM4ST_ACCOUNTS_FILE"]).read_text())
    admin = UserProfile.objects.select_related("user", "depot").get(
        user__username=accounts["ainong"]["depot_admin"]["username"]
    )
    depot = admin.depot
    if depot is None:
        raise RuntimeError("The fixture depot administrator must belong to a depot")

    now = timezone.now()
    for alias, name in [("U1", "陆明远"), ("U2", "蒋文博")]:
        user = subject(alias, name)
        AppointmentUserRestriction.objects.update_or_create(
            user=user, depot=depot, restriction_type=AppointmentUserRestriction.TYPE_TEMPORARY,
            defaults={
                "starts_at": now - timedelta(days=1), "ends_at": None,
                "lifted_at": None, "lifted_by": None, "lift_reason": "", "is_delete": False,
            },
        )

    for title, body in [
        ("南仓小麦样品复核安排", "本周三上午复核南仓小麦留样，复核记录提交质检室。"),
        ("北仓粮情巡查安排", "本周四下午巡查北仓粮温，巡查结束后登记台账。"),
    ]:
        Announcement.objects.update_or_create(
            depot=depot, title=title,
            defaults={
                "body": body, "scope": Announcement.SCOPE_DEPOT,
                "category": Announcement.CATEGORY_SERVICE, "source_name": depot.name,
                "status": Announcement.STATUS_DRAFT, "created_by": admin.user,
                "submitted_by": None, "submitted_at": None, "reviewed_by": None,
                "reviewed_at": None, "review_reason": "", "is_active": True, "is_delete": False,
            },
        )

    for alias, name in [("P1", "周景川"), ("P2", "沈立新")]:
        user = subject(alias, name)
        AppointmentUserRestriction.objects.filter(user=user, depot=depot).delete()
        AppointmentRiskEvent.objects.update_or_create(
            user=user, depot=depot, fingerprint_digest=f"v05-e13-{alias.lower()}",
            defaults={
                "event_type": AppointmentRiskEvent.TYPE_MATERIAL_ANOMALY,
                "severity": 2, "status": AppointmentRiskEvent.STATUS_OPEN, "is_delete": False,
                "handled_by": None, "handled_at": None, "handling_note": "",
            },
        )


seed()
