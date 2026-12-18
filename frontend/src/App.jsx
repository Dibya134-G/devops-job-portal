
import { useState, useEffect } from "react";
import { Search, MapPin, Briefcase } from "lucide-react";
import axios from "axios";
import "./App.css";

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    axios.get("/api/jobs")
      .then(res => setJobs(res.data))
      .catch(() => setError("Unable to connect to backend"))
      .finally(() => setLoading(false));
  }, []);

  const filteredJobs = jobs.filter(job =>
    `${job.title} ${job.company}`
      .toLowerCase()
      .includes(search.toLowerCase()) &&
    job.location.toLowerCase()
      .includes(location.toLowerCase())
  );

  async function viewJob(id) {
    try {
      setMessage("");
      const res = await axios.get(`/api/jobs/${id}`);
      setSelectedJob(res.data);
    } catch {
      setMessage("Unable to load job details");
    }
  }

  async function applyJob(e) {
    e.preventDefault();
    setSubmitting(true);
    setMessage("");

    try {
      const res = await axios.post("/api/applications", {
        jobId: selectedJob._id,
        name,
        email
      });

      setMessage(res.data.message);
      setName("");
      setEmail("");
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
        "Application submission failed"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <nav>
        <h2>CareerHub</h2>
        <a href="#jobs">Find Jobs</a>
      </nav>

      <section className="hero">
        <span>YOUR CAREER STARTS HERE</span>
        <h1>Find Your Next Opportunity</h1>
        <p>Discover technology and engineering careers.</p>

        <div className="search-box">
          <Search size={20} />
          <input
            placeholder="Job title or company"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <MapPin size={20} />
          <input
            placeholder="Location"
            value={location}
            onChange={e => setLocation(e.target.value)}
          />
        </div>
      </section>

      <main id="jobs">
        <h2>Latest Job Opportunities</h2>

        {loading && <p>Loading jobs...</p>}
        {error && <p style={{ color: "red" }}>{error}</p>}

        {!loading && !error && (
          <p style={{ color: "green" }}>
            Backend Connected Successfully
          </p>
        )}

        <p>{filteredJobs.length} jobs found</p>

        <div className="job-grid">
          {filteredJobs.map(job => (
            <article className="job-card" key={job._id}>
              <Briefcase color="#2563eb" />
              <h3>{job.title}</h3>
              <p>{job.company}</p>
              <p>{job.location}</p>
              <span className="tag">{job.type}</span>

              <button onClick={() => viewJob(job._id)}>
                View Job
              </button>
            </article>
          ))}
        </div>

        {!loading && !error && filteredJobs.length === 0 && (
          <p>No matching jobs found.</p>
        )}

        {selectedJob && (
          <section className="job-card" style={{ marginTop: 24 }}>
            <h2>{selectedJob.title}</h2>
            <p>Company: {selectedJob.company}</p>
            <p>Location: {selectedJob.location}</p>
            <p>Job Type: {selectedJob.type}</p>
            <p>{selectedJob.description}</p>

            <form onSubmit={applyJob} className="apply-form">
              <h3>Apply for this job</h3>

              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={e => setName(e.target.value)}
                maxLength={100}
                required
              />

              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />

              <button type="submit" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Application"}
              </button>
            </form>

            <button onClick={() => {
              setSelectedJob(null);
              setMessage("");
            }}>
              Close Details
            </button>
          </section>
        )}

        <p role="status">{message}</p>
      </main>

      <footer>
        CareerHub | DevOps CI/CD Project
      </footer>
    </>
  );
}
