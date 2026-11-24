export const MOCK_VERIFICATIONS = [
  {
    id: "689342a1b2c3d4e5f6789012",
    _id: "689342a1b2c3d4e5f6789012",
    createdAt: new Date().toISOString(),
    filename: "Alex_Rivera_Resume.pdf",
    candidate: {
      name: "Alex Rivera",
      email: "alex.rivera@example.com",
      phone: "+1 (555) 382-9102",
      college: "Stanford University",
      degree: "B.S. Computer Science",
      githubUrl: "https://github.com/alexrivera",
    },
    structuredData: {
      name: "Alex Rivera",
      email: "alex.rivera@example.com",
      phone: "+1 (555) 382-9102",
      college: "Stanford University",
      degree: "B.S. Computer Science",
      cgpa: "3.85",
      passingYear: "2024",
      skills: ["React", "TypeScript", "Node.js", "Python", "Go", "Docker", "PostgreSQL"],
      projects: [
        { title: "Distributed Key-Value Store" },
        { title: "Neural Image Classifier" },
        { title: "Real-time Chat Engine" },
      ],
    },
    score: {
      finalScore: 88, // max 95 rule!
      bucket: "High credibility",
      breakdown: [
        { check: "Personal details", status: "pass", weight: 10, note: "Contact details and verified domains matched" },
        { check: "Education match", status: "pass", weight: 25, note: "Accredited institution and degree confirmed" },
        { check: "Academic record", status: "pass", weight: 30, note: "CGPA 3.85 matches registrar record (3.82)" },
        { check: "GitHub commits", status: "pass", weight: 20, note: "Verified code authorship across 24 repositories" },
        { check: "Work experience", status: "partial", weight: 15, note: "Confirmation email sent to HR; pending response" },
      ],
      manualVerificationRequired: true,
      note: "Automated verification completed with high confidence.",
    },
    education: {
      status: "pass",
      claimedInstitution: "Stanford University",
      matchedInstitution: "Stanford University",
      confidence: 0.96,
      checks: {
        collegeMatch: true,
        degreeMatch: true,
        emailDomainMatch: true,
      },
      record: {
        status: "pass",
        studentName: "Alex Rivera",
        reason: "Matched student database record",
        checks: [
          { field: "College", claimed: "Stanford University", recorded: "Stanford University", matched: true },
          { field: "Degree", claimed: "B.S. Computer Science", recorded: "B.S. Computer Science", matched: true },
          { field: "cgpa", claimed: "3.85", recorded: "3.82", matched: true },
          { field: "tenthPercentage", claimed: "94%", recorded: "94%", matched: true },
          { field: "Passing Year", claimed: "2024", recorded: "2024", matched: true },
        ],
      },
    },
    github: {
      status: "pass",
      reason: "Candidate profile active with extensive commit frequency and matching email signatures",
      profile: {
        username: "alexrivera",
        publicRepos: 24,
        profileUrl: "https://github.com/alexrivera",
        accountCreated: "2021",
      },
      projectChecks: [
        { projectTitle: "Distributed Key-Value Store", status: "pass", reason: "Candidate authored 142 commits with passing tests", confidence: 0.95 },
        { projectTitle: "Neural Image Classifier", status: "pass", reason: "Consistent branch history and documentation", confidence: 0.91 },
        { projectTitle: "Real-time Chat Engine", status: "uncertain", reason: "Fork of upstream repository with limited candidate commits", confidence: 0.45 },
      ],
      skillMatch: {
        ratio: 0.86,
      },
    },
    email: {
      status: "partial",
      reason: "Employer confirmation email dispatched",
      requests: [
        {
          to: "hr@cloudscale.io",
          template: "Employment confirmation",
          status: "sent",
          sentAt: new Date(Date.now() - 3600000 * 4).toISOString(),
        },
      ],
    },
  },
  {
    id: "541290b3c4d5e6f7a8901234",
    _id: "541290b3c4d5e6f7a8901234",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    filename: "Devon_Vance_Resume.pdf",
    candidate: {
      name: "Devon Vance",
      email: "devon.vance@techcorp.com",
      phone: "+1 (555) 912-4029",
      college: "Metropolitan University",
      degree: "B.Tech Computer Science",
      githubUrl: "https://github.com/devonvance",
    },
    structuredData: {
      name: "Devon Vance",
      email: "devon.vance@techcorp.com",
      college: "Metropolitan University",
      degree: "B.Tech Computer Science",
      cgpa: "3.60",
      skills: ["Python", "Flask", "AWS"],
    },
    score: {
      finalScore: 68,
      bucket: "Needs review",
      breakdown: [
        { check: "Personal details", status: "pass", weight: 10, note: "Email and phone verified" },
        { check: "Education match", status: "pass", weight: 25, note: "Institution recognized" },
        { check: "Academic record", status: "uncertain", weight: 30, note: "No matching student record found" },
        { check: "GitHub commits", status: "partial", weight: 20, note: "Repository contains imported code" },
        { check: "Work experience", status: "uncertain", weight: 15, note: "Awaiting employer response" },
      ],
      manualVerificationRequired: true,
      note: "Academic records could not be autonomously confirmed.",
    },
    education: {
      status: "uncertain",
      claimedInstitution: "Metropolitan University",
      matchedInstitution: "Metropolitan University",
      confidence: 0.78,
      checks: {
        collegeMatch: true,
        degreeMatch: true,
        emailDomainMatch: false,
      },
      record: {
        status: "uncertain",
        studentName: "Devon Vance",
        reason: "No matching student record found. This is inconclusive.",
        checks: [],
      },
    },
    github: {
      status: "partial",
      reason: "Limited repository activity matching stated project dates",
      profile: {
        username: "devonvance",
        publicRepos: 6,
        profileUrl: "https://github.com/devonvance",
      },
      projectChecks: [
        { projectTitle: "Microservice Framework", status: "partial", reason: "Significant commit imports without continuous development", confidence: 0.6 },
      ],
      skillMatch: {
        ratio: 0.55,
      },
    },
    email: {
      status: "uncertain",
      reason: "No response received within 48 hours",
      requests: [
        {
          to: "verify@techcorp.com",
          template: "Employment confirmation",
          status: "no_reply",
          sentAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        },
      ],
    },
  },
];
