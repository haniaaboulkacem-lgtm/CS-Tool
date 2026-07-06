import hmac, hashlib

secret = "k6YXtbIcao8Yl7qPk18rWB7XAZDFYGuR"
target = "bdc5388ffd28734e382843e4164673121507ee01ad466d63898e3861d1f24ba3"

candidates = [
    ("empty string",         ""),
    ("empty JSON",           "{}"),
    ("path only",            "/companies"),
    ("path + query",         "/companies?page=1&per_page=1"),
    ("full path prefix",     "/api/v1/internal/companies"),
    ("GET method",           "GET"),
    ("GET + newline + path", "GET\n/companies"),
    ("POST method",          "POST"),
]

for label, msg in candidates:
    d = hmac.new(secret.encode(), msg.encode(), hashlib.sha256).hexdigest()
    print(f"{'MATCH' if d == target else '     '} [{label}] -> {d}")
