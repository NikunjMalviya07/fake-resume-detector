import dotenv from 'dotenv';
dotenv.config();
import { verifyEducation, verifyStudentRecord } from '../services/educationService.js';
import { verifyGithub } from '../services/githubService.js';

// Full structuredData for all 18 real classmates' resumes, built directly
// from their actual resume text (same extraction already used to build
// seedStudents.js). This is a permanent regression fixture: run this any
// time githubService.js or educationService.js changes, and compare the
// output against the "expected" column below instead of re-testing one
// person at a time and hoping nothing else broke.
const testStudents = [
  {
    expectedStudentRecord: 'pass',
    data: {
      name: 'Madhav Raj', email: 'madhavr432@gmail.com', phone: '9264402334',
      college: 'Lakshmi Narain College of Technology (LNCT), Bhopal', degree: 'B.Tech',
      cgpa: 7.9, passingYear: 2029,
      skills: ['Python', 'C++', 'C', 'SQL', 'HTML', 'NumPy', 'pandas', 'FastAPI', 'PostgreSQL', 'Git', 'GitHub'],
      githubUsername: 'madhavr432',
      projects: [
        { title: 'Smart Presence — Attendance Management System', description: 'QR-based attendance sessions, registered-device verification, native biometric authentication, BLE proximity checks' },
        { title: 'FastAPI Patient Management', description: 'Python REST API using FastAPI and Pydantic to model patient records' },
        { title: 'Jarvis — Voice Assistant', description: 'Python voice assistant with speech recognition and text-to-speech' },
        { title: 'CivicSync — Civic Challenge Platform', description: 'AI-assisted civic complaint categorization and prioritization' }
      ]
    }
  },
  {
    expectedStudentRecord: 'mismatch (graduationYear manipulated: resume 2029, DB 2026)',
    data: {
      name: 'Manthan Nagrani', email: 'nagranimanthan@gmail.com', phone: '7000098973',
      college: 'Lakshmi Narain College of Technology (LNCT)', degree: 'B.Tech',
      cgpa: null, passingYear: 2029,
      skills: ['Python', 'C++', 'HTML', 'CSS', 'MySQL', 'Git', 'GitHub'],
      githubUsername: 'ManthanN21',
      projects: [
        { title: 'WeatherGPT — Weather Assistant Prototype', description: 'SIH 2026 project; FastAPI-based backend prototype with weather endpoints' },
        { title: 'Local Lift — Small-Business Website Initiative', description: 'Portfolio and web-service concept for local small businesses' }
      ]
    }
  },
  {
    expectedStudentRecord: 'mismatch INVISIBLE TO CURRENT CHECKS (12th% manipulated, but % is never compared)',
    data: {
      name: 'Manvee Chouhan', email: 'manveechouhan2007@gmail.com', phone: '9425010552',
      college: 'Lakshmi Narain College of Technology (LNCT), Bhopal', degree: 'B.Tech',
      cgpa: 8.38, passingYear: 2029,
      skills: ['HTML', 'CSS', 'JavaScript', 'MySQL', 'SQL'],
      githubUsername: 'manveechouhan2007-rgb',
      projects: [
        { title: 'Web Page and YouTube Page Clone', description: 'HTML, CSS' }
      ]
    }
  },
  {
    expectedStudentRecord: 'mismatch (college manipulated: resume LNCT, DB Sagar Institute)',
    data: {
      name: 'Mayank Yadav', email: 'mayanky4850@gmail.com', phone: '8319018869',
      college: 'Lakshmi Narain College of Technology, Bhopal', degree: 'B.Tech',
      cgpa: 6.00, passingYear: 2029, tenthPassingYear: 2022, twelfthPassingYear: 2025,
      skills: ['C', 'C++', 'Python', 'Git', 'GitHub'],
      githubUsername: 'mayanky4850-dotcom',
      projects: []
    }
  },
  {
    expectedStudentRecord: 'mismatch (CGPA manipulated: resume 8.24, DB 5.42)',
    data: {
      name: 'Mohd Bashar', email: 'mohdbashar07860@gmail.com', phone: '+919565511180',
      college: 'Lakshmi Narain College of Technology (LNCT), Bhopal', degree: 'B.Tech',
      cgpa: 8.24, passingYear: 2029, twelfthPassingYear: 2024,
      skills: ['C++', 'Python', 'Git', 'GitHub'],
      githubUsername: 'mohd-bashar',
      projects: [
        { title: 'Patient Record Management System', description: 'Python, FastAPI, JSON — CRUD operations with persistent storage' }
      ]
    }
  },
  {
    expectedStudentRecord: 'pass',
    data: {
      name: 'Moksh Chaturvedi', email: 'bikkuchaturvedi2004@gmail.com', phone: '+918109825270',
      college: 'Lakshmi Narain College of Technology (LNCT)', degree: 'B.Tech',
      cgpa: null, passingYear: 2029,
      skills: ['Python', 'FastAPI', 'OpenCV', 'Ghidra', 'Git', 'GitHub'],
      githubUsername: 'DCLEGEND2026',
      projects: []
    }
  },
  {
    expectedStudentRecord: 'pass',
    data: {
      name: 'Mona Karale', email: 'monakarale21@gmail.com', phone: '9301514230',
      college: 'Lakshmi Narain College of Technology (LNCT), Bhopal', degree: 'B.Tech',
      cgpa: 9.05, passingYear: 2029,
      skills: ['C++', 'HTML', 'CSS', 'Node.js', 'Express.js'],
      githubUsername: 'monakarale21',
      projects: [
        { title: 'Online Verification System for Weighing and Measuring Instruments', description: 'SIH project focused on ensuring accuracy and reliability' },
        { title: 'Opportunity Builders', description: 'Platform concept to help users stay updated on placement drives' },
        { title: 'Attendance Tracker', description: 'Web-based application to track overall and subject-wise attendance' }
      ]
    }
  },
  {
    expectedStudentRecord: 'pass',
    data: {
      name: 'Nandani', email: 'nandanikumari63703@gmail.com', phone: null,
      college: 'Lakshmi Narain College of Technology (LNCT), Bhopal', degree: 'B.Tech',
      cgpa: null, passingYear: 2029, tenthPassingYear: 2022, twelfthPassingYear: 2024,
      skills: ['C++', 'HTML', 'CSS'],
      githubUsername: 'nandani63703',
      projects: [
        { title: 'CAPIS: Climate-Aware Precision Irrigation System', description: 'College Hackathon, Team IMC — frontend pages in HTML and CSS' },
        { title: 'MAGI: Hybrid Quantum-Classical Model for Early Disease Detection', description: 'Smart India Hackathon (SIH) — hybrid quantum-classical model for early detection of diseases' }
      ]
    }
  },
  {
    expectedStudentRecord: 'mismatch INVISIBLE TO CURRENT CHECKS (10th% manipulated, but % is never compared)',
    data: {
      name: 'Nikunj Malviya', email: 'officialmalviya14@gmail.com', phone: '+918962155892',
      college: 'LNCT Bhopal, Madhya Pradesh', degree: 'B.Tech',
      cgpa: 8.52, passingYear: 2029, tenthPassingYear: 2023, twelfthPassingYear: 2025,
      skills: ['C++', 'JavaScript', 'HTML', 'CSS', 'Node.js', 'Express.js', 'React.js', 'MongoDB'],
      githubUsername: 'NikunjMalviya07',
      projects: [
        { title: 'Nirikshak — Scan. Verify. Enforce', description: 'AI-powered inspection app for Legal Metrology officers' },
        { title: 'Smart Medicine Safety & Drug Interaction Assistant', description: 'AI-powered healthcare platform' },
        { title: 'Fake Resume Detector', description: 'Extracts resume data using OCR and verifies education, email and GitHub claims' }
      ]
    }
  },
  {
    expectedStudentRecord: 'pass',
    data: {
      name: 'Ojashva Prateek Jadia', email: 'jadiaojashva@gmail.com', phone: '+916264390050',
      college: 'Lakshmi Narain College of Technology, Bhopal', degree: 'B.Tech',
      cgpa: null, passingYear: 2029,
      skills: ['C', 'C++', 'Java', 'JavaScript', 'HTML', 'CSS', 'React'],
      githubUsername: 'jadiaojashva-droid',
      projects: [
        { title: 'Portfolio Website', description: 'Responsive personal portfolio website using HTML, CSS, and JavaScript' },
        { title: 'TransitIQ', description: 'SIH Prototype — public transportation monitoring prototype' }
      ]
    }
  },
  {
    expectedStudentRecord: 'pass',
    data: {
      name: 'Paarth Mukhiya', email: null, phone: '+919927039757',
      college: 'LNCT Bhopal', degree: 'B.Tech',
      cgpa: 8.00, passingYear: 2029,
      skills: ['Python', 'C++', 'Lua', 'Rust', 'JavaScript', 'CSS'],
      githubUsername: null,
      projects: [
        { title: 'CAPIS: Climate Adaptive Precision Irrigation System', description: '' },
        { title: 'MAGI: A Hybrid quantum machine learning platform for early disease detection', description: '' },
        { title: 'EVA: A hand tracking teleoperation glove wired to a 3D hand model in blender', description: '' }
      ]
    }
  },
  {
    expectedStudentRecord: 'not_recognized (no DB record exists at all — identity fraud test case)',
    data: {
      name: 'Palak Nayak', email: 'palaknayak9770@gmail.com', phone: null,
      college: 'Lakshmi Narain College of Technology (LNCT), Bhopal', degree: 'B.Tech',
      cgpa: 8.3, passingYear: null,
      skills: ['Java', 'C++', 'JavaScript', 'HTML5', 'CSS3'],
      githubUsername: null,
      projects: [
        { title: 'Library Management System', description: 'HTML, CSS, JavaScript' },
        { title: 'Netflix Homepage Clone', description: 'HTML, CSS' }
      ]
    }
  },
  {
    expectedStudentRecord: 'pass',
    data: {
      name: 'Paridhi Vaidya', email: '2024paridhi@gmail.com', phone: '9755076340',
      college: 'LNCT Group of Colleges, Bhopal', degree: 'B.Tech',
      cgpa: 8.62, passingYear: 2029,
      skills: ['C++', 'Python', 'HTML', 'CSS', 'JavaScript', 'MySQL', 'SQL'],
      githubUsername: 'paridhi-vaidya',
      projects: [
        { title: 'Hospital Management System', description: 'Backend APIs for managing patient and doctor records, REST APIs, SQL' },
        { title: 'Campus Connect - College Event Portal', description: 'Portal to organize college events and manage student participation' }
      ]
    }
  },
  {
    expectedStudentRecord: 'pass',
    data: {
      name: 'Parth Nayak', email: 'parthnayak207@gmail.com', phone: '+919424095835',
      college: 'Lakshmi Narain College of Technology (LNCT), Bhopal', degree: 'B.Tech',
      cgpa: 7.95, passingYear: 2029,
      skills: ['C', 'C++', 'Java', 'Python', 'Flask', 'FastAPI', 'SQLite', 'PostgreSQL', 'Docker', 'Git', 'GitHub'],
      githubUsername: 'R4ZEROMAN',
      projects: [
        { title: 'CAPIS – Crop & Agricultural Pump Intelligence System', description: 'Developed backend components using Python, Flask, and SQLite' },
        { title: 'Hybrid Quantum Machine Learning for Disease Detection', description: 'Built the classical ML and data preprocessing stages of a hybrid quantum-classical pipeline. Explored benchmarking of XGBoost against a simulated Variational Quantum Classifier (VQC).' },
        { title: 'Self-Hosted Cloud and Web Infrastructure', description: 'Deployed Nextcloud and supporting services on Ubuntu Server using Docker Compose' }
      ]
    }
  },
  {
    expectedStudentRecord: 'mismatch (CGPA manipulated: resume 7.7, DB 4.3)',
    data: {
      name: 'Parth Soni', email: 'parthsoniaaa@gmail.com', phone: '+919424443955',
      college: 'Lakshmi Narain College of Technology, Bhopal (affiliated to RGPV)', degree: 'B.Tech',
      cgpa: 7.7, passingYear: 2029,
      skills: ['C', 'Python', 'JavaScript', 'HTML', 'CSS', 'Bash', 'PowerShell', 'SQL', 'React', 'Tailwind CSS'],
      githubUsername: 'crypt720',
      projects: [
        { title: 'SOHO Network Design & Documentation', description: 'Cisco Packet Tracer — 3-department small office/home office network', githubUrl: 'https://github.com/Crypt720/soho-network-packet-tracer' },
        { title: 'cococracker — CTF Password Bruteforcer', description: 'Python password-cracking tool for CTF challenges', githubUrl: 'https://github.com/Crypt720/cococracker' },
        { title: 'PlugBook — EV Charging Station Booking Platform', description: 'Team Project — HTML, CSS, JavaScript' }
      ]
    }
  },
  {
    expectedStudentRecord: 'mismatch (CGPA manipulated: resume 9.05, DB 6.50)',
    data: {
      name: 'Poorvi Agrawal', email: 'Poorviagrawal2006@gmail.com', phone: '9425630122',
      college: 'LNCT Group of Colleges, Bhopal', degree: 'B.Tech',
      cgpa: 9.05, passingYear: 2029, tenthPassingYear: 2023,
      skills: ['C', 'C++', 'Python', 'Git', 'GitHub'],
      githubUsername: 'poorviagrawal04',
      projects: [
        { title: 'Smart India Hackathon (SIH) 2026 – Team Project', description: 'Problem Statement-SIH26139 — contributed to backend-related tasks', githubUrl: 'https://github.com/Discos1ty/MAGI' }
      ]
    }
  },
  {
    expectedStudentRecord: 'pass',
    data: {
      name: 'Prabhat Kushwaha', email: 'prabhatwdn2005@gmail.com', phone: '+916264934785',
      college: 'Lakshmi Narayan College of Technology (LNCT), Bhopal', degree: 'B.Tech',
      cgpa: 8.24, passingYear: 2029, tenthPassingYear: 2021, twelfthPassingYear: 2023,
      skills: ['C++', 'Python', 'JavaScript', 'HTML', 'CSS', 'React', 'Tailwind CSS', 'Node.js', 'Express.js', 'FastAPI', 'MongoDB', 'Mongoose', 'SQLite', 'Git', 'GitHub'],
      githubUsername: 'prabhat-Git01',
      projects: [
        { title: 'BhoomiVeda — AI-Powered Smart Farming Platform', description: 'JavaScript, Tailwind CSS, Gemini API — farmer-facing frontend pages' },
        { title: 'MAGI — Hybrid Quantum-Classical Platform for Early Disease Detection', description: 'Research prototype for Smart India Hackathon 2026; built the data-processing pipeline using Pandas and scikit-learn' }
      ]
    }
  },
  {
    expectedStudentRecord: 'pass',
    data: {
      name: 'Prakruti Dongre', email: 'prakrutidongre@gmail.com', phone: '7828011375',
      college: 'LNCT, Bhopal', degree: 'B.Tech',
      cgpa: null, passingYear: 2029,
      skills: ['C++', 'JavaScript', 'HTML', 'CSS', 'Node.js', 'Express.js'],
      githubUsername: null,
      projects: [
        { title: 'FormSaathi AI Web Project', description: 'Web-based assistant that guides users through government forms' },
        { title: 'MedReach AI-Powered Healthcare Project', description: 'Emergency healthcare connectivity platform' },
        { title: 'Crop Management System Academic Project', description: 'Academic project focused on managing crop-related information' }
      ]
    }
  }
];

