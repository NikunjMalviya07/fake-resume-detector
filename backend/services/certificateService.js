import axios from 'axios';
import * as cheerio from 'cheerio';

function normalizeText(value = '') {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function fuzzyContains(haystack, needle) {
  const h = normalizeText(haystack);
  const n = normalizeText(needle);
  if (!n) return false;
  if (h.includes(n)) return true;
  const needleTokens = n.split(' ').filter(t => t.length > 2);
  if (needleTokens.length === 0) return false;
  const matched = needleTokens.filter(t => h.includes(t));
  return matched.length / needleTokens.length >= 0.8;
}

function getErrorMessage(error) {
  return error.response?.data?.message || error.message || 'Unknown error';
}

// Credly badge pages embed a schema.org JSON-LD block with the recipient's
// name and badge name — far more reliable than scraping visible page text.
function extractCredlyData($) {
  const scripts = $('script[type="application/ld+json"]');
  for (let i = 0; i < scripts.length; i++) {
    try {
      const json = JSON.parse($(scripts[i]).html());
      if (json && (json.name || json.recipient)) return json;
    } catch {
      continue;
    }
  }
  return null;
}

async function verifyCertificate(cert) {
  // cert: { title, issuer, verifyUrl, candidateName }
  if (!cert?.verifyUrl) {
    return {
      title: cert?.title || 'Unknown certificate',
      issuer: cert?.issuer,
      status: 'uncertain',
      reason: 'No verification link provided on the resume for this certificate — cannot be automatically checked'
    };
  }

  try {
    const { data: html } = await axios.get(cert.verifyUrl, {
      timeout: 15000,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; FakeResumeDetector/1.0)' },
      maxRedirects: 5
    });
    const $ = cheerio.load(html);

    const isCredly = /credly\.com/i.test(cert.verifyUrl);
    if (isCredly) {
      const structured = extractCredlyData($);
      if (structured) {
        const nameMatch = cert.candidateName ? fuzzyContains(JSON.stringify(structured), cert.candidateName) : true;
        const titleMatch = cert.title ? fuzzyContains(structured.name || '', cert.title) : true;
        return {
          title: cert.title,
          issuer: cert.issuer,
          verifyUrl: cert.verifyUrl,
          status: nameMatch && titleMatch ? 'pass' : 'uncertain',
          confidence: 'high',
          note: `Credly badge page verified via structured data${!nameMatch ? ' — candidate name not confidently matched' : ''}${!titleMatch ? ' — badge title not confidently matched' : ''}`
        };
      }
    }

    const pageText = $('body').text();
    const nameMatch = cert.candidateName ? fuzzyContains(pageText, cert.candidateName) : null;
    const titleMatch = cert.title ? fuzzyContains(pageText, cert.title) : null;

    if (nameMatch === false || titleMatch === false) {
      return {
        title: cert.title,
        issuer: cert.issuer,
        verifyUrl: cert.verifyUrl,
        status: 'uncertain',
        confidence: 'low',
        note: 'Verification page loaded but did not clearly confirm the candidate name and/or certificate title — review manually'
      };
    }

    return {
      title: cert.title,
      issuer: cert.issuer,
      verifyUrl: cert.verifyUrl,
      status: 'pass',
      confidence: 'medium',
      note: 'Verification link loaded successfully and page content is consistent with the claimed certificate'
    };
  } catch (error) {
    return {
      title: cert.title,
      issuer: cert.issuer,
      verifyUrl: cert.verifyUrl,
      status: 'uncertain',
      reason: `Verification link could not be checked: ${getErrorMessage(error)}`
    };
  }
}

export async function verifyCertificates(structuredData) {
  const certs = structuredData?.certifications || [];
  if (certs.length === 0) {
    return { status: 'pass', reason: 'No certifications claimed on resume', certificateChecks: [] };
  }

  const certificateChecks = [];
  for (const cert of certs) {
    certificateChecks.push(await verifyCertificate({ ...cert, candidateName: structuredData.name }));
  }

  const passed = certificateChecks.filter(c => c.status === 'pass').length;
  const overallStatus = passed === certificateChecks.length ? 'pass' : passed > 0 ? 'partial' : 'uncertain';

  return { status: overallStatus, certificateChecks };
}