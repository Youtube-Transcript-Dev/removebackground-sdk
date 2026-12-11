"""Zero-dependency Python 3 client for removebackground.dev (drop-in remove.bg replacement)."""
import json
import os
import time
import urllib.request
import urllib.error


class RemoveBackgroundClient:
    def __init__(self, api_key: str | None = None, base_url: str = "https://removebackground.dev"):
        self.api_key = api_key or os.environ.get("REMOVEBG_API_KEY")
        if not self.api_key:
            raise ValueError("Missing API key. Pass api_key=... or set REMOVEBG_API_KEY.")
        self.base_url = base_url.rstrip("/")

    def remove_from_url(self, image_url: str, idempotency_key: str | None = None, **options) -> bytes:
        """Remove background from a public image URL and return image bytes."""
        payload = json.dumps({"image_url": image_url, **options}).encode("utf-8")
        headers = {"x-api-key": self.api_key, "Content-Type": "application/json"}
        if idempotency_key:
            headers["Idempotency-Key"] = idempotency_key
        req = urllib.request.Request(f"{self.base_url}/v1/remove", data=payload, headers=headers, method="POST")
        with urllib.request.urlopen(req, timeout=75) as resp:
            if resp.status == 200:
                return resp.read()
            if resp.status == 202:
                accepted = json.loads(resp.read().decode("utf-8"))
                return self._poll_result(accepted["result_url"])
            raise RuntimeError(f"Unexpected status {resp.status}")

    def _poll_result(self, result_url: str, interval: float = 2.0, attempts: int = 30) -> bytes:
        for _ in range(attempts):
            time.sleep(interval)
            req = urllib.request.Request(result_url, headers={"x-api-key": self.api_key})
            try:
                with urllib.request.urlopen(req, timeout=30) as resp:
                    if resp.status == 200:
                        return resp.read()
            except urllib.error.HTTPError as e:
                if e.code not in (202, 409):
                    raise
        raise TimeoutError(f"Timed out waiting for {result_url}")
