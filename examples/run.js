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
