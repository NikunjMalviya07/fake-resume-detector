import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Student from '../model/Student.js';

dotenv.config();

// Real-class dataset, built from 17 actual classmates' resumes. 9 are
// accurate (should VERIFY/PASS). 8 have one deliberately falsified field
// each (should trigger a mismatch) to test that verifyStudentRecord
// actually catches fraud rather than always passing. Palak Nayak is
// intentionally left OUT of this collection entirely — her resume should
// come back "no matching candidate record found".
//
// MANIPULATED RECORDS (for your own reference while testing — not stored):
//   Mohd Bashar       -> cgpa 5.42 (resume claims 8.24)
//   Manthan Nagrani    -> graduationYear 2026 (resume implies 2029)
//   Nikunj Malviya      -> tenthPercentage 68 (resume claims 91.8)
//   Parth Soni          -> cgpa 4.3 (resume claims 7.7)
//   Mayank Yadav        -> college "Sagar Institute of Research & Technology, Bhopal" (resume: LNCT)
//   Manvee Chouhan      -> twelfthPercentage 61.2 (resume claims 86.8)
//   Poorvi Agrawal      -> cgpa 6.50 (resume claims 9.05)
//   Palak Nayak         -> no record at all (identity/enrollment fraud)
const students = [
  {
    name: 'Moksh Chaturvedi',
    college: 'Lakshmi Narain College of Technology (LNCT)',
    degree: 'B.Tech',
    cgpa: 7.8,
    graduationYear: 2029,
    tenthPercentage: 85,
    tenthPassingYear: 2023,
    tenthSchool: 'Not specified on resume',
    twelfthPercentage: 80,
    twelfthPassingYear: 2025,
    twelfthSchool: 'Not specified on resume'
  },
  {
    name: 'Prabhat Kushwaha',
    college: 'Lakshmi Narayan College of Technology (LNCT), Bhopal',
    degree: 'B.Tech',
    cgpa: 8.24,
    graduationYear: 2029,
    tenthPercentage: 86.8,
    tenthPassingYear: 2021,
    tenthSchool: 'DAV Public School, Waidhan, Singrauli',
    twelfthPercentage: 86,
    twelfthPassingYear: 2023,
    twelfthSchool: 'DAV Public School, Dudichua, Singrauli'
  },
  {
    name: 'Paarth Mukhiya',
    college: 'LNCT Bhopal',
    degree: 'B.Tech',
    cgpa: 8.00,
    graduationYear: 2029,
    tenthPercentage: 93.4,
    tenthPassingYear: 2024,
    tenthSchool: 'SMPS, Udaipur',
    twelfthPercentage: 87.2,
    twelfthPassingYear: 2025,
    twelfthSchool: 'MDS Public School, Udaipur'
  },
  {
    name: 'Prakruti Dongre',
    college: 'LNCT, Bhopal',
    degree: 'B.Tech',
    cgpa: 7.5,
    graduationYear: 2029,
    tenthPercentage: 82,
    tenthPassingYear: 2023,
    tenthSchool: 'Not specified on resume',
    twelfthPercentage: 78,
    twelfthPassingYear: 2025,
    twelfthSchool: 'Not specified on resume'
  },
  {
    name: 'Nandani',
    college: 'Lakshmi Narain College of Technology (LNCT), Bhopal',
    degree: 'B.Tech',
    cgpa: 7.0,
    graduationYear: 2029,
    tenthPercentage: 90.6,
    tenthPassingYear: 2022,
    tenthSchool: 'DAV Public School, BSEB Colony, Patna',
    twelfthPercentage: 81.8,
    twelfthPassingYear: 2024,
    twelfthSchool: 'DAV Public School, BSEB Colony, Patna'
  },
  {
    name: 'Paridhi Vaidya',
    college: 'LNCT Group of Colleges, Bhopal',
    degree: 'B.Tech',
    cgpa: 8.62,
    graduationYear: 2029,
    tenthPercentage: 88,
    tenthPassingYear: 2023,
    tenthSchool: 'Not specified on resume',
    twelfthPercentage: 84.2,
    twelfthPassingYear: 2025,
    twelfthSchool: 'Not specified on resume'
  },
  {
    name: 'Parth Nayak',
    college: 'Lakshmi Narain College of Technology (LNCT), Bhopal',
    degree: 'B.Tech',
    cgpa: 7.95,
    graduationYear: 2029,
    tenthPercentage: 78.4,
    tenthPassingYear: 2023,
    tenthSchool: 'Nalanda Public School, Jabalpur',
    twelfthPercentage: 76.2,
    twelfthPassingYear: 2025,
    twelfthSchool: 'CMC Senior Secondary School, Jabalpur'
  },
  {
    name: 'Ojashva Prateek Jadia',
    college: 'Lakshmi Narain College of Technology, Bhopal',
    degree: 'B.Tech',
    cgpa: 7.2,
    graduationYear: 2029,
    tenthPercentage: 80,
    tenthPassingYear: 2023,
    tenthSchool: 'Not specified on resume',
    twelfthPercentage: 78,
    twelfthPassingYear: 2025,
    twelfthSchool: 'Not specified on resume'
  },
  {
    name: 'Mona Karale',
    college: 'Lakshmi Narain College of Technology (LNCT), Bhopal',
    degree: 'B.Tech',
    cgpa: 9.05,
    graduationYear: 2029,
    tenthPercentage: 91,
    tenthPassingYear: 2023,
    tenthSchool: 'Ram Shanti Vidya Mandir, Pandhurna',
    twelfthPercentage: 87.20,
    twelfthPassingYear: 2025,
    twelfthSchool: 'City School of Educational Institute, Pandhurna'
  },
  {
    name: 'Madhav Raj',
    college: 'Lakshmi Narain College of Technology (LNCT), Bhopal',
    degree: 'B.Tech',
    cgpa: 7.9,
    graduationYear: 2029,
    tenthPercentage: 80,
    tenthPassingYear: 2023,
    tenthSchool: 'Not specified on resume',
    twelfthPercentage: 78,
    twelfthPassingYear: 2025,
    twelfthSchool: 'Not specified on resume'
  },

  // ---- Deliberately manipulated records below (8) ----
  {
    name: 'Mohd Bashar',
    college: 'Lakshmi Narain College of Technology (LNCT), Bhopal',
    degree: 'B.Tech',
    cgpa: 5.42, // MANIPULATED — resume claims 8.24
    graduationYear: 2029,
    tenthPercentage: 80,
    tenthPassingYear: 2022,
    tenthSchool: 'Kendriya Vidyalaya New Cantt, Prayagraj',
    twelfthPercentage: 84.6,
    twelfthPassingYear: 2024,
    twelfthSchool: 'Kendriya Vidyalaya New Cantt, Prayagraj'
  },
  {
    name: 'Manthan Nagrani',
    college: 'Lakshmi Narain College of Technology (LNCT)',
    degree: 'B.Tech',
    cgpa: 7.0,
    graduationYear: 2026, // MANIPULATED — resume implies 2029
    tenthPercentage: 80,
    tenthPassingYear: 2023,
    tenthSchool: 'Not specified on resume',
    twelfthPercentage: 78,
    twelfthPassingYear: 2025,
    twelfthSchool: 'Not specified on resume'
  },
  {
    name: 'Nikunj Malviya',
    college: 'LNCT Bhopal, Madhya Pradesh',
    degree: 'B.Tech',
    cgpa: 8.52,
    graduationYear: 2029,
    tenthPercentage: 68, // MANIPULATED — resume claims 91.8
    tenthPassingYear: 2023,
    tenthSchool: 'R.D Convent School',
    twelfthPercentage: 87.6,
    twelfthPassingYear: 2025,
    twelfthSchool: 'R.D Convent School'
  },
  {
    name: 'Parth Soni',
    college: 'Lakshmi Narain College of Technology, Bhopal (RGPV)',
    degree: 'B.Tech',
    cgpa: 4.3, // MANIPULATED — resume claims 7.7
    graduationYear: 2029,
    tenthPercentage: 80,
    tenthPassingYear: 2023,
    tenthSchool: 'Not specified on resume',
    twelfthPercentage: 78,
    twelfthPassingYear: 2025,
    twelfthSchool: 'Not specified on resume'
  },
  {
    name: 'Mayank Yadav',
    college: 'Sagar Institute of Research & Technology, Bhopal', // MANIPULATED — resume: LNCT
    degree: 'B.Tech',
    cgpa: 6.00,
    graduationYear: 2029,
    tenthPercentage: 65.6,
    tenthPassingYear: 2022,
    tenthSchool: 'St. Montfort School',
    twelfthPercentage: 60.6,
    twelfthPassingYear: 2025,
    twelfthSchool: 'Dynamic Public School'
  },
  {
    name: 'Manvee Chouhan',
    college: 'Lakshmi Narain College of Technology (LNCT), Bhopal',
    degree: 'B.Tech',
    cgpa: 8.38,
    graduationYear: 2029,
    tenthPercentage: 94.6,
    tenthPassingYear: 2023,
    tenthSchool: 'Navnidh Hassomal Lakhani Public School, Bairagarh, Bhopal',
    twelfthPercentage: 61.2, // MANIPULATED — resume claims 86.8
    twelfthPassingYear: 2025,
    twelfthSchool: 'Navnidh Hassomal Lakhani Public School, Bairagarh, Bhopal'
  },
  {
    name: 'Poorvi Agrawal',
    college: 'LNCT Group of Colleges, Bhopal',
    degree: 'B.Tech',
    cgpa: 6.50, // MANIPULATED — resume claims 9.05
    graduationYear: 2029,
    tenthPercentage: 95,
    tenthPassingYear: 2023,
    tenthSchool: "St. Joseph's Convent Girls Senior Secondary School, Jabalpur",
    twelfthPercentage: 80,
    twelfthPassingYear: 2025,
    twelfthSchool: 'APN School, Jabalpur'
  }
  // Palak Nayak intentionally omitted — no official record exists for her.
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB for student seeding');

  await Student.deleteMany({});
  await Student.insertMany(students);

  console.log('\nSeeded student records (keep this for your own reference/report):\n');
  console.table(students.map(r => ({
    name: r.name, college: r.college, cgpa: r.cgpa, gradYear: r.graduationYear,
    '10th%': r.tenthPercentage, '10thYear': r.tenthPassingYear,
    '12th%': r.twelfthPercentage, '12thYear': r.twelfthPassingYear
  })));

  await mongoose.disconnect();
  console.log('\nDone. Connection closed.');
}

seed().catch(err => {
  console.error('Seeding failed:', err);
  process.exit(1);
});