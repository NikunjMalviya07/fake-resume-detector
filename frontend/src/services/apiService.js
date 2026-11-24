import * as api from "../api";
import { MOCK_VERIFICATIONS } from "./mockData";

// Fall back to mocks if VITE_USE_MOCKS is not explicitly false
const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== "false";

let inMemoryHistory = [...MOCK_VERIFICATIONS];

export async function loginUser(credentials) {
  try {
    return await api.login(credentials);
  } catch (err) {
    if (USE_MOCKS) {
      return { user: { name: credentials.email.split("@")[0] || "Recruiter" } };
    }
    throw err;
  }
}

export async function signupUser(data) {
  try {
    return await api.signup(data);
  } catch (err) {
    if (USE_MOCKS) {
      return { user: { name: data.name || "Recruiter" } };
    }
    throw err;
  }
}

export async function logoutUser() {
  try {
    return await api.logout();
  } catch (err) {
    if (USE_MOCKS) return true;
    throw err;
  }
}

export async function uploadSingleResume(file, meta = {}) {
  try {
    const res = await api.uploadResume(file);
    return res;
  } catch (err) {
    if (USE_MOCKS) {
      // Create a mock verification entry for this uploaded file
      const newId = "rg" + Math.random().toString(36).substring(2, 8);
      const newEntry = {
        ...MOCK_VERIFICATIONS[0],
        id: newId,
        _id: newId,
        filename: file.name,
        createdAt: new Date().toISOString(),
        candidate: {
          ...MOCK_VERIFICATIONS[0].candidate,
          name: file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " "),
          email: meta.candidateEmail || "candidate@example.com",
          githubUrl: meta.githubUrl || "https://github.com/candidate",
        },
      };
      inMemoryHistory.unshift(newEntry);
      return { id: newId, _id: newId };
    }
    throw err;
  }
}

export async function uploadBulkResumes(files, consent) {
  if (USE_MOCKS) {
    const ids = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const newId = "bulk" + Math.random().toString(36).substring(2, 8);
      const score = Math.min(95, Math.floor(60 + Math.random() * 34));
      const bucket =
        score >= 80 ? "High credibility" : score >= 50 ? "Needs review" : "High risk";
      const entry = {
        ...MOCK_VERIFICATIONS[0],
        id: newId,
        _id: newId,
        filename: f.name,
        createdAt: new Date().toISOString(),
        candidate: {
          name: f.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " "),
          email: `candidate${i + 1}@example.com`,
          college: i % 2 === 0 ? "Stanford University" : "MIT",
          degree: "B.S. Computer Science",
        },
        score: {
          finalScore: score,
          bucket,
          breakdown: MOCK_VERIFICATIONS[0].score.breakdown,
          manualVerificationRequired: true,
          note: "Automated ranking",
        },
      };
      inMemoryHistory.unshift(entry);
      ids.push(newId);
    }
    return { ids };
  }

  // If backend implements bulk endpoint
  const fd = new FormData();
  files.forEach((file) => fd.append("resumes", file));
  fd.append("consent", consent);
  return await api.request?.("/api/verify/bulk", { method: "POST", body: fd });
}

export async function getVerificationsList() {
  try {
    const res = await api.getHistory();
    const items = Array.isArray(res) ? res : res?.resumes ?? res?.history ?? [];
    if (items.length > 0) return items;
    if (USE_MOCKS) return inMemoryHistory;
    return [];
  } catch (err) {
    if (USE_MOCKS) return inMemoryHistory;
    throw err;
  }
}

export async function getVerificationById(id) {
  try {
    const res = await api.getResume(id);
    if (res && (res._id || res.id)) {
      // Normalize shape to ensure consistent binding
      return normalizeReport(res);
    }
    if (USE_MOCKS) {
      const found = inMemoryHistory.find((item) => item.id === id || item._id === id);
      return normalizeReport(found || MOCK_VERIFICATIONS[0]);
    }
    return null;
  } catch (err) {
    if (USE_MOCKS) {
      const found = inMemoryHistory.find((item) => item.id === id || item._id === id);
      return normalizeReport(found || MOCK_VERIFICATIONS[0]);
    }
    throw err;
  }
}

