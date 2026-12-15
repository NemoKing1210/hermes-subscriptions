"""Shared test doubles for provider and engine tests."""

from __future__ import annotations

import json

from hermes_subscriptions.http import HttpResponse


def json_response(payload, status=200, headers=None):
    return HttpResponse(
        status=status,
        headers=dict(headers or {}),
        body=json.dumps(payload).encode("utf-8"),
    )


class FakeHttp:
    """Scripted HTTP double: queue of responses/exceptions/callables."""

    def __init__(self, *results):
        self.results = list(results)
        self.calls = []

    def request(self, method, url, *, headers=None, json_body=None, form=None):
        call = {
            "method": method,
            "url": url,
            "headers": dict(headers or {}),
            "json_body": json_body,
            "form": form,
        }
        self.calls.append(call)
        if not self.results:
            raise AssertionError(f"unexpected HTTP call: {method} {url}")
        result = self.results.pop(0)
        if isinstance(result, Exception):
            raise result
        if callable(result):
            result = result(call)
        return result

    def add(self, *results):
        self.results.extend(results)
