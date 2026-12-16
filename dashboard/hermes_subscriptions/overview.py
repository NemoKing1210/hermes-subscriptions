"""Overview aggregates for the page and chat command (pure functions)."""

from __future__ import annotations

from datetime import date, timedelta

from .models import normalize_stored_subscription
from .money import base_total, sum_by_currency, to_base
from .schedule import (
    PER_YEAR_FACTORS,
    charges_between,
    is_paid,
    month_key,
    next_charge,
    per_year,
    shift_month,
)


def day_after_months(day: date, months: int) -> date:
    year, month = shift_month(day.year, day.month, months)
    return date(year, month, 1)


def enrich_entry(
    entry: dict,
    *,
    today: date,
    rates: dict,
    base: str,
    month_start: date,
    month_end: date,
) -> dict:
    enriched = normalize_stored_subscription(entry, today=today)
    nxt = next_charge(enriched, today)
    enriched["next_charge"] = nxt.isoformat() if nxt else None
    enriched["next_month"] = month_key(nxt) if nxt else None
    enriched["next_paid"] = bool(nxt) and is_paid(enriched, nxt)
    enriched["days_left"] = (nxt - today).days if nxt else None
    yearly = per_year(enriched)
    enriched["per_year"] = yearly
    if yearly:
        enriched["per_month"] = round(yearly / 12, 2)
    else:
        enriched["per_month"] = yearly
    currency = enriched["currency"]
    enriched["base_year"] = to_base(yearly, currency, base, rates)
    enriched["base_next"] = to_base(enriched.get("amount"), currency, base, rates)
    month_dates = charges_between(enriched, month_start, month_end)
    first = month_dates[0] if month_dates else None
    enriched["month_charge"] = first.isoformat() if first else None
    enriched["paid_this_month"] = bool(first) and is_paid(enriched, first)
    enriched["reminder_only"] = enriched.get("amount") is None and enriched["period"] == "once"
    return enriched


def _charge_item(entry: dict, when: date, today: date) -> dict:
    return {
        "id": entry.get("id"),
        "name": entry["name"],
        "date": when.isoformat(),
        "amount": entry.get("amount"),
        "currency": entry["currency"],
        "passed": when < today,
        "paid": is_paid(entry, when),
        "category": entry.get("category") or "",
    }


def _charges_for_entries(entries: list[dict], start: date, end: date, today: date) -> list[dict]:
    charges: list[dict] = []
    for entry in entries:
        for when in charges_between(entry, start, end):
            charges.append(_charge_item(entry, when, today))
    charges.sort(key=lambda item: (item["date"], item["name"]))
    return charges


def _sum_charges(charges: list[dict]) -> dict[str, float]:
    return sum_by_currency((item.get("amount"), item["currency"]) for item in charges)


def _budget_row(limit: float, total: dict) -> dict:
    enabled = limit > 0
    spent = total.get("value")
    remaining = round(limit - spent, 2) if enabled and spent is not None else None
    percent = round(spent / limit * 100, 1) if enabled and spent is not None else None
    return {
        "enabled": enabled,
        "limit": limit,
        "spent": spent,
        "remaining": remaining,
        "percent": percent,
        "exceeded": bool(enabled and spent is not None and spent > limit),
        "complete": bool(total.get("complete", True)),
    }