function fmt(status) {
  return (status || '—').toUpperCase().padEnd(16);
}

async function run() {
  const results = [];

  for (const { data, expectedStudentRecord } of testStudents) {
    process.stdout.write(`Checking ${data.name}...\n`);
    const [edu, rec, gh] = await Promise.all([
      verifyEducation(data).catch(e => ({ status: 'ERROR', reason: e.message })),
      verifyStudentRecord(data).catch(e => ({ status: 'ERROR', reason: e.message })),
      data.githubUsername ? verifyGithub(data).catch(e => ({ status: 'ERROR', reason: e.message })) : Promise.resolve({ status: 'no-username' })
    ]);
    results.push({ name: data.name, edu: edu.status, rec: rec.status, gh: gh.status, expectedStudentRecord, recDetail: rec });
  }

  console.log('\n' + '='.repeat(100));
  console.log('SUMMARY — rerun this after any educationService.js / githubService.js change');
  console.log('='.repeat(100));
  for (const r of results) {
    console.log(`${r.name.padEnd(22)} edu:${fmt(r.edu)} record:${fmt(r.rec)} github:${fmt(r.gh)}`);
    console.log(`   expected: ${r.expectedStudentRecord}`);
  }
}

run().catch(err => {
  console.error('Batch test failed:', err);
  process.exit(1);
});