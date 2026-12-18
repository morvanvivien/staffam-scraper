"""Minimal example: run the staff-am-jobs-scraper Actor on the Apify API and print five job postings.

Usage: APIFY_TOKEN=... python run.py   (pip install requests)
"""
import os
import sys

import requests

token = os.environ.get("APIFY_TOKEN")
if not token:
    sys.exit("Set the APIFY_TOKEN environment variable first.")

API = "https://api.apify.com/v2"
ACTOR = "bibian~staff-am-jobs-scraper"  # the API writes owner~name
HEADERS = {"Authorization": f"Bearer {token}"}

# Some titles are in Armenian: the Windows console code page may not print them, so write UTF-8.
sys.stdout.reconfigure(encoding="utf-8")

# Accountant or sales manager postings in Yerevan, with the full text of each posting. Ten postings keep this test short and cheap: raise maxItems for a real export.
run_input = {
    "keywords": "accountant, sales manager",
    "location": "Yerevan",
    "maxItems": 10,
}


def api(path, **kwargs):
    response = requests.request(headers=HEADERS, url=f"{API}{path}", timeout=90, **kwargs)
    response.raise_for_status()
    return response.json()


def pay(job):
    """The pay as the employer publishes it (about one posting in seven does): "from X" has no salaryMax, "up to X" has no salaryMin. The Actor never converts currencies."""
    low, high = job.get("salaryMin"), job.get("salaryMax")
    if low is None and high is None:
        return "salary not stated"
    amount = f"up to {high}" if low is None else (f"from {low}" if high is None else (f"{low}" if high == low else f"{low}-{high}"))
    return f"{amount} {job.get('salaryCurrency') or ''}/{job.get('salaryPeriod') or 'period not stated'} {job.get('salaryBasis') or ''}".strip()


# 1024 MB is plenty: the Actor opens no browser. Each GB of run memory is one start event.
run = api(f"/acts/{ACTOR}/runs?memory=1024", method="POST", json=run_input)["data"]
print(f"Run {run['id']} started")

# The API holds each of these requests for up to 60 seconds while the run is going.
while run["status"] not in ("SUCCEEDED", "FAILED", "ABORTED", "TIMED-OUT"):
    run = api(f"/actor-runs/{run['id']}?waitForFinish=60", method="GET")["data"]
if run["status"] != "SUCCEEDED":
    sys.exit(f"Run {run['id']} ended with status {run['status']}")

jobs = api(f"/datasets/{run['defaultDatasetId']}/items?clean=true&limit=5", method="GET")
print(f"{len(jobs)} postings")
for job in jobs:
    # companyName is None when the site hides the employer or when it is named like a private person. staff.am does not publish the day of a posting: datePosted is always None, validThrough is the deadline. Titles are in the language the employer wrote them (Armenian, English or Russian).
    print(f"{job['title']} | {job.get('companyName') or 'employer hidden'} | {job.get('city') or 'city not stated'} | {job.get('employmentType')} | {job.get('remote')} | {pay(job)} | deadline {(job.get('validThrough') or '')[:10] or 'not stated'}")
