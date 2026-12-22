export function calculateLeadScore(
  company: string,
  industry: string,
  email: string,
  budgetRange: string,
  timeline: string
): number {
  let score = 0;

  // 1. Budget Range Scoring
  const budget = budgetRange.toLowerCase();
  if (budget.includes('50k+') || budget.includes('250k') || budget.includes('enterprise')) {
    score += 45;
  } else if (budget.includes('25k') || budget.includes('100k') || budget.includes('50k')) {
    score += 35;
  } else if (budget.includes('10k') || budget.includes('25k')) {
    score += 25;
  } else if (budget.includes('5k') || budget.includes('10k')) {
    score += 15;
  } else {
    score += 5;
  }

  // 2. Timeline Scoring
  const time = timeline.toLowerCase();
  if (time.includes('immediate') || time.includes('urgent') || time.includes('1 month')) {
    score += 30;
  } else if (time.includes('1-3 months') || time.includes('3 months')) {
    score += 20;
  } else if (time.includes('3-6 months')) {
    score += 10;
  } else {
    score += 5;
  }

  // 3. Industry & Enterprise Indicator
  const ind = industry.toLowerCase();
  const comp = company.toLowerCase();
  const corporateKeywords = ['enterprise', 'inc', 'corp', 'corporation', 'healthcare', 'financial', 'bank', 'retail', 'tech'];
  const matchesCorporate = corporateKeywords.some(kw => ind.includes(kw) || comp.includes(kw));
  
  if (matchesCorporate || ind.includes('enterprise')) {
    score += 15;
  } else if (comp.length > 2) {
    score += 5;
  }

  // 4. Corporate Email check
  const freeEmailProviders = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com', 'icloud.com', 'aol.com', 'mail.com'];
  const emailDomain = email.split('@')[1]?.toLowerCase() || '';
  const isFreeEmail = freeEmailProviders.includes(emailDomain);
  
  if (emailDomain && !isFreeEmail) {
    score += 15;
  }

  return score;
}
