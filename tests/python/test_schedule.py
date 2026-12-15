from datetime import date

from hermes_subscriptions.schedule import (
    charges_between,
    is_paid,
    month_key,
    next_charge,
    per_year,
    safe_date,
    shift_month,
)


def test_safe_date_clamps_day_to_month_length():
    assert safe_date(2026, 2, 31) == date(2026, 2, 28)
    assert safe_date(2028, 2, 31) == date(2028, 2, 29)
    assert safe_date(2026, 4, 31) == date(2026, 4, 30)
    assert safe_date(2026, 12, 15) == date(2026, 12, 15)


def test_monthly_next_includes_today():
    entry = {"period": "monthly", "day": 15}
    assert next_charge(entry, date(2026, 12, 15)) == date(2026, 12, 15)


def test_monthly_next_rolls_to_next_month():
    entry = {"period": "monthly", "day": 15}
    assert next_charge(entry, date(2026, 12, 16)) == date(2027, 1, 15)


def test_day_31_clamps_to_feb_28_and_leap_29():
    entry = {"period": "monthly", "day": 31}
    assert next_charge(entry, date(2027, 2, 1)) == date(2027, 2, 28)
    assert next_charge(entry, date(2028, 2, 1)) == date(2028, 2, 29)


def test_quarterly_uses_anchor_month():
    entry = {"period": "quarterly", "month": 2, "day": 10}
    assert next_charge(entry, date(2026, 3, 1)) == date(2026, 5, 10)
    assert next_charge(entry, date(2026, 2, 1)) == date(2026, 2, 10)
    assert next_charge(entry, date(2026, 11, 10)) == date(2026, 11, 10)
    assert next_charge(entry, date(2026, 11, 11)) == date(2027, 2, 10)


def test_yearly_rolls_year():
    entry = {"period": "yearly", "month": 3, "day": 1}
    assert next_charge(entry, date(2026, 3, 1)) == date(2026, 3, 1)
    assert next_charge(entry, date(2026, 3, 2)) == date(2027, 3, 1)


def test_weekly_uses_weekday_including_today():
    entry = {"period": "weekly", "weekday": 0}
    monday = date(2026, 12, 14)
    assert monday.weekday() == 0
    assert next_charge(entry, monday) == monday


def test_weekly_rolls_to_next_weekday():
    entry = {"period": "weekly", "weekday": 0}
    assert next_charge(entry, date(2026, 12, 15)) == date(2026, 12, 21)
    assert next_charge({"period": "weekly", "weekday": 4}, date(2026, 12, 15)) == date(2026, 12, 18)


def test_once_past_returns_none():
    entry = {"period": "once", "date": "2026-12-14"}
    assert next_charge(entry, date(2026, 12, 15)) is None
    assert next_charge({"period": "once", "date": "2026-12-15"}, date(2026, 12, 15)) == date(2026, 12, 15)
    assert next_charge({"period": "once", "date": "bad"}, date(2026, 12, 15)) is None


def test_charges_between_monthly_quarterly_yearly_weekly_once():
    assert charges_between({"period": "monthly", "day": 31}, date(2026, 1, 1), date(2026, 4, 30)) == [
        date(2026, 1, 31),
        date(2026, 2, 28),
        date(2026, 3, 31),
        date(2026, 4, 30),
    ]
    assert charges_between(
        {"period": "quarterly", "month": 2, "day": 10}, date(2026, 1, 1), date(2026, 12, 31)
    ) == [date(2026, 2, 10), date(2026, 5, 10), date(2026, 8, 10), date(2026, 11, 10)]
    assert charges_between(
        {"period": "yearly", "month": 3, "day": 1}, date(2026, 1, 1), date(2028, 12, 31)
    ) == [date(2026, 3, 1), date(2027, 3, 1), date(2028, 3, 1)]
    assert charges_between({"period": "weekly", "weekday": 0}, date(2026, 12, 14), date(2026, 12, 28)) == [
        date(2026, 12, 14),
        date(2026, 12, 21),
        date(2026, 12, 28),
    ]
    assert charges_between({"period": "once", "date": "2027-01-05"}, date(2027, 1, 1), date(2027, 1, 31)) == [
        date(2027, 1, 5)
    ]
    assert (
        charges_between({"period": "once", "date": "2027-01-05"}, date(2027, 2, 1), date(2027, 2, 28)) == []
    )
    assert charges_between({"period": "monthly", "day": 5}, date(2026, 12, 10), date(2026, 12, 20)) == []


def test_per_year_factors():
    assert per_year({"period": "monthly", "amount": 120}) == 1440
    assert per_year({"period": "quarterly", "amount": 100}) == 400
    assert per_year({"period": "yearly", "amount": 120}) == 120
    assert per_year({"period": "weekly", "amount": 120}) == 6240
    assert per_year({"period": "once", "amount": 120}) == 0
    assert per_year({"period": "monthly"}) is None
    assert per_year({"period": "monthly", "amount": "oops"}) is None


def test_month_key_and_shift_month():
    assert month_key(date(2026, 12, 15)) == "2026-12"
    assert shift_month(2026, 12, 1) == (2027, 1)
    assert shift_month(2026, 1, -1) == (2025, 12)
    assert shift_month(2026, 12, 13) == (2028, 1)


def test_is_paid_checks_yyyy_mm():
    entry = {"paid_months": ["2026-12"]}
    assert is_paid(entry, date(2026, 12, 1)) is True
    assert is_paid(entry, date(2027, 1, 1)) is False
    assert is_paid({}, date(2026, 12, 1)) is False
