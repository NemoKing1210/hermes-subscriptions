"""Small stdlib HTTP client with JSON/form helpers and size limits."""

from __future__ import annotations

import json
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass

from .errors import error, short_reason

DEFAULT_TIMEOUT = 20
DEFAULT_MAX_BYTES = 2_000_000


@dataclass
class HttpResponse:
    status: int
    headers: dict[str, str]
    body: bytes

    def json(self):
        if not self.body or not self.body.strip():
            return None
        return json.loads(self.body.decode("utf-8"))


class HttpClient:
    """Minimal urllib wrapper; HTTP error statuses are returned, not raised."""

    def __init__(self, *, timeout: float = DEFAULT_TIMEOUT, max_bytes: int = DEFAULT_MAX_BYTES, opener=None):
        self.timeout = timeout
        self.max_bytes = max_bytes
        self._opener = opener or urllib.request.urlopen

    def request(
        self,
        method: str,
        url: str,
        *,
        headers: dict[str, str] | None = None,
        json_body=None,
        form: dict | None = None,
    ) -> HttpResponse:
        merged = dict(headers or {})
        data = None
        has_content_type = any(key.lower() == "content-type" for key in merged)
        if json_body is not None:
            data = json.dumps(json_body, ensure_ascii=False).encode("utf-8")
            if not has_content_type:
                merged["Content-Type"] = "application/json"
        elif form is not None:
            data = urllib.parse.urlencode(form).encode("utf-8")
            if not has_content_type:
                merged["Content-Type"] = "application/x-www-form-urlencoded"
        req = urllib.request.Request(url, data=data, headers=merged, method=method.upper())
        open_fn = self._opener.open if hasattr(self._opener, "open") else self._opener
        try:
            with open_fn(req, timeout=self.timeout) as response:
                body = response.read(self.max_bytes + 1)
                status = getattr(response, "status", None) or response.getcode()
                response_headers = {
                    str(key).lower(): str(value)
                    for key, value in dict(getattr(response, "headers", {}) or {}).items()
                }
        except urllib.error.HTTPError as exc:
            body = exc.read(self.max_bytes + 1) if hasattr(exc, "read") else b""
            response_headers = {}
            raw_headers = getattr(exc, "headers", None)
            if raw_headers is not None and hasattr(raw_headers, "items"):
                response_headers = {str(key).lower(): str(value) for key, value in raw_headers.items()}
            if body is None:
                body = b""
            if len(body) > self.max_bytes:
                raise error(
                    "response_too_large", status=502, reason=f"limit {self.max_bytes} bytes"
                ) from None
            return HttpResponse(status=int(exc.code), headers=response_headers, body=bytes(body))
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            raise error("network_error", status=502, reason=short_reason(exc) or type(exc).__name__) from exc
        if len(body) > self.max_bytes:
            raise error("response_too_large", status=502, reason=f"limit {self.max_bytes} bytes")
        return HttpResponse(status=int(status), headers=response_headers, body=bytes(body))
