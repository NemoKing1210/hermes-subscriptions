from datetime import date

from hermes_subscriptions.models import build_subscription
from hermes_subscriptions.overview import build_overview, enrich_entry

TODAY = date(2026, 12, 15)
NOW = "2026-12-15T10:00:00Z"
BASE = "RUB"
RATES = {"USD": 2.0, "EUR": 3.0, "RUB": 0.02}


def make(**payload):
    return build_subscription(payload, now=NOW, today=TODAY)


def dataset():
    return [
        make(
            name="Streaming",
            amount=10,
            currency="USD",
            period="monthly",
            day=15,
            category="Entertainment",
            paid_months=["2026-12"],
        ),
        make(name="Gym", amount=100, currency="RUB", period="weekly", weekday=0, paid_months=["2026-12"]),
        make(name="Cloud", amount=5, currency="USD", period="monthly", day=20, category="Entertainment"),
        make(
            name="Insurance",
            amount=30,
            currency="EUR",
            period="quarterly",
            month=2,
            day=10,
            category="Finance",
        ),
        make(name="Domain", amount=120, currency="USD", period="yearly", month=3, day=1, category="Software"),
        make(
            name="Laptop", amount=500, currency="RUB", period="once", date="2027-06-23", category="Hardware"
        ),
        make(name="Reminder", period="once", date="2027-05-01"),
        make(name="Frozen", amount=5, currency="USD", period="monthly", day=20, category="Misc", frozen=True),
    ]


def overview():
    return build_overview(dataset(), today=TODAY, rates=RATES, base=BASE, days_horizon=30, months_ahead=12)


def test_enrich_entry_fields():
    entry = make(
        name="Streaming", amount=10, currency="USD", period="monthly", day=15, paid_months=["2026-12"]
    )
    month_start = date(2026, 12, 1)
    month_end = date(2026, 12, 31)
    enriched = enrich_entry(
        entry, today=TODAY, rates=RATES, base=BASE, month_start=month_start, month_end=month_end
    )
    assert enriched["next_charge"] == "2026-12-15"
    assert enriched["days_left"] == 0
    assert enriched["per_year"] == 120
    assert enriched["per_month"] == 10
    assert enriched["base_year"] == 240
    assert enriched["base_next"] == 20
    assert enriched["month_charge"] == "2026-12-15"
    assert enriched["paid_this_month"] is True
    assert enriched.get("reminder_only") is not True
    reminder = make(name="Reminder", period="once", date="2027-05-01")
    enriched_reminder = enrich_entry(
        reminder, today=TODAY, rates=RATES, base=BASE, month_start=month_start, month_end=month_end
    )
    assert enriched_reminder["reminder_only"] is True
    assert enriched_reminder["base_year"] is None


def test_month_charges_and_paid_remaining_split():
    data = overview()
    month = data["month"]
    assert month["label"] == "2026-12"
    assert month["by_currency"] == {"USD": 15, "RUB": 400}
    assert month["total"] == {"value": 430.0, "complete": True, "missing": []}
    assert month["paid"]["by_currency"] == {"USD": 10, "RUB": 400}
    assert month["paid"]["total"]["value"] == 420.0
    assert month["unpaid"]["by_currency"] == {"USD": 5}
    assert month["unpaid"]["total"]["value"] == 10.0
    assert month["remaining"]["by_currency"] == {"USD": 5}
    assert month["remaining"]["total"]["value"] == 10.0
    assert len(month["charges"]) == 6
    weekly = [charge for charge in month["charges"] if charge["name"] == "Gym"]
    assert len(weekly) == 4
    assert all(charge["paid"] for charge in weekly)
    assert all(charge["category"] == "" for charge in weekly)
    frozen_names = [charge["name"] for charge in month["charges"]]
    assert "Frozen" not in frozen_names
    streaming = next(charge for charge in month["charges"] if charge["name"] == "Streaming")
    assert streaming["passed"] is False
    assert streaming["paid"] is True


def test_yearly_recurring_and_one_off_totals():
    yearly = overview()["yearly"]
    assert yearly["by_currency"] == {"USD": 300, "EUR": 120, "RUB": 5200}
    assert yearly["total"] == {"value": 6160.0, "complete": True, "missing": []}
    assert yearly["recurring_entries"] == 5
    assert yearly["one_off_by_currency"] == {"RUB": 500}
    assert yearly["one_off_total"]["value"] == 500.0
    assert len(yearly["one_off"]) == 2
    assert yearly["total_all"] == 6660.0


