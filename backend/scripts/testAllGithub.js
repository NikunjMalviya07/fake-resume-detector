import 'dotenv/config';
import { verifyGithub } from '../services/githubService.js';

// GitHub-only batch regression test — no DB connection needed, since
// verifyGithub never touches Mongo. Runs all students who have a GitHub
// username, with a short delay between each to avoid tripping GitHub's
// strict ~30/min commit-search rate limit when several students in a row
// need that fallback.
const students = [
  { name: 'Madhav Raj', githubUsername: 'madhavr432', skills: ['Python','C++','C','SQL','HTML','NumPy','pandas','FastAPI','PostgreSQL'], projects: [
    { title: 'Smart Presence — Attendance Management System', description: 'QR-based attendance sessions, registered-device verification' },
    { title: 'FastAPI Patient Management', description: 'Python REST API using FastAPI and Pydantic' },
    { title: 'Jarvis — Voice Assistant', description: 'Python voice assistant with speech recognition' },
    { title: 'CivicSync — Civic Challenge Platform', description: 'AI-assisted civic complaint categorization' }
  ]},
  { name: 'Manthan Nagrani', githubUsername: 'ManthanN21', skills: ['Python','C++','HTML','CSS','MySQL'], projects: [
    { title: 'WeatherGPT — Weather Assistant Prototype', description: 'SIH 2026 project; FastAPI-based backend prototype' },
    { title: 'Local Lift — Small-Business Website Initiative', description: 'Portfolio and web-service concept' }
  ]},
  { name: 'Manvee Chouhan', githubUsername: 'manveechouhan2007-rgb', skills: ['HTML','CSS','JavaScript','MySQL'], projects: [
    { title: 'Web Page and YouTube Page Clone', description: 'HTML, CSS' }
  ]},
  { name: 'Mayank Yadav', githubUsername: 'mayanky4850-dotcom', skills: ['C','C++','Python'], projects: [] },
  { name: 'Mohd Bashar', githubUsername: 'mohd-bashar', skills: ['C++','Python'], projects: [
    { title: 'Patient Record Management System', description: 'Python, FastAPI, JSON — CRUD operations with persistent storage' }
  ]},
  { name: 'Moksh Chaturvedi', githubUsername: 'DCLEGEND2026', skills: ['Python','FastAPI','OpenCV'], projects: [] },
  { name: 'Mona Karale', githubUsername: 'monakarale21', skills: ['C++','HTML','CSS','Node.js'], projects: [
    { title: 'Online Verification System for Weighing and Measuring Instruments', description: 'SIH project' },
    { title: 'Opportunity Builders', description: 'Platform concept for placement drives' },
    { title: 'Attendance Tracker', description: 'Web-based attendance tracking application' }
  ]},
  { name: 'Nandani', githubUsername: 'nandani63703', skills: ['C++','HTML','CSS'], projects: [
    { title: 'CAPIS: Climate-Aware Precision Irrigation System', description: 'College Hackathon, Team IMC' },
    { title: 'MAGI: Hybrid Quantum-Classical Model for Early Disease Detection', description: 'Smart India Hackathon (SIH)' }
  ]},
  { name: 'Nikunj Malviya', githubUsername: 'NikunjMalviya07', skills: ['C++','JavaScript','HTML','CSS','Node.js','React.js','MongoDB'], projects: [
    { title: 'Nirikshak — Scan. Verify. Enforce', description: 'AI-powered inspection app for Legal Metrology officers' },
    { title: 'Smart Medicine Safety & Drug Interaction Assistant', description: 'AI-powered healthcare platform' },
    { title: 'Fake Resume Detector', description: 'Extracts resume data using OCR and verifies claims' }
  ]},
  { name: 'Ojashva Prateek Jadia', githubUsername: 'jadiaojashva-droid', skills: ['C','C++','Java','JavaScript','React'], projects: [
    { title: 'Portfolio Website', description: 'Responsive personal portfolio website' },
    { title: 'TransitIQ', description: 'SIH Prototype — public transportation monitoring' }
  ]},
  { name: 'Paridhi Vaidya', githubUsername: 'paridhi-vaidya', skills: ['C++','Python','HTML','CSS','MySQL'], projects: [
    { title: 'Hospital Management System', description: 'Backend APIs for managing patient and doctor records' },
    { title: 'Campus Connect - College Event Portal', description: 'Portal to organize college events' }
  ]},
  { name: 'Parth Nayak', githubUsername: 'R4ZEROMAN', skills: ['C','C++','Java','Python','Flask','FastAPI','SQLite'], projects: [
    { title: 'CAPIS – Crop & Agricultural Pump Intelligence System', description: 'Backend components using Python, Flask, and SQLite' },
    { title: 'Hybrid Quantum Machine Learning for Disease Detection', description: 'Built the classical ML and data preprocessing stages of a hybrid quantum-classical pipeline. Explored benchmarking of XGBoost against a simulated Variational Quantum Classifier (VQC).' },
    { title: 'Self-Hosted Cloud and Web Infrastructure', description: 'Deployed Nextcloud using Docker Compose' }
  ]},
  { name: 'Parth Soni', githubUsername: 'crypt720', skills: ['C','Python','JavaScript','HTML','CSS','React'], projects: [
    { title: 'SOHO Network Design & Documentation', description: '3-department SOHO network', githubUrl: 'https://github.com/Crypt720/soho-network-packet-tracer' },
    { title: 'cococracker — CTF Password Bruteforcer', description: 'Python password-cracking tool for CTF challenges', githubUrl: 'https://github.com/Crypt720/cococracker' },
    { title: 'PlugBook — EV Charging Station Booking Platform', description: 'Team Project — HTML, CSS, JavaScript' }
  ]},
  { name: 'Poorvi Agrawal', githubUsername: 'poorviagrawal04', skills: ['C','C++','Python'], projects: [
    { title: 'Smart India Hackathon (SIH) 2026 – Team Project', description: 'Problem Statement-SIH26139', githubUrl: 'https://github.com/Discos1ty/MAGI' }
  ]},
  { name: 'Prabhat Kushwaha', githubUsername: 'prabhat-Git01', skills: ['C++','Python','JavaScript','React','Node.js','FastAPI','MongoDB'], projects: [
    { title: 'BhoomiVeda — AI-Powered Smart Farming Platform', description: 'JavaScript, Tailwind CSS, Gemini API' },
    { title: 'MAGI — Hybrid Quantum-Classical Platform for Early Disease Detection', description: 'Research prototype for Smart India Hackathon 2026; Pandas and scikit-learn' }
  ]}
];

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function run() {
  const results = [];
  for (const s of students) {
    process.stdout.write(`\nChecking ${s.name} (@${s.githubUsername})...\n`);
    try {
      const result = await verifyGithub(s);
      results.push({ name: s.name, status: result.status, result });
      console.log(`  -> overall: ${result.status}`);
      if (result.reason) console.log(`     reason: ${result.reason}`);
      for (const p of result.projectChecks || []) {
        console.log(`     - ${p.projectTitle}: ${p.status} (${p.discoveryMethod || 'n/a'})${p.note ? ' — ' + p.note.slice(0, 100) : ''}`);
      }
    } catch (err) {
      results.push({ name: s.name, status: 'ERROR', error: err.message });
      console.log(`  -> ERROR: ${err.message}`);
    }
    await sleep(3000); // throttle to stay well under GitHub's commit-search rate limit
  }

  console.log('\n' + '='.repeat(80));
  console.log('SUMMARY');
  console.log('='.repeat(80));
  for (const r of results) {
    console.log(`${r.name.padEnd(25)} ${r.status}`);
  }
}

run().catch(err => {
  console.error('Batch test failed:', err);
  process.exit(1);
});