const calculateTax = (grossPay) => {
  let tax = 0;
  
  if (grossPay <= 50000) {
    tax = grossPay * 0.10;
  } else if (grossPay <= 100000) {
    tax = 5000 + (grossPay - 50000) * 0.20;
  } else {
    tax = 5000 + 10000 + (grossPay - 100000) * 0.30;
  }
  
  return Math.round(tax * 100) / 100;
};

const calculatePayroll = (employee, month, year) => {
  const baseSalary = employee.baseSalary;
  const allowances = employee.allowances || 0;
  const deductions = employee.deductions || 0;
  
  const grossPay = baseSalary + allowances - deductions;
  const tax = calculateTax(grossPay);
  const netPay = grossPay - tax;
  
  return {
    baseSalary,
    allowances,
    deductions,
    grossPay,
    tax,
    netPay: Math.round(netPay * 100) / 100
  };
};

module.exports = { calculatePayroll };