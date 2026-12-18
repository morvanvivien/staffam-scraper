# How to Scrape Staff.am: Armenia Job Postings with Employer, City, Category, Level, Skills, AMD Salary, Deadline and Full Text (Staff.am API)

> **Run it now, no code: [staff-am-jobs-scraper on the Apify Store](https://apify.com/bibian/staff-am-jobs-scraper)** &nbsp;|&nbsp; $0.002 per job posting ($2.00 per 1,000) &nbsp;|&nbsp; no login, no browser, no proxy to set up

Staff.am scraper: jobs in Armenia and Yerevan, vacancies from staff.am with employer, city, category, AMD salary, level, remote flag and the full text, by keyword, city, category or search URL, as JSON, CSV or Excel, with no login. [Staff.am](https://staff.am/en/jobs) is Armenia's main job board: according to the Actor's documentation it listed about 1,100 postings on 11 December 2026, from banks, telecoms, IT companies, retailers and the public sector. The site shows its postings as pages of a search, not as a file you can download. This guide shows how to export them as a clean dataset instead of writing a scraper: one row per posting with the employer, the city, the category, the employment type and term, the level asked, the skills and benefits, the salary as numbers when the employer publishes one (dram, period, net or gross), the deadline, the link to the posting and its full text. It filters by keyword, city, one of 54 categories, remote flag, employment type, level and minimum salary, or reads any search address copied from the site. It uses a free-to-try Apify Actor, from the console or from code, with nothing to configure.

Searches this page answers: Staff.am scraper, Staff.am API, staff.am jobs dataset, Armenia jobs dataset, Armenian job postings data, how to scrape Staff.am, jobs in Yerevan data, salaries in Armenia in dram, remote jobs in Armenia, IT jobs in Armenia, monitor new Armenian jobs daily.

## What you get from the Staff.am scraper

- **Filter like on the site, or paste a search.** Type keywords (`accountant`, `driver`, `Ameriabank`) and a city (`Yerevan`, `Gyumri`, `Vanadzor`, `Abovyan`, `Kapan`), pick one or more of the 54 categories of the site (`banking`, `sales-management`, `software-development`...), keep only remote postings, an employment type (full time, part time, contract, freelance, internship, temporary), a level (Student, Junior, Mid level, Senior, C level) or a minimum monthly salary in dram, or paste the address of any list page of the site (`staff.am/en/jobs`, `staff.am/en/jobs/banking`, with or without the filters of its side panel). Several keywords or cities in one run are merged without duplicates. With nothing typed in, the run reads the newest postings of the whole site.
- **Pay as numbers, when the employer publishes it.** `salaryMin` and `salaryMax` are amounts, with `salaryCurrency` (`AMD`, sometimes `USD`), `salaryPeriod` (`month`, sometimes `year`) and `salaryBasis` (`net` or `gross`); the line as the site writes it stays in `salaryLabel`. Most postings publish no pay and those fields stay empty.
- **Full text and structured details in one pass.** With **Include full descriptions** (on by default) each row carries the text of the posting under the site's own section titles, plus the employment type and term, the level, the industry, the professional and soft skills and the benefits.
- **A daily watch that charges only for what is new.** Staff.am does not publish the day a posting went up (`datePosted` is always `null`), so the way to follow what is new is `onlyNew`: schedule the Actor and each run delivers, and bills, only the postings no earlier run of that search delivered.
- **No contact data.** Phone numbers, e-mail addresses and the names of contact persons are removed from the texts, and an employer named like a private individual (a sole trader under their own name) is left out. Only job postings are collected: never CVs or candidates.

Export the dataset as JSON, CSV or Excel, or read it through the Apify API. A real sample (five postings from live runs on 18 December 2026, between 00:40 and 00:42 UTC: four of the ten postings of the `examples/run.js` test and the one posting that states a pay in the daily-alert test; the long texts shortened to 300 characters, no personal data) is in [`sample-output.json`](sample-output.json). The e-mail address removed from the Assets CJSC text shows as `[removed]`.

## Output fields

The unified job fields (the same names as the other job scrapers in this series, following schema.org `JobPosting`) come first; the Staff.am fields come after them.

| Field | What it is |
|---|---|
| `id`, `sourceId`, `source` | Stable identifier (`staff.am:<posting number>`), the posting number on the site, and `staff.am`; the same from one run to the next |
| `url`, `title` | The public page of the posting and its title as the employer wrote it (Armenian, English or Russian: nothing is translated) |
| `companyName`, `confidentialCompany`, `companyUrl`, `companyId` | The employer as the site shows it, its page on staff.am and its number there; `companyName` is `null` with `confidentialCompany: true` when the site hides the employer or when it is named like a private individual |
| `locationLabel`, `city`, `country` | The place as the site gives it (`Yerevan`, `Yerevan (Remote)`), the city and `AM` (a posting for a job abroad says the country of the job); `city` is empty for "Armenia (All cities)". `region` and `postalCode` are part of the common schema and stay empty: the site gives no region |
| `remote` | `remote` when the site flags the posting as remote, otherwise `unknown`: the site has no on-site or hybrid flag |
| `employmentType`* | `full_time`, `part_time`, `contract`, `freelance`, `internship`, `temporary` or `unknown`, built from the "Type" and "Terms and Conditions" the employer chose |
| `salaryMin`*, `salaryMax`*, `salaryCurrency`*, `salaryPeriod`*, `salaryBasis`*, `salaryLabel`* | The published pay: "from X" has no `salaryMax`, "up to X" has no `salaryMin`, a single figure fills both; `net` or `gross`; the salary line as the site writes it. The Actor never converts currencies. All empty when the employer publishes no pay |
| `statesSalary` | `true` when the list says the posting publishes a salary: set also without the page of the posting, whose figures are read only with the full descriptions |
| `datePosted`, `validThrough` | `datePosted` is always `null` (the site does not publish it); `validThrough` is the deadline, ISO 8601 (the site gives a day) |
| `experienceLevel`*, `industry`*, `skills`*, `softSkills`*, `benefits`* | The level (`Junior`, `Mid level`, `Senior`...; empty for "Not defined"), the employer's industry, the professional skills, the personal skills and the benefits the posting lists |
| `category`, `categorySlug`, `jobType`*, `employmentTerm`* | The category as the site names it (`Sales/service management`) and its address slug (`sales-management`); the "Type" (`Full time`...) and the "Terms and Conditions" (`Permanent`, `Contract`...) as the site writes them |
| `isNew` | `true` when the list labels the posting "New" |
| `description`* | The text of the posting as plain text, under the titles of its sections (Job Description, Job responsibilities, Required qualifications...), personal contact data removed |
| `searchUrl`, `scrapedAt` | The pasted address the posting came from, and the extraction time |

The fields marked * need **Include full descriptions** (or a filter that reads the page of each posting). Without them the rows keep the title, the employer, the city, the category, the deadline, the remote flag and `statesSalary`.

Five real rows from the test runs (the sample file holds the full rows):

| Title | Employer | City | Contract | Pay | Deadline |
|---|---|---|---|---|---|
| B2B Sales Manager | SOLARON | Yerevan | full time | not stated | 2027-01-16 |
| Payroll Accountant | Spayka LLC | Yerevan | full time | not stated | 2026-12-31 |
| Middle Accountant | SoftConstruct | Yerevan | full time | not stated | 2027-01-11 |
| Accountant | Assets CJSC | Yerevan | full time | not stated | 2027-01-09 |
| Computer Operator – Office Work (Data Entry) | H&H LLC | Yerevan | full time | 180,000-220,000 AMD / month, net | 2027-01-16 |

The second row is written in Armenian (its title is English, its text is not); the others are in English. The last row is the only one of the five with a published pay: it comes from the daily-alert test and was added to the sample for that reason, as only about one posting in seven states a pay.

## Use cases

- **Watch who is hiring in Armenia.** Employer, city, category, level and deadline on every row, newest first: banks, IT, retail, construction and the public sector in one dataset.
- **Benchmark pay in dram.** `salaryMin`, `salaryMax`, `salaryCurrency` and `salaryPeriod` are numbers for the postings that publish a salary, next to the category, the level and the employer. Read the limits below before you compute an average.
- **Feed a job alert or an aggregator.** A stable `id`, the deadline (`validThrough`) and the posting page (`url`) on every row, and `onlyNew` so each scheduled run only pays for fresh postings.
- **Find remote work and junior roles.** `remote` marks the postings the site flags as remote, and the filters keep only a level (Student, Junior, Mid level, Senior, C level) or an employment type.
- **Read one category.** Paste a category page (`staff.am/en/jobs/banking`) and get every posting it lists, past the first page.

## Input

| Field | What it does |
|---|---|
| `searchUrls` | List pages of staff.am: `https://staff.am/en/jobs` (every posting), `https://staff.am/en/jobs/banking` (a category), and the same with the filters of the site's side panel in the address (`?key_word=accountant&job_city=34&is_remote=1`). The category is read as its own list; the keyword, the city and the remote flag are applied by the Actor itself; any other parameter is named in the log and left out. |
| `keywords` | A job title or an employer: `accountant`, `driver`, `Ameriabank`. Several: separate them with a comma, the postings that match any of them are kept. Keywords are matched in the title, the employer and the category as the site shows them, and many titles are in Armenian (`Հաշվապահ` for accountant), so try both spellings. |
| `location` | A city or town of Armenia written in English as the site does: `Yerevan`, `Gyumri`, `Vanadzor`, `Abovyan`, `Kapan`. Several: separate them with a comma. Empty means the whole country. |
| `categories` | The 54 categories of the site, by code: `banking`, `bookkeeping`, `sales-management`, `software-development`, `marketing`, `legal`... Each one is read as its own list. |
| `remoteOnly` | Keep only the postings the site marks as remote. |
| `employmentTypes`, `levels` | Employment types (`full_time`, `part_time`, `contract`, `freelance`, `internship`, `temporary`) and specialist levels (`Student`, `Junior`, `Mid level`, `Senior`, `C level`). Both need the page of each posting (one more request each); a posting whose level is "Not defined" is left out when you choose one. |
| `minSalary` | Only postings that publish a monthly salary in dram reaching this amount (the top of the range counts); the others are left out. 0 for no filter. |
| `maxItems` | The run stops once this many postings are saved, all searches together (default 50, at most 5,000). The whole site held about 1,100 postings on 11 December 2026. |
| `onlyNew` | For scheduled runs: skip postings an earlier run of this same search already delivered. The memory is a key-value store in your own Apify account. |
| `includeDescriptions` | On by default: open the page of each posting for its full text, employment type, level, industry, skills, benefits and published salary. It costs one more request per posting (about one second each). Off, the run is much faster and the rows are lighter. |

The fields make a search of their own when you fill them in next to a pasted address; they do not narrow it. Employment type, level and minimum salary apply to every search of the run. Leave everything empty to read the newest postings of the whole site.

Ready-to-copy inputs. All three were run on the Apify cloud on 18 December 2026 (00:40 to 00:42 UTC, with `maxItems` at 10, 1 GB of memory); the first is the input of `examples/run.js` and `examples/run.py`.

Accountant or sales manager postings in Yerevan, with the full text. The Node test returned 10 postings in 18 seconds and the Python test, started 33 seconds later, returned 10 in 18 seconds, each at $0.0225 at the free-plan price (one start event and 10 postings). The 10 rows of the Node test were all in Yerevan, from 7 employers, 9 `full_time` and 1 `contract`, `remote` was `unknown` on all of them (the site has no on-site flag), none published a pay, and every row had its full text (933 to 4,242 characters). The Actor peaked at 98 MB of memory.

```json
{
  "keywords": "accountant, sales manager",
  "location": "Yerevan",
  "maxItems": 100
}
```

A daily alert for software and IT postings, charged only for what is new. This was the first run of that search, so it delivered everything it read: 10 postings in 15 seconds ($0.0225), the log saying "10 new, 0 skipped". All 10 were in Yerevan, from 7 employers, split between the categories `software-development` (4), `other-it` (4) and `data-science` (2); 7 were `full_time` and 3 `contract`, and one stated a pay (180,000-220,000 AMD net). Their deadlines ran from 9 to 16 January 2027. A second run of the same search, which would skip these 10, was not part of the test.

```json
{
  "categories": ["software-development", "other-it", "data-science"],
  "onlyNew": true,
  "maxItems": 200
}
```

A wider export from two category pages pasted from the site (banking and sales management), without the texts to keep it light. The test returned 10 postings in 3 seconds ($0.0225), 5 from each address: the run reads the two searches in turn, so both were exercised. 8 were in Yerevan, 1 in Vanadzor and 1 in Mkhchyan, from 8 employers, 4 titles were in Armenian, and since the texts were off, `employmentType` was `unknown`, and the level, industry and skills were empty on all 10 (only `statesSalary` was filled, `true` on one row).

```json
{
  "searchUrls": [
    "https://staff.am/en/jobs/banking",
    "https://staff.am/en/jobs/sales-management"
  ],
  "includeDescriptions": false,
  "maxItems": 500
}
```

## Three ways to use it

### 1. Apify console, no code

1. Open [the Actor page](https://apify.com/bibian/staff-am-jobs-scraper) and click **Try for free** (a free Apify account is enough). The form is already filled with the staff.am job list, 50 postings and descriptions on.
2. Add keywords, a city, categories, a filter, or paste a staff.am list address, then click **Start**.
3. When the run finishes, open the **Output** tab, then **Export** as CSV, Excel or JSON.
4. For a daily watch, open **Schedules**, create a daily schedule for the Actor, and tick **Only new results**.

### 2. Apify API with JavaScript

Nothing to install: Node 18 or later has `fetch`.

```bash
export APIFY_TOKEN="your token from Apify console, Settings, Integrations"
node examples/run.js
```

```js
// Minimal example: run the staff-am-jobs-scraper Actor on the Apify API and print five job postings.
// Usage: APIFY_TOKEN=... node run.js   (Node 18 or later, no dependency: it uses the built-in fetch)
const token = process.env.APIFY_TOKEN;
if (!token) {
    console.error('Set the APIFY_TOKEN environment variable first.');
    process.exit(1);
}

const API = 'https://api.apify.com/v2';
const ACTOR = 'bibian~staff-am-jobs-scraper'; // the API writes owner~name
const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

// Accountant or sales manager postings in Yerevan, with the full text of each posting. Ten postings keep this test short and cheap: raise maxItems for a real export.
const input = {
    keywords: 'accountant, sales manager',
    location: 'Yerevan',
    maxItems: 10,
};

async function api(path, options = {}) {
    const response = await fetch(`${API}${path}`, { headers, ...options });
    if (!response.ok) {
        throw new Error(`Apify API answered ${response.status} for ${path}: ${(await response.text()).slice(0, 200)}`);
    }
    return response.json();
}

// The pay as the employer publishes it (about one posting in seven does): "from X" has no salaryMax, "up to X" has no salaryMin. The Actor never converts currencies.
function pay(job) {
    const { salaryMin: low, salaryMax: high } = job;
    if (low == null && high == null) {
        return 'salary not stated';
    }
    const amount = low == null ? `up to ${high}` : high == null ? `from ${low}` : high === low ? `${low}` : `${low}-${high}`;
    return `${amount} ${job.salaryCurrency ?? ''}/${job.salaryPeriod ?? 'period not stated'} ${job.salaryBasis ?? ''}`.trim();
}

async function main() {
    // 1024 MB is plenty: the Actor opens no browser. Each GB of run memory is one start event.
    let { data: run } = await api(`/acts/${ACTOR}/runs?memory=1024`, { method: 'POST', body: JSON.stringify(input) });
    console.log(`Run ${run.id} started`);

    // The API holds each of these requests for up to 60 seconds while the run is going.
    const finished = ['SUCCEEDED', 'FAILED', 'ABORTED', 'TIMED-OUT'];
    while (!finished.includes(run.status)) {
        ({ data: run } = await api(`/actor-runs/${run.id}?waitForFinish=60`));
    }
    if (run.status !== 'SUCCEEDED') {
        throw new Error(`Run ${run.id} ended with status ${run.status}`);
    }

    const jobs = await api(`/datasets/${run.defaultDatasetId}/items?clean=true&limit=5`);
    console.log(`${jobs.length} postings`);
    for (const job of jobs) {
        // companyName is null when the site hides the employer or when it is named like a private person. staff.am does not publish the day of a posting: datePosted is always null, validThrough is the deadline. Titles are in the language the employer wrote them (Armenian, English or Russian).
        console.log(`${job.title} | ${job.companyName ?? 'employer hidden'} | ${job.city ?? 'city not stated'} | ${job.employmentType} | ${job.remote} | ${pay(job)} | deadline ${job.validThrough?.slice(0, 10) ?? 'not stated'}`);
    }
}

main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
});
```

The same file is [`examples/run.js`](examples/run.js). If you prefer a client library, the official `apify-client` package does the start and the wait in one call.

### 3. Apify API with Python

```bash
pip install requests
export APIFY_TOKEN="your token from Apify console, Settings, Integrations"
python examples/run.py
```

```python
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
```

The same file is [`examples/run.py`](examples/run.py). Never put your token in the code: read it from the `APIFY_TOKEN` environment variable as above. On Windows, the file switches the console output to UTF-8, because some titles are in Armenian and the default code page may not print them.

Both files ran for real on 18 December 2026 and printed the same five postings. The examples print the pay with a small `pay()` helper because of the "from X" and "up to X" rows the site can carry, and `validThrough` as the deadline because `datePosted` is always empty here.

## Pricing

Pay per result: **$0.002 per job posting** ($2.00 per 1,000 postings), plus a start fee of $0.0025 per GB of run memory, with no monthly subscription. These are the free-plan prices; the higher paid Apify plans get lower ones (the price list the API returned goes down to $0.0016 per posting, $1.60 per 1,000, and $0.002 per GB; the Store page shows the one for your plan). Platform usage is part of that price. A run that saves 100 postings costs about $0.20 plus the start fee. The Actor's default memory is 4 GB, which counts four start events ($0.01) when you start it from the console without changing it; the API examples above ask for 1 GB, one start event, and the test runs peaked at 98 MB, because the Actor opens no browser. Apify's free plan includes monthly credits, enough to try it. Prices are those the Apify API returned when this guide was written (18 December 2026); the [Store page](https://apify.com/bibian/staff-am-jobs-scraper) is the reference.

## Limits and honest notes

- **About one posting in seven states a pay.** The Actor's documentation counts 152 of the 1,097 postings of the site on 11 December 2026. In the 30 rows of the three test runs, one row had amounts; a second row of the wider export had `statesSalary: true` but no amounts, because the figures come from the page of the posting, which that run did not open. The salary fields stay empty when the employer publishes nothing; the "estimated salary" the site sells to its members is not read.
- **No publication date.** `datePosted` is always `null`: staff.am shows the deadline of a posting, not the day it was published. Use the order of the list (newest first), `isNew` and **Only new results** to follow what is new.
- **Several languages.** Each employer writes its posting in Armenian, English or Russian, and nothing is translated: 4 of the 10 titles of the wider export were in Armenian, one title of the daily alert in Russian. A keyword is matched in the title as it is written, so use both spellings (`accountant, Հաշվապահ`).
- **Keywords match loosely.** The words of one keyword may sit in different places (the title, the employer, the name of the category): `sales manager` also kept two `Account Manager` postings and a `Key Partners Development Manager` posting filed in the "Sales/service management" category, 3 of the 10 rows of the first test. Use one distinctive word, or a category, when you need an exact title.
- **Filters on the page of each posting are slow.** The site closes its own filters to robots, so the Actor reads the list and applies the filters itself. Keyword, city, category and remote are decided on the list and cost nothing. Employment type and level need the page of each posting at one request per second: the Actor's documentation gives about 20 minutes to read the whole site with them.
- **Without the full descriptions** the rows are lighter and the run is faster (10 postings in 3 seconds in the test), but `employmentType` is `unknown` and the level, industry, skills and salary amounts are empty.
- **A moving list.** While a long run reads, employers publish postings and the list moves: a posting can show up twice (it is saved once), and a posting published after the run passed its page is missed until the next run.
- **Employers can be hidden.** `companyName` is `null` with `confidentialCompany: true` when the site hides the employer or when it is named like a private individual; the name is also removed from the title and the text. None of the 30 test rows was hidden.
- **Contacts.** Phone numbers, e-mail addresses and contact persons in the texts are removed on a best-effort basis; a name in a sentence with no contact word around it cannot be told from any other proper noun. The five rows of the sample were checked by hand and by pattern, and hold none.
- **How the site is read.** The Actor reads the public list pages and posting pages of staff.am at one request per second, with a plain request first, and it moves up to the Apify proxies by itself if the site ever refuses it. The site's `robots.txt` closes every address with a query string except `?page=`, so the Actor never sends the site's own filter addresses. Check the site's terms and the laws that apply to your use of the data, for example the GDPR.
- **Partial results.** If a page fails after results were saved, the run ends as a success with a "Partial result" message instead of failing.
- This is an unofficial tool, not affiliated with Staff.am.

## FAQ

**Do I need an account, cookies or a proxy?**
No. The Actor reads publicly visible postings, with no login, and brings its own access to the site.

**Can I scrape a single search I made on the site?**
Yes: paste the address of the list page or of a category page into `searchUrls`. The Actor reads every page itself, past the first one. The filters of the site's side panel in the address (keyword, city, remote) are understood; other parameters are named in the log and ignored.

**Why are `salaryMin`, `industry` or `skills` empty?**
The Actor only reports what the site states, and most postings publish no pay. `industry`, `skills` and `experienceLevel` need **Include full descriptions**, and a level the employer left at "Not defined" stays empty.

**Why is `datePosted` empty?**
Staff.am does not publish the day of a posting. Use `validThrough` (the deadline), `isNew` and **Only new results**.

**How do I get only new postings every day?**
Tick `onlyNew` and schedule the Actor daily. Each run delivers, and charges, only what no earlier run of the same search already delivered.

**Why do I get Armenian titles?**
Employers write in their own language and nothing is translated. Use both spellings in `keywords`.

**Can I contact the employer through the data?**
No contact person, e-mail address or phone number is collected. Open the posting `url` to apply.

**Does it return candidates or CVs?**
Never. Only the public job postings are read.

**Which formats can I export?**
JSON, CSV, Excel, XML, HTML table or RSS, from the dataset page or through the API, or integrations such as Google Sheets, webhooks and Zapier.

## Related Actors

- [Work.ua Scraper: Ukraine Jobs + Salaries](https://apify.com/bibian/work-ua-jobs-scraper): job vacancies (вакансії, робота) from work.ua, the Ukrainian job board, with employer, town, salary in hryvnias, working time, work format, experience and full text.
- [Rabota.md Scraper: Moldova Jobs, No Login](https://apify.com/bibian/rabota-md-jobs-scraper): job vacancies (locuri de muncă, вакансии) from rabota.md, the Moldovan job board, with employer, town, salary in lei, euros or dollars, contract type, work format and full text.
- [SuperJob Scraper: Russia Jobs, No Login](https://apify.com/bibian/superjob-jobs-scraper): job postings from superjob.ru, Russia (вакансии), with employer, city and region, salary in rubles (min and max), work format, experience, skills, benefits, dates and full Russian text.

## Feedback

Need another site, filter or field? Open an issue in the Issues tab of the Actor on Apify and say what you need: requests are read, and the most asked ones are built next.
