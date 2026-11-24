import 'dotenv/config';
import mongoose from 'mongoose';
import { verifyEducation, verifyStudentRecord } from '../services/educationService.js';
import { verifyGithub } from '../services/githubService.js';

// ONE final pass over all 18 real classmates' resumes, across every backend
// verification service, in a single terminal run. This is the last check
// before submission — not another round of one-person-at-a-time tuning.
const students = [
  { name: 'Madhav Raj', email: 'madhavr432@gmail.com', phone: '9264402334',
    college: 'Lakshmi Narain College of Technology (LNCT), Bhopal', degree: 'B.Tech',
    cgpa: 7.9, passingYear: 2029, githubUsername: 'madhavr432',
    skills: ['Python','C++','C','SQL','HTML','NumPy','pandas','FastAPI','PostgreSQL'],
    projects: [
      { title: 'Smart Presence — Attendance Management System', description: 'QR-based attendance sessions, registered-device verification' },
      { title: 'FastAPI Patient Management', description: 'Python REST API using FastAPI and Pydantic' },
      { title: 'Jarvis — Voice Assistant', description: 'Python voice assistant with speech recognition' },
      { title: 'CivicSync — Civic Challenge Platform', description: 'AI-assisted civic complaint categorization' }
    ]},
  { name: 'Manthan Nagrani', email: 'nagranimanthan@gmail.com', phone: '7000098973',
    college: 'Lakshmi Narain College of Technology (LNCT)', degree: 'B.Tech',
    cgpa: null, passingYear: 2029, githubUsername: 'ManthanN21',
    skills: ['Python','C++','HTML','CSS','MySQL'],
    projects: [
      { title: 'WeatherGPT — Weather Assistant Prototype', description: 'SIH 2026 project; FastAPI-based backend prototype' },
      { title: 'Local Lift — Small-Business Website Initiative', description: 'Portfolio and web-service concept' }
    ]},
  { name: 'Manvee Chouhan', email: 'manveechouhan2007@gmail.com', phone: '9425010552',
    college: 'Lakshmi Narain College of Technology (LNCT), Bhopal', degree: 'B.Tech',
    cgpa: 8.38, passingYear: 2029, githubUsername: 'manveechouhan2007-rgb',
    skills: ['HTML','CSS','JavaScript','MySQL'],
    projects: [{ title: 'Web Page and YouTube Page Clone', description: 'HTML, CSS' }]},
  { name: 'Mayank Yadav', email: 'mayanky4850@gmail.com', phone: '8319018869',
    college: 'Lakshmi Narain College of Technology, Bhopal', degree: 'B.Tech',
    cgpa: 6.00, passingYear: 2029, tenthPassingYear: 2022, twelfthPassingYear: 2025,
    githubUsername: 'mayanky4850-dotcom', skills: ['C','C++','Python'], projects: []},
  { name: 'Mohd Bashar', email: 'mohdbashar07860@gmail.com', phone: '+919565511180',
    college: 'Lakshmi Narain College of Technology (LNCT), Bhopal', degree: 'B.Tech',
    cgpa: 8.24, passingYear: 2029, twelfthPassingYear: 2024,
    githubUsername: 'mohd-bashar', skills: ['C++','Python'],
    projects: [{ title: 'Patient Record Management System', description: 'Python, FastAPI, JSON — CRUD operations with persistent storage' }]},
  { name: 'Moksh Chaturvedi', email: 'bikkuchaturvedi2004@gmail.com', phone: '+918109825270',
    college: 'Lakshmi Narain College of Technology (LNCT)', degree: 'B.Tech',
    cgpa: null, passingYear: 2029, githubUsername: 'DCLEGEND2026',
    skills: ['Python','FastAPI','OpenCV'], projects: []},
  { name: 'Mona Karale', email: 'monakarale21@gmail.com', phone: '9301514230',
    college: 'Lakshmi Narain College of Technology (LNCT), Bhopal', degree: 'B.Tech',
    cgpa: 9.05, passingYear: 2029, githubUsername: 'monakarale21',
    skills: ['C++','HTML','CSS','Node.js'],
    projects: [
      { title: 'Online Verification System for Weighing and Measuring Instruments', description: 'SIH project' },
      { title: 'Opportunity Builders', description: 'Platform concept for placement drives' },
      { title: 'Attendance Tracker', description: 'Web-based attendance tracking application' }
    ]},
  { name: 'Nandani', email: 'nandanikumari63703@gmail.com', phone: null,
    college: 'Lakshmi Narain College of Technology (LNCT), Bhopal', degree: 'B.Tech',
    cgpa: null, passingYear: 2029, tenthPassingYear: 2022, twelfthPassingYear: 2024,
    githubUsername: 'nandani63703', skills: ['C++','HTML','CSS'],
    projects: [
      { title: 'CAPIS: Climate-Aware Precision Irrigation System', description: 'College Hackathon, Team IMC' },
      { title: 'MAGI: Hybrid Quantum-Classical Model for Early Disease Detection', description: 'Smart India Hackathon (SIH)' }
    ]},
  { name: 'Nikunj Malviya', email: 'officialmalviya14@gmail.com', phone: '+918962155892',
    college: 'LNCT Bhopal, Madhya Pradesh', degree: 'B.Tech',
    cgpa: 8.52, passingYear: 2029, tenthPassingYear: 2023, twelfthPassingYear: 2025,
    githubUsername: 'NikunjMalviya07', skills: ['C++','JavaScript','HTML','CSS','Node.js','React.js','MongoDB'],
    projects: [
      { title: 'Nirikshak — Scan. Verify. Enforce', description: 'AI-powered inspection app for Legal Metrology officers' },
      { title: 'Smart Medicine Safety & Drug Interaction Assistant', description: 'AI-powered healthcare platform' },
      { title: 'Fake Resume Detector', description: 'Extracts resume data using OCR and verifies claims' }
    ]},
  { name: 'Ojashva Prateek Jadia', email: 'jadiaojashva@gmail.com', phone: '+916264390050',
    college: 'Lakshmi Narain College of Technology, Bhopal', degree: 'B.Tech',
    cgpa: null, passingYear: 2029, githubUsername: 'jadiaojashva-droid',
    skills: ['C','C++','Java','JavaScript','React'],
    projects: [
      { title: 'Portfolio Website', description: 'Responsive personal portfolio website' },
      { title: 'TransitIQ', description: 'SIH Prototype — public transportation monitoring' }
    ]},
  { name: 'Paarth Mukhiya', email: null, phone: '+919927039757',
    college: 'LNCT Bhopal', degree: 'B.Tech', cgpa: 8.00, passingYear: 2029,
    githubUsername: null, skills: ['Python','C++','Lua','Rust','JavaScript','CSS'],
    projects: [
      { title: 'CAPIS: Climate Adaptive Precision Irrigation System', description: '' },
      { title: 'MAGI: A Hybrid quantum machine learning platform for early disease detection', description: '' },
      { title: 'EVA: A hand tracking teleoperation glove wired to a 3D hand model in blender', description: '' }
    ]},
  { name: 'Palak Nayak', email: 'palaknayak9770@gmail.com', phone: null,
    college: 'Lakshmi Narain College of Technology (LNCT), Bhopal', degree: 'B.Tech',
    cgpa: 8.3, passingYear: null, githubUsername: null,
    skills: ['Java','C++','JavaScript','HTML5','CSS3'],
    projects: [
      { title: 'Library Management System', description: 'HTML, CSS, JavaScript' },
      { title: 'Netflix Homepage Clone', description: 'HTML, CSS' }
    ]},
  { name: 'Paridhi Vaidya', email: '2024paridhi@gmail.com', phone: '9755076340',
    college: 'LNCT Group of Colleges, Bhopal', degree: 'B.Tech', cgpa: 8.62, passingYear: 2029,
    githubUsername: 'paridhi-vaidya', skills: ['C++','Python','HTML','CSS','MySQL'],
    projects: [
      { title: 'Hospital Management System', description: 'Backend APIs for managing patient and doctor records' },
      { title: 'Campus Connect - College Event Portal', description: 'Portal to organize college events' }
    ]},
  { name: 'Parth Nayak', email: 'parthnayak207@gmail.com', phone: '+919424095835',
    college: 'Lakshmi Narain College of Technology (LNCT), Bhopal', degree: 'B.Tech',
    cgpa: 7.95, passingYear: 2029, githubUsername: 'R4ZEROMAN',
    skills: ['C','C++','Java','Python','Flask','FastAPI','SQLite'],
    projects: [
      { title: 'CAPIS – Crop & Agricultural Pump Intelligence System', description: 'Backend components using Python, Flask, and SQLite' },
      { title: 'Hybrid Quantum Machine Learning for Disease Detection', description: 'Built the classical ML and data preprocessing stages of a hybrid quantum-classical pipeline. Explored benchmarking of XGBoost against a simulated Variational Quantum Classifier (VQC).' },
      { title: 'Self-Hosted Cloud and Web Infrastructure', description: 'Deployed Nextcloud using Docker Compose' }
    ]},
  { name: 'Parth Soni', email: 'parthsoniaaa@gmail.com', phone: '+919424443955',
    college: 'Lakshmi Narain College of Technology, Bhopal (affiliated to RGPV)', degree: 'B.Tech',
    cgpa: 7.7, passingYear: 2029, githubUsername: 'crypt720',
    skills: ['C','Python','JavaScript','HTML','CSS','React'],
    projects: [
      { title: 'SOHO Network Design & Documentation', description: '3-department SOHO network', githubUrl: 'https://github.com/Crypt720/soho-network-packet-tracer' },
      { title: 'cococracker — CTF Password Bruteforcer', description: 'Python password-cracking tool for CTF challenges', githubUrl: 'https://github.com/Crypt720/cococracker' },
      { title: 'PlugBook — EV Charging Station Booking Platform', description: 'Team Project — HTML, CSS, JavaScript' }
    ]},
  { name: 'Poorvi Agrawal', email: 'Poorviagrawal2006@gmail.com', phone: '9425630122',
    college: 'LNCT Group of Colleges, Bhopal', degree: 'B.Tech', cgpa: 9.05, passingYear: 2029,
    tenthPassingYear: 2023, githubUsername: 'poorviagrawal04', skills: ['C','C++','Python'],
    projects: [{ title: 'Smart India Hackathon (SIH) 2026 – Team Project', description: 'Problem Statement-SIH26139', githubUrl: 'https://github.com/Discos1ty/MAGI' }]},
  { name: 'Prabhat Kushwaha', email: 'prabhatwdn2005@gmail.com', phone: '+916264934785',
    college: 'Lakshmi Narayan College of Technology (LNCT), Bhopal', degree: 'B.Tech',
    cgpa: 8.24, passingYear: 2029, tenthPassingYear: 2021, twelfthPassingYear: 2023,
    githubUsername: 'prabhat-Git01', skills: ['C++','Python','JavaScript','React','Node.js','FastAPI','MongoDB'],
    projects: [
      { title: 'BhoomiVeda — AI-Powered Smart Farming Platform', description: 'JavaScript, Tailwind CSS, Gemini API' },
      { title: 'MAGI — Hybrid Quantum-Classical Platform for Early Disease Detection', description: 'Research prototype for Smart India Hackathon 2026; Pandas and scikit-learn' }
    ]},
  { name: 'Prakruti Dongre', email: 'prakrutidongre@gmail.com', phone: '7828011375',
    college: 'LNCT, Bhopal', degree: 'B.Tech', cgpa: null, passingYear: 2029,
    githubUsername: null, skills: ['C++','JavaScript','HTML','CSS','Node.js'],
    projects: [
      { title: 'FormSaathi AI Web Project', description: 'Web-based assistant that guides users through government forms' },
      { title: 'MedReach AI-Powered Healthcare Project', description: 'Emergency healthcare connectivity platform' },
      { title: 'Crop Management System Academic Project', description: 'Academic project focused on managing crop-related information' }
    ]}
];

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB.\n');

  const rows = [];

  for (const s of students) {
    process.stdout.write(`--- ${s.name} ---\n`);

    const edu = await verifyEducation(s).catch(e => ({ status: 'ERROR', reason: e.message }));
    const rec = await verifyStudentRecord(s).catch(e => ({ status: 'ERROR', reason: e.message }));
    let gh = { status: 'no-username' };
    if (s.githubUsername) {
      gh = await verifyGithub(s).catch(e => ({ status: 'ERROR', reason: e.message }));
      await sleep(3000); // stay under GitHub's commit-search rate limit
    }

    console.log(`  education:     ${edu.status}${edu.reason ? ' — ' + edu.reason : ''}`);
    console.log(`  studentRecord: ${rec.status}${rec.reason ? ' — ' + rec.reason : ''}`);
    console.log(`  github:        ${gh.status}${gh.reason ? ' — ' + gh.reason : ''}`);
    if (gh.projectChecks?.length) {
      for (const p of gh.projectChecks) {
        console.log(`     · ${p.projectTitle}: ${p.status} (${p.discoveryMethod || 'n/a'})`);
      }
    }
    console.log('');

    rows.push({ name: s.name, edu: edu.status, rec: rec.status, gh: gh.status });
  }

  console.log('='.repeat(90));
  console.log('FINAL SUMMARY');
  console.log('='.repeat(90));
  for (const r of rows) {
    console.log(`${r.name.padEnd(24)} edu:${String(r.edu).padEnd(16)} record:${String(r.rec).padEnd(16)} github:${r.gh}`);
  }

  await mongoose.disconnect();
}

run().catch(err => {
  console.error('Final check failed:', err);
  process.exit(1);
});