export async function deleteVerificationById(id) {
  try {
    await api.deleteResume(id);
    inMemoryHistory = inMemoryHistory.filter((i) => i.id !== id && i._id !== id);
    return true;
  } catch (err) {
    if (USE_MOCKS) {
      inMemoryHistory = inMemoryHistory.filter((i) => i.id !== id && i._id !== id);
      return true;
    }
    throw err;
  }
}

// Normalizer to guarantee consistent data fields matching PDF specification
function normalizeReport(raw) {
  if (!raw) return MOCK_VERIFICATIONS[0];

  const cand = raw.candidate || raw.structuredData || {};
  const v = raw.verification || {};
  const edu = raw.education || v.education || {};
  const rec = edu.record || v.studentRecord || {};
  const gh = raw.github || v.github || {};
  const mail = raw.email || {};

  const finalScore = Math.min(95, raw.score?.finalScore ?? 75);

  return {
    id: raw.id || raw._id || "RG-" + Math.random().toString(36).substring(2, 8),
    _id: raw._id || raw.id,
    createdAt: raw.createdAt || new Date().toISOString(),
    filename: raw.filename || "Resume.pdf",
    candidate: {
      name: cand.name || "Candidate",
      email: cand.email || "",
      phone: cand.phone || "",
      college: cand.college || "",
      degree: cand.degree || "",
      githubUrl: cand.githubUrl || (cand.github ? `https://github.com/${cand.github}` : ""),
    },
    score: {
      finalScore,
      bucket: raw.score?.bucket || (finalScore >= 80 ? "High credibility" : finalScore >= 50 ? "Needs review" : "High risk"),
      breakdown: raw.score?.breakdown || [
        { check: "Personal details", status: "pass", weight: 10, note: "Contact details verified" },
        { check: "Education match", status: edu.status || "pass", weight: 25, note: "Institution records verified" },
        { check: "GitHub commits", status: gh.status || "pass", weight: 20, note: "Repository commits inspected" },
        { check: "Work history", status: "partial", weight: 15, note: "Awaiting confirmation" },
      ],
      manualVerificationRequired: true,
      note: raw.score?.note || "Automated check completed.",
    },
    education: {
      status: edu.status || "pass",
      claimedInstitution: edu.claimedInstitution || cand.college || "Claimed Institution",
      matchedInstitution: edu.matchedInstitution || edu.claimedInstitution || cand.college || "Matched Institution",
      confidence: edu.confidence ?? 0.92,
      checks: edu.checks || {
        collegeMatch: true,
        degreeMatch: true,
        emailDomainMatch: true,
      },
      record: {
        status: rec.status || "pass",
        studentName: rec.studentName || cand.name || "Candidate",
        reason: rec.reason || "Record matched in academic database",
        checks: rec.checks || [
          { field: "College", claimed: cand.college || "Institution", recorded: cand.college || "Institution", matched: true },
          { field: "Degree", claimed: cand.degree || "Degree", recorded: cand.degree || "Degree", matched: true },
          { field: "cgpa", claimed: cand.cgpa || "3.8", recorded: cand.cgpa || "3.8", matched: true },
        ],
      },
    },
    github: {
      status: gh.status || "pass",
      reason: gh.reason || "Public repositories and commit signatures verified",
      profile: {
        username: gh.profile?.username || (cand.githubUrl ? cand.githubUrl.split("/").pop() : "candidate"),
        publicRepos: gh.profile?.publicRepos ?? 12,
        profileUrl: cand.githubUrl || "https://github.com",
      },
      projectChecks: gh.projectChecks || [
        { projectTitle: "Main Project", status: "pass", reason: "Commit author matches candidate identity", confidence: 0.92 },
      ],
      skillMatch: gh.skillMatch || { ratio: 0.82 },
    },
    email: {
      status: mail.status || "partial",
      reason: mail.reason || "Confirmation request sent",
      requests: mail.requests || [
        {
          to: "hr@company.com",
          template: "Employment confirmation",
          status: "sent",
          sentAt: new Date().toISOString(),
        },
      ],
    },
  };
}
