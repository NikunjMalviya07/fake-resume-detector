import dotenv from 'dotenv';
dotenv.config();

import { verifyGithub } from '../services/githubService.js';

// Edit this object to match whatever you want to test —
// this is exactly the shape `structuredData` normally has after Gemini extraction.
const testData = {
  githubUsername: 'madhavr432',
  skills: ['Python', 'C++', 'C', 'SQL', 'HTML', 'NumPy', 'pandas', 'FastAPI', 'PostgreSQL', 'Git', 'GitHub', 'JavaScript'],
  projects: [
    {
      title: 'Smart Presence — Attendance Management System',
      description: 'Designed around QR-based attendance sessions, registered-device verification, native biometric authentication, and BLE proximity checks, with backend validation to help prevent proxy attendance.',
      githubUrl: null
    },
    {
      title: 'FastAPI Patient Management',
      description: 'Built a Python REST API using FastAPI and Pydantic to model patient records, including patient ID, name, city, age, gender, height, and weight, with a computed BMI value.',
      githubUrl: null
    },
    {
      title: 'Jarvis — Voice Assistant',
      description: 'Developed a Python voice assistant with speech recognition and text-to-speech. Features include web/YouTube searches, opening websites, Wikipedia summaries, screenshots, YouTube controls, and Hindi translation.',
      githubUrl: null
    },
    {
      title: 'CivicSync — Civic Challenge Platform',
      description: 'Contributed to backend design for a platform concept that uses AI-assisted civic complaint categorization and prioritization, and matches challenges with relevant expertise.',
      githubUrl: null
    }
  ]
};

async function run() {
  console.log('Running verifyGithub() with test data...\n');
  const result = await verifyGithub(testData);
  console.log(JSON.stringify(result, null, 2));
}

run().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});