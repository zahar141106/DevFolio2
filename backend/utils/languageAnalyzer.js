const getProficiencyLevel = (langStats, mainLanguage) => {
  if (!langStats || !mainLanguage) return 'Unknown';
  const total = Object.values(langStats).reduce((a,b) => a+b, 0);
  const mainPercent = (langStats[mainLanguage] / total) * 100;
  if (mainPercent >= 50) return 'Expert';
  if (mainPercent >= 20) return 'Intermediate';
  return 'Beginner';
};

module.exports = { getProficiencyLevel };