def build_overview(
    entries: list[dict],
    *,
    today: date,
    rates: dict,
    base: str,
    days_horizon: int = 30,
    months_ahead: int = 12,
    history_months: int = 0,
    budgets: dict | None = None,
) -> dict:
    days_horizon = max(1, min(int(days_horizon), 730))
    months_ahead = max(1, min(int(months_ahead), 36))
    history_months = max(0, min(int(history_months), 36))
    normalized = [normalize_stored_subscription(raw, today=today) for raw in entries if isinstance(raw, dict)]
    active_raw = [entry for entry in normalized if not entry.get("frozen")]
    frozen_raw = [entry for entry in normalized if entry.get("frozen")]

    month_start = today.replace(day=1)
    next_year, next_month = shift_month(today.year, today.month, 1)
    month_end = date(next_year, next_month, 1) - timedelta(days=1)

    active = [
        enrich_entry(entry, today=today, rates=rates, base=base, month_start=month_start, month_end=month_end)
        for entry in active_raw
    ]
    frozen_entries = [
        enrich_entry(entry, today=today, rates=rates, base=base, month_start=month_start, month_end=month_end)
        for entry in frozen_raw
    ]

    warnings = [
        {"code": "missing_amount", "params": {"name": entry["name"]}}
        for entry in active
        if entry.get("amount") is None and entry["period"] != "once"
    ]

    upcoming = sorted(
        [entry for entry in active if entry.get("next_charge")],
        key=lambda entry: entry["next_charge"],
    )
    upcoming_horizon = [
        entry
        for entry in upcoming
        if entry.get("days_left") is not None and entry["days_left"] <= days_horizon
    ]

    month_charges = _charges_for_entries(active, month_start, month_end, today)
    paid_charges = [charge for charge in month_charges if charge["paid"]]
    unpaid_charges = [charge for charge in month_charges if not charge["paid"]]
    remainder_charges = [charge for charge in unpaid_charges if not charge["passed"]]

    month_by_currency = _sum_charges(month_charges)
    paid_by_currency = _sum_charges(paid_charges)
    unpaid_by_currency = _sum_charges(unpaid_charges)
    remainder_by_currency = _sum_charges(remainder_charges)
    month_total = base_total(month_by_currency, base, rates)

    year_end = day_after_months(today, months_ahead)
    recurring = [entry for entry in active if entry["period"] != "once" and entry.get("per_year") is not None]
    yearly_by_currency = sum_by_currency((entry.get("per_year"), entry["currency"]) for entry in recurring)
    one_off_entries = [
        entry
        for entry in active
        if entry["period"] == "once"
        and entry.get("next_charge")
        and entry["next_charge"] <= year_end.isoformat()
    ]
    one_off = [
        {
            "name": entry["name"],
            "date": entry["next_charge"],
            "amount": entry.get("amount"),
            "currency": entry["currency"],
        }
        for entry in one_off_entries
    ]
    one_off_by_currency = sum_by_currency(
        (entry.get("amount"), entry["currency"]) for entry in one_off_entries
    )
    yearly_total = base_total(yearly_by_currency, base, rates)
    one_off_total = base_total(one_off_by_currency, base, rates)
    total_all = round(yearly_total["value"] + one_off_total["value"], 2)
    year_all_total = {
        "value": total_all,
        "complete": bool(yearly_total["complete"] and one_off_total["complete"]),
        "missing": sorted(set(yearly_total.get("missing") or []) | set(one_off_total.get("missing") or [])),
    }

    timeline = []
    for index in range(months_ahead):
        year, month = shift_month(today.year, today.month, index)
        start = date(year, month, 1)
        after_year, after_month = shift_month(year, month, 1)
        end = date(after_year, after_month, 1) - timedelta(days=1)
        charges = _charges_for_entries(active, start, end, today)
        by_currency = _sum_charges(charges)
        paid_map = _sum_charges([charge for charge in charges if charge["paid"]])
        unpaid_map = _sum_charges([charge for charge in charges if not charge["paid"]])
        timeline.append(
            {
                "year": year,
                "month": month,
                "label": f"{month:02d}.{year}",
                "is_current": index == 0,
                "charges": charges,
                "by_currency": by_currency,
                "paid_by_currency": paid_map,
                "unpaid_by_currency": unpaid_map,
                "total": base_total(by_currency, base, rates),
                "paid_total": base_total(paid_map, base, rates),
                "unpaid_total": base_total(unpaid_map, base, rates),
            }
        )

    history = []
    for offset in range(-history_months, 0):
        year, month = shift_month(today.year, today.month, offset)
        start = date(year, month, 1)
        after_year, after_month = shift_month(year, month, 1)
        end = date(after_year, after_month, 1) - timedelta(days=1)
        charges = _charges_for_entries(active, start, end, today)
        by_currency = _sum_charges(charges)
        paid_map = _sum_charges([charge for charge in charges if charge["paid"]])
        unpaid_map = _sum_charges([charge for charge in charges if not charge["paid"]])
        history.append(
            {
                "year": year,
                "month": month,
                "label": f"{month:02d}.{year}",
                "is_current": False,
                "charges": charges,
                "by_currency": by_currency,
                "paid_by_currency": paid_map,
                "unpaid_by_currency": unpaid_map,
                "total": base_total(by_currency, base, rates),
                "paid_total": base_total(paid_map, base, rates),
                "unpaid_total": base_total(unpaid_map, base, rates),
            }
        )

    budget_map = budgets if isinstance(budgets, dict) else {}
    month_by_category: dict[str, list[dict]] = {}
    for charge in month_charges:
        month_by_category.setdefault(charge.get("category") or "", []).append(charge)
    budget_categories = []
    for name, limit in (budget_map.get("categories") or {}).items():
        try:
            numeric_limit = max(0.0, round(float(limit), 2))
        except (TypeError, ValueError):
            continue
        if numeric_limit <= 0:
            continue
        row = _budget_row(
            numeric_limit, base_total(_sum_charges(month_by_category.get(name, [])), base, rates)
        )
        row["category"] = name
        budget_categories.append(row)
    budget_categories.sort(key=lambda row: row["category"])
    budget_block = {
        "monthly": _budget_row(max(0.0, round(float(budget_map.get("monthly") or 0), 2)), month_total),
        "yearly": _budget_row(max(0.0, round(float(budget_map.get("yearly") or 0), 2)), year_all_total),
        "categories": budget_categories,
    }

    price_changes = []
    for entry in active:
        entry_history = entry.get("price_history") or []
        if len(entry_history) < 2 or entry.get("amount") is None:
            continue
        previous = entry_history[-2]
        if (previous.get("amount"), previous.get("currency")) == (
            entry.get("amount"),
            entry["currency"],
        ):
            continue
        factor = PER_YEAR_FACTORS.get(entry["period"], 0)
        previous_year = round(float(previous["amount"]) * factor, 2) if factor else None
        previous_base = (
            to_base(previous_year, previous["currency"], base, rates) if previous_year is not None else None
        )
        current_base = entry.get("base_year")
        delta = (
            round(current_base - previous_base, 2)
            if current_base is not None and previous_base is not None
            else None
        )
        price_changes.append(
            {
                "id": entry["id"],
                "name": entry["name"],
                "previous_amount": previous["amount"],
                "previous_currency": previous["currency"],
                "amount": entry["amount"],
                "currency": entry["currency"],
                "changed_at": entry_history[-1].get("at"),
                "delta_base_year": delta,
            }
        )
    price_changes.sort(key=lambda item: str(item.get("changed_at") or ""), reverse=True)
    price_delta_year = round(
        sum(item["delta_base_year"] for item in price_changes if item.get("delta_base_year") is not None),
        2,
    )

    category_buckets: dict[str, dict] = {}
    for entry in active:
        name = entry.get("category") or ""
        bucket = category_buckets.setdefault(
            name,
            {"category": name, "items": 0, "by_currency": {}, "one_off_by_currency": {}},
        )
        bucket["items"] += 1
        if entry.get("per_year"):
            currency = entry["currency"]
            bucket["by_currency"][currency] = round(
                bucket["by_currency"].get(currency, 0.0) + float(entry["per_year"]), 2
            )
        if (
            entry["period"] == "once"
            and entry.get("amount") is not None
            and entry.get("next_charge")
            and entry["next_charge"] <= year_end.isoformat()
        ):
            currency = entry["currency"]
            amount = float(entry["amount"])
            bucket["by_currency"][currency] = round(bucket["by_currency"].get(currency, 0.0) + amount, 2)
            bucket["one_off_by_currency"][currency] = round(
                bucket["one_off_by_currency"].get(currency, 0.0) + amount, 2
            )
    categories = [
        {**bucket, "total": base_total(bucket["by_currency"], base, rates)}
        for bucket in category_buckets.values()
    ]
    categories.sort(key=lambda row: (-row["total"]["value"], row["category"]))

    horizon_by_currency = sum_by_currency(
        (entry.get("amount"), entry["currency"]) for entry in upcoming_horizon
    )
    horizon_paid_by_currency = sum_by_currency(
        (entry.get("amount"), entry["currency"]) for entry in upcoming_horizon if entry.get("next_paid")
    )
    horizon_unpaid_by_currency = sum_by_currency(
        (entry.get("amount"), entry["currency"]) for entry in upcoming_horizon if not entry.get("next_paid")
    )

    frozen_month_charges = _charges_for_entries(frozen_entries, month_start, month_end, today)
    frozen_month_charges = [
        {key: charge[key] for key in ("name", "date", "amount", "currency")}
        for charge in frozen_month_charges
    ]
    frozen_month_by_currency = sum_by_currency(
        (charge["amount"], charge["currency"]) for charge in frozen_month_charges
    )
    frozen_year_by_currency = sum_by_currency(
        (entry.get("per_year"), entry["currency"])
        for entry in frozen_entries
        if entry.get("per_year") is not None
    )
    frozen_year_total = base_total(frozen_year_by_currency, base, rates)
    frozen_per_month = round(frozen_year_total["value"] / 12, 2)

    top = sorted(
        [entry for entry in active if entry.get("base_year")],
        key=lambda entry: entry["base_year"],
        reverse=True,
    )[:5]
    currency_share: dict[str, float] = {}
    for currency, value in yearly_by_currency.items():
        converted = to_base(value, currency, base, rates)
        if converted and yearly_total["value"]:
            currency_share[currency] = round(converted / yearly_total["value"] * 100, 1)

    paid_months = sorted(
        {month for entry in active for month in (entry.get("paid_months") or []) if isinstance(month, str)}
    )

    return {
        "today": today.isoformat(),
        "base_currency": base,
        "entries": active + frozen_entries,
        "frozen": {
            "count": len(frozen_entries),
            "entries": frozen_entries,
            "month": {
                "charges": frozen_month_charges,
                "by_currency": frozen_month_by_currency,
                "total": base_total(frozen_month_by_currency, base, rates),
            },
            "next": [
                {
                    "name": entry["name"],
                    "amount": entry.get("amount"),
                    "currency": entry["currency"],
                    "next_charge": entry["next_charge"],
                }
                for entry in frozen_entries
                if entry.get("next_charge")
            ],
            "yearly": {
                "by_currency": frozen_year_by_currency,
                "per_month": frozen_per_month,
                "total": frozen_year_total,
            },
        },
        "upcoming": upcoming_horizon,
        "upcoming_all": upcoming,
        "month": {
            "year": today.year,
            "month": today.month,
            "label": month_key(today),
            "charges": month_charges,
            "by_currency": month_by_currency,
            "total": month_total,
            "paid": {
                "charges": paid_charges,
                "by_currency": paid_by_currency,
                "total": base_total(paid_by_currency, base, rates),
            },
            "unpaid": {
                "charges": unpaid_charges,
                "by_currency": unpaid_by_currency,
                "total": base_total(unpaid_by_currency, base, rates),
            },
            "remaining": {
                "charges": remainder_charges,
                "by_currency": remainder_by_currency,
                "total": base_total(remainder_by_currency, base, rates),
            },
        },
        "horizon": {
            "days": days_horizon,
            "by_currency": horizon_by_currency,
            "total": base_total(horizon_by_currency, base, rates),
            "paid_by_currency": horizon_paid_by_currency,
            "paid_total": base_total(horizon_paid_by_currency, base, rates),
            "unpaid_by_currency": horizon_unpaid_by_currency,
            "unpaid_total": base_total(horizon_unpaid_by_currency, base, rates),
        },
        "insights": {
            "per_day": round(total_all / 365, 2),
            "per_month": round(total_all / 12, 2),
            "top": [
                {
                    "name": entry["name"],
                    "amount": entry.get("amount"),
                    "currency": entry["currency"],
                    "period": entry["period"],
                    "per_year": entry.get("per_year"),
                    "base_year": entry["base_year"],
                }
                for entry in top
            ],
            "currency_share": currency_share,
            "paid_ahead": {
                "count": len(paid_charges),
                "by_currency": paid_by_currency,
                "total": base_total(paid_by_currency, base, rates),
            },
            "unpaid": {
                "count": len(unpaid_charges),
                "by_currency": unpaid_by_currency,
                "total": base_total(unpaid_by_currency, base, rates),
            },
            "paid_months": paid_months,
            "frozen_count": len(frozen_entries),
            "frozen_per_month": frozen_per_month,
            "frozen_per_year": frozen_year_total["value"],
            "price_changes": price_changes,
            "price_delta_year": price_delta_year,
        },
        "budgets": budget_block,
        "forecast": {
            "months": months_ahead,
            "total": {
                "value": round(sum(month["total"]["value"] for month in timeline), 2),
                "complete": all(month["total"].get("complete", True) for month in timeline),
                "missing": sorted(
                    {cur for month in timeline for cur in (month["total"].get("missing") or [])}
                ),
            },
            "average_month": round(sum(month["total"]["value"] for month in timeline) / months_ahead, 2),
        },
        "yearly": {
            "by_currency": yearly_by_currency,
            "total": yearly_total,
            "recurring_entries": len(recurring),
            "one_off": one_off,
            "one_off_by_currency": one_off_by_currency,
            "one_off_total": one_off_total,
            "total_all": total_all,
        },
        "timeline": timeline,
        "history": history,
        "categories": categories,
        "rates": rates,
        "warnings": warnings,
    }
