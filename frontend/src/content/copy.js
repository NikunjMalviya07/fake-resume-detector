// ALL text lives here. Change a line here, never inside a component.
export const BRAND_NAME = "Resume Guard";
export const BRAND_TAGLINE = "Verify before you trust.";
export const TEAM_NAME = "Team name"; // owner fills this in

export const labels = {
  login: "Login",
  createAccount: "Create account",
  signOut: "Sign out",
  goHome: "Go to Home",
};

export const meta = {
  landingTitle: `${BRAND_NAME} | Verify resumes before you trust them`,
  homeTitle: `Home | ${BRAND_NAME}`,
  metaDescription: "Check a resume's education, GitHub projects and work history before you hire.",
};

export const copyright = () => `© ${new Date().getFullYear()} ${BRAND_NAME}. All rights reserved.`;

export const landing = {
  eyebrow: "Resume verification for hiring teams",
  heading: "Trust the resume, after you *verify* it.", // *word* = italic cyan
  support: "Check education, projects and work history in minutes.",
  startTesting: "Start testing resumes",
  audience: "Built for HR teams and hiring managers.",
  codeFile: "verify.js",
  codeLabel: "Example of a resume verification script",
  code: [
    "const resume = upload(file);",
    "check(resume.**education**);",
    "check(resume.**github**);",
    "if (claims !== **proof**)",
    "  **flag**(resume);",
    "return **trust**(score);",
  ],
  heroAlt: "Three students talking while holding laptops",
  steps: {
    title: "Three steps. No guesswork.",
    support: "From upload to a clear report.",
    items: [
      { n: "01", title: "Upload", line: "Drop in a resume." },
      { n: "02", title: "Verify", line: "Every claim is checked." },
      { n: "03", title: "Review", line: "See what holds up." },
    ],
  },
  checks: {
    title: "Every claim, checked at the source.",
    support: "Four checks. One clear report.",
    items: [
      { icon: "user", title: "Personal details", line: "Name and contact, cross-checked." },
      { icon: "education", title: "Education", line: "Colleges and records, matched." },
      { icon: "github", title: "GitHub", line: "Projects, backed by real commits." },
      { icon: "employer", title: "Employer", line: "Companies confirm by email." },
    ],
  },
  trust: "We flag. You decide.",
  cta: { heading: "Ready to test a resume?", haveAccount: "I already have an account" },
  footer: {
    line1: "Made with love for honest hiring.",
    line2: "A college major project.",
    built: `Built by ${TEAM_NAME}`,
  },
};

export const home = {
  greeting: (name) => (name ? `Welcome back, ${name}.` : "Welcome back."),
  codeFile: "verify.js",
  codeLabel: "Example of a resume verification script",
  code: [
    "const resume = select(file);",
    "**test**(resume);",
    "**verify**(claims);",
    "// **trust**, then verify",
  ],
  verifyButton: "Verify a resume",
  heroAlt: "A professional working at a desk on a laptop",
  steps: {
    heading: "How a check works.",
    support: "Four steps, section by section.",
    items: [
      { n: "01", title: "Upload", line: "Drop in a resume." },
      { n: "02", title: "Verify", line: "We check every claim." },
      { n: "03", title: "Review", line: "Go section by section." },
      { n: "04", title: "Decide", line: "The final call is yours." },
    ],
  },
  closing: "Scores are a guide, never a verdict. Please verify manually.",
};

export const auth = {
  backToHome: "Back to home",
  privacyAgreement: "By continuing you agree to our Privacy page.",
  login: {
    heading: "Welcome back.",
    support: "Log in to test your next resume.",
    submit: "Login",
    noAccountPrompt: "Don't have an account?",
    createAccountLink: "Create account",
    errorBanner: "Email or password is incorrect.",
    imageAlt: "A recruiter reviewing a resume on a laptop",
    chips: [
      { text: "Education matched", icon: "check" },
      { text: "GitHub commits found", icon: "check" },
      { text: "Employer replied", icon: "mail" },
    ],
  },
  signup: {
    heading: "Create your account.",
    support: "For HR teams and hiring managers.",
    submit: "Create account",
    hasAccountPrompt: "Already have an account?",
    loginLink: "Login",
    consentCheckbox: "I will only upload resumes I have permission to check.",
    checkEmailHeading: "Check your email.",
    checkEmailBody: (email) => `We sent a verification link to ${email}.`,
    resendLink: "Resend link",
    imageAlt: "Two hiring managers working together at a laptop",
    chips: [
      { text: "Resume uploaded", icon: "file" },
      { text: "4 checks running", icon: "loader" },
      { text: "Report ready", icon: "check" },
    ],
  },
};

export const uploadCopy = {
  heading: "Verify a resume.",
  support: "Add a resume and we check every claim.",
  consent: "I have the candidate's permission to check this resume.",
  button: "Verify",
  bulkLink: "Have many resumes? Check them together.",
  stepper: [
    "Reading the resume",
    "Checking education",
    "Checking GitHub",
    "Checking email",
  ],
};

export const bulkCopy = {
  heading: "Check many resumes.",
  support: "Upload up to 50 and compare them.",
  consent: "I have the candidate's permission to check these resumes.",
  button: "Verify all",
  rankingNote: "Ranking is a guide. Please verify manually.",
};

export const historyCopy = {
  heading: "History.",
  support: "Every resume you have verified.",
  empty: "No resumes yet.",
  button: "Verify a resume",
  deleteConfirm: "Delete this report? This cannot be undone.",
  bulkLink: "Have many resumes? Check them together.",
};

export const resultCopy = {
  overviewHeading: "Verification report",
  automatedFlag: "This score is automated. Please verify manually.",
  closing: "Scores are a guide, never a verdict. Please verify manually.",
  downloadReport: "Download report",
  verifyAnother: "Verify another",
  notProvided: "Not provided",
  noRecordFound: "No matching student record found. This is inconclusive.",
  connectGmailHeading: "Connect your Gmail to send confirmation emails.",
  connectGmailBtn: "Connect Gmail",
  gmailDisclaimer: "We only ask permission to send email. We never read your inbox.",
};

export const publicPagesCopy = {
  howScoringWorks: {
    heading: "How scoring works.",
    support: "Clear rules. No black box.",
    disclaimer: "Scores never reach 100, because a resume can never be fully confirmed automatically. We flag. You decide.",
  },
  privacy: {
    heading: "Your data, handled with care.",
  },
  notFound: {
    heading: "This page doesn't exist.",
    button: "Back to home",
  },
};
