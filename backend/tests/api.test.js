
const BASE_URL = process.env.TEST_API_URL ||
  "http://127.0.0.1:5000";

describe("CareerHub API Tests", () => {

  test("Backend health check", async () => {
    const res = await fetch(`${BASE_URL}/api/health`);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.status).toBe("healthy");
  });

  test("MongoDB connection check", async () => {
    const res = await fetch(`${BASE_URL}/api/health`);
    const data = await res.json();

    expect(data.database).toBe("connected");
  });

  test("Job listings API", async () => {
    const res = await fetch(`${BASE_URL}/api/jobs`);
    const jobs = await res.json();

    expect(res.status).toBe(200);
    expect(Array.isArray(jobs)).toBe(true);
    expect(jobs.length).toBeGreaterThan(0);
  });

  test("Job details API", async () => {
    const res = await fetch(`${BASE_URL}/api/jobs`);
    const jobs = await res.json();

    expect(jobs.length).toBeGreaterThan(0);

    const detail = await fetch(
      `${BASE_URL}/api/jobs/${jobs[0]._id}`
    );

    expect(detail.status).toBe(200);
  });

  test("Invalid job ID validation", async () => {
    const res = await fetch(
      `${BASE_URL}/api/jobs/invalid-id`
    );

    expect(res.status).toBe(400);
  });

  test("Invalid application rejected", async () => {
    const res = await fetch(
      `${BASE_URL}/api/applications`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({})
      }
    );

    expect(res.status).toBe(400);
  });

});
