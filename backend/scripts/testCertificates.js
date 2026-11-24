import dotenv from 'dotenv';
dotenv.config();
import { verifyCertificates } from '../services/certificateService.js';

const testData = {
  name: 'Candidate Name',
  certifications: [
    { title: 'AWS Certified Cloud Practitioner', issuer: 'AWS', verifyUrl: 'https://www.credly.com/badges/xxxxxxxx' }
  ]
};

verifyCertificates(testData).then(r => console.log(JSON.stringify(r, null, 2)));