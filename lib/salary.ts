import type { DbWrapper } from './db';

export async function updateMonthlySalaries(db: DbWrapper): Promise<void> {
  const users = db.all<{
    id: number;
    monthlySalary: number;
    totalSalaryBalance: number;
    lastClaimDate: string | null;
  }>('SELECT id, monthlySalary, totalSalaryBalance, lastClaimDate FROM users WHERE role = ?', 'user');

  const now = new Date().toISOString();

  for (const user of users) {
    if (!user.lastClaimDate) {
      // First time: give first month of salary so they have something to claim
      const firstMonth = Number(user.monthlySalary);
      const newBalance = Number(user.totalSalaryBalance) + firstMonth;
      db.run('UPDATE users SET totalSalaryBalance = ?, lastClaimDate = ? WHERE id = ?', newBalance, now, user.id);
      continue;
    }

    const lastClaim = new Date(user.lastClaimDate);
    const nowDate = new Date();
    const monthsDiff =
      (nowDate.getFullYear() - lastClaim.getFullYear()) * 12 +
      (nowDate.getMonth() - lastClaim.getMonth());

    const balance = Number(user.totalSalaryBalance);
    const monthly = Number(user.monthlySalary);

    // Only add salary when at least 1 full month has passed since lastClaimDate.
    // Do NOT re-add when balance is 0 (that happens after admin approves a claim).
    if (monthsDiff > 0) {
      const additionalSalary = monthly * monthsDiff;
      const newBalance = balance + additionalSalary;
      db.run('UPDATE users SET totalSalaryBalance = ?, lastClaimDate = ? WHERE id = ?', newBalance, now, user.id);
    }
  }
  db.save();
}