def test_categories_include_once_and_exclude_frozen():
    rows = overview()["categories"]
    by_category = {row["category"]: row for row in rows}
    assert set(by_category) == {"Entertainment", "", "Finance", "Software", "Hardware"}
    assert "Misc" not in by_category
    assert by_category["Entertainment"]["by_currency"] == {"USD": 180}
    assert by_category["Entertainment"]["total"]["value"] == 360.0
    assert by_category["Hardware"]["one_off_by_currency"] == {"RUB": 500}
    assert by_category[""]["items"] == 2
    values = [row["total"]["value"] for row in rows]
    assert values == sorted(values, reverse=True)
    assert values[0] == 5200.0


def test_timeline_has_twelve_months_and_charges():
    timeline = overview()["timeline"]
    assert len(timeline) == 12
    assert timeline[0]["label"] == "12.2026"
    assert timeline[0]["is_current"] is True
    assert timeline[-1]["label"] == "11.2027"
    assert timeline[0]["by_currency"] == {"USD": 15, "RUB": 400}
    assert timeline[0]["total"]["value"] == 430.0
    feb = next(month for month in timeline if month["label"] == "02.2027")
    insurance = [charge for charge in feb["charges"] if charge["name"] == "Insurance"]
    assert len(insurance) == 1
    assert insurance[0]["date"] == "2027-02-10"
    jun = next(month for month in timeline if month["label"] == "06.2027")
    assert "Laptop" in [charge["name"] for charge in jun["charges"]]


def test_upcoming_and_horizon():
    data = overview()
    assert len(data["upcoming_all"]) == 7
    assert [entry["name"] for entry in data["upcoming"]] == ["Streaming", "Cloud", "Gym"]
    assert data["upcoming"][0]["days_left"] == 0
    assert data["upcoming"][0]["paid_this_month"] is True
    horizon = data["horizon"]
    assert horizon["days"] == 30
    assert horizon["by_currency"] == {"USD": 15, "RUB": 100}
    assert horizon["paid_by_currency"] == {"USD": 10, "RUB": 100}
    assert horizon["unpaid_by_currency"] == {"USD": 5}
    assert horizon["total"]["value"] == 130.0
    assert horizon["paid_total"]["value"] == 120.0
    assert horizon["unpaid_total"]["value"] == 10.0
    assert all(entry["name"] != "Frozen" for entry in data["upcoming_all"])


def test_insights():
    insights = overview()["insights"]
    assert insights["per_day"] == 18.25
    assert insights["per_month"] == 555.0
    assert insights["top"][0]["name"] == "Gym"
    assert insights["top"][0]["base_year"] == 5200.0
    assert len(insights["top"]) == 5
    assert insights["currency_share"]["RUB"] == 84.4
    assert insights["paid_ahead"]["count"] == 5
    assert insights["paid_ahead"]["total"]["value"] == 420.0
    assert insights["unpaid"]["count"] == 1
    assert insights["unpaid"]["total"]["value"] == 10.0
    assert insights["paid_months"] == ["2026-12"]
    assert insights["frozen_count"] == 1
    assert insights["frozen_per_month"] == 10.0
    assert insights["frozen_per_year"] == 120.0


def test_frozen_block_and_top_level_entries():
    data = overview()
    assert len(data["entries"]) == 8
    frozen = data["frozen"]
    assert frozen["count"] == 1
    assert frozen["entries"][0]["name"] == "Frozen"
    assert frozen["yearly"]["by_currency"] == {"USD": 60}
    assert frozen["yearly"]["total"]["value"] == 120.0
    assert frozen["yearly"]["per_month"] == 10.0
    assert frozen["month"]["by_currency"] == {"USD": 5}
    assert frozen["month"]["total"]["value"] == 10.0
    assert frozen["next"][0]["next_charge"] == "2026-12-20"


def test_missing_amount_warning_is_structured():
    entries = [make(name="Mystery", period="monthly", day=5)]
    data = build_overview(entries, today=TODAY, rates=RATES, base=BASE)
    assert data["warnings"] == [{"code": "missing_amount", "params": {"name": "Mystery"}}]
    assert data["entries"][0]["name"] == "Mystery"


def test_missing_rate_marks_total_incomplete():
    entries = [make(name="Foreign", amount=10, currency="JPY", period="monthly", day=15)]
    data = build_overview(entries, today=TODAY, rates=RATES, base=BASE)
    assert data["month"]["total"]["complete"] is False
    assert data["month"]["total"]["missing"] == ["JPY"]
    assert data["month"]["by_currency"] == {"JPY": 10}
    assert data["entries"][0]["base_next"] is None


def test_empty_overview_has_safe_shape():
    data = build_overview([], today=TODAY, rates={}, base=BASE, months_ahead=12)
    assert data["entries"] == []
    assert data["month"]["charges"] == []
    assert data["month"]["total"] == {"value": 0.0, "complete": True, "missing": []}
    assert data["yearly"]["total_all"] == 0.0
    assert data["insights"]["per_day"] == 0.0
    assert len(data["timeline"]) == 12


