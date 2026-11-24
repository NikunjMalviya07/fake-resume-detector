import dotenv from 'dotenv';
dotenv.config();
import { verifyCompetitiveProgramming } from '../services/competitiveProgrammingService.js';

const testData = {
  competitiveProgramming: {
    leetcode: { username: 'officialmalviya14', claimedSolvedCount: 3 }
  }
};

verifyCompetitiveProgramming(testData).then(r => console.log(JSON.stringify(r, null, 2)));