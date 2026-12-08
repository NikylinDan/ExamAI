/** FR-8: Утилита для счётчика дней до экзамена. */
function calcDaysUntil(dateStr) {
  if (!dateStr) return null;
  const examDate = new Date(dateStr);
  const today = new Date();
  today.setHours(0,0,0,0);
  return Math.ceil((examDate - today) / (1000*60*60*24));
}