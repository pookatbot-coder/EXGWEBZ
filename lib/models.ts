export interface User {
  id: number;
  name: string;
  codename: string;
  key: string;
  role: 'admin' | 'user';
  monthlySalary: number;
  totalSalaryBalance: number;
  lastClaimDate: Date | null;
  kills: number;
  assists: number;
  wins: number;
  age: number;
  bloodGroup: string;
  contact: string;
}

export interface SalaryClaim {
  id: number;
  userId: number;
  amount: number;
  monthsIncluded: number;
  paymentMethod: 'BKASH' | 'NAGAD' | 'USDT' | 'LTC';
  paymentAddress: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
}