def test_horizon_paid_uses_next_charge_not_current_month():
    entry = make(
        name="NextMonthPaid",
        amount=10,
        currency="USD",
        period="monthly",
        day=5,
        paid_months=["2027-02"],
    )
    data = build_overview([entry], today=date(2027, 1, 25), rates={}, base="USD", days_horizon=30)
    upcoming = data["upcoming"][0]
    assert upcoming["next_charge"] == "2027-02-05"
    assert upcoming["next_paid"] is True
    assert upcoming["paid_this_month"] is False
    assert data["horizon"]["paid_by_currency"] == {"USD": 10}
    assert data["horizon"]["unpaid_by_currency"] == {}
    assert data["horizon"]["paid_total"]["value"] == 10.0


def test_history_covers_past_months_with_charges_and_totals():
    data = build_overview(dataset(), today=TODAY, rates=RATES, base=BASE, months_ahead=12, history_months=2)
    history = data["history"]
    assert [month["label"] for month in history] == ["10.2026", "11.2026"]
    assert all(month["is_current"] is False for month in history)
    november = history[-1]
    names = [charge["name"] for charge in november["charges"]]
    assert names.count("Gym") == 5
    assert "Streaming" in names and "Cloud" in names and "Insurance" in names
    streaming = next(charge for charge in november["charges"] if charge["name"] == "Streaming")
    assert streaming["date"] == "2026-11-15"
    assert streaming["paid"] is False
    assert streaming["passed"] is True
    assert november["by_currency"] == {"USD": 15, "RUB": 500, "EUR": 30}
    assert november["total"]["value"] == 620.0
    assert all("Frozen" != charge["name"] for charge in november["charges"])
    october = history[0]
    assert october["by_currency"] == {"USD": 15, "RUB": 400}


def test_history_is_clamped_and_empty_by_default():
    assert build_overview([], today=TODAY, rates={}, base=BASE)["history"] == []
    clamped = build_overview([], today=TODAY, rates={}, base=BASE, history_months=999)
    assert len(clamped["history"]) == 36
    assert build_overview([], today=TODAY, rates={}, base=BASE, history_months=-3)["history"] == []


def test_budgets_and_forecast_blocks():
    data = build_overview(
        dataset(),
        today=TODAY,
        rates=RATES,
        base=BASE,
        months_ahead=12,
        budgets={
            "monthly": 400.0,
            "yearly": 10000.0,
            "categories": {"Entertainment": 100.0, "Finance": 1.0},
        },
    )
    budgets = data["budgets"]
    monthly = budgets["monthly"]
    assert monthly["enabled"] is True
    assert monthly["limit"] == 400.0
    assert monthly["spent"] == 430.0
    assert monthly["remaining"] == -30.0
    assert monthly["exceeded"] is True
    assert monthly["percent"] == 107.5
    yearly = budgets["yearly"]
    assert yearly["spent"] == data["yearly"]["total_all"]
    assert yearly["exceeded"] is False
    categories = {row["category"]: row for row in budgets["categories"]}
    assert list(categories) == ["Entertainment", "Finance"]
    assert categories["Entertainment"]["spent"] == 30.0
    assert categories["Entertainment"]["exceeded"] is False
    assert categories["Finance"]["spent"] == 0.0
    forecast = data["forecast"]
    assert forecast["months"] == 12
    expected = round(sum(month["total"]["value"] for month in data["timeline"]), 2)
    assert forecast["total"]["value"] == expected
    assert forecast["average_month"] == round(expected / 12, 2)
    disabled = build_overview([], today=TODAY, rates={}, base="USD")["budgets"]
    assert disabled["monthly"]["enabled"] is False
    assert disabled["monthly"]["limit"] == 0.0
    assert disabled["categories"] == []


def test_price_changes_insight_uses_history():
    first = make(name="Streaming", amount=10, currency="USD", period="monthly", day=15)
    changed = build_subscription(
        {
            "name": "Streaming",
            "amount": 15,
            "currency": "USD",
            "period": "monthly",
            "day": 15,
        },
        existing=first,
        now="2027-01-01T00:00:00Z",
        today=date(2027, 1, 5),
    )
    data = build_overview([changed], today=date(2027, 1, 5), rates={"USD": 2.0, "RUB": 1.0}, base="RUB")
    changes = data["insights"]["price_changes"]
    assert len(changes) == 1
    item = changes[0]
    assert item["name"] == "Streaming"
    assert item["previous_amount"] == 10
    assert item["previous_currency"] == "USD"
    assert item["amount"] == 15
    assert item["currency"] == "USD"
    assert item["delta_base_year"] == 120.0
    assert data["insights"]["price_delta_year"] == 120.0
