/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CustomItem {
  id: string;
  name: string;
  value: number;
}

export interface Employee {
  id: string;
  name: string;
  category: string;
  nuit: string; // NUIT
  inssNumber: string; // Número de contribuinte / INSS
  
  // Retribuições (Manuais)
  baseSalary: number; // Salário Bruto mensal
  liaisonSubsidy: number; // Subsídio de Chefia
  daysWorked: number; // Dias de trabalho (default is 30)
  
  // Trabalho Noturno (Opcional)
  hasNightShift: boolean; // Atribuir benefício de trabalho noturno
  
  // Outras retribuições (Manuais)
  retroactiveSalary: number; // Retroativos de salário
  extraHours: number; // Horas extraordinárias
  unpaidVacation: number; // Férias não gozadas
  
  // Aumentos adicionais dinâmicos
  customIncreases?: CustomItem[];
  
  // Dados não-contabilísticos (para exibição/recibo)
  familySize: number; // Agregado familiar
  civilStatus: 'Solteiro' | 'Casado' | 'Divorciado' | 'Viúvo'; // Estado Civil
  
  // Descontos
  irpsPercent: number; // % IRPS (e.g., 10 para 10%)
  advancesAndOthers: number; // Adiantamento e/ou Outros descontos não obrigatórios
  
  // Descontos adicionais dinâmicos
  customDiscounts?: CustomItem[];
}

export interface PayrollRow {
  employee: Employee;
  
  // Valores calculados
  proportionalSalary: number; // Salário Bruto proporcional aos dias trabalhados
  nightShiftValue: number; // Trabalho Noturno (25%) -> (proportionalSalary / 30) * 20 * 0.25 (ou 0 se desativado)
  grossIncome: number; // Salário Ilíquido (proportionalSalary + liaisonSubsidy + nightShiftValue)
  
  firstTotal: number; // Primeiro Total (grossIncome + retroactiveSalary + extraHours + unpaidVacation)
  
  inssDeduction: number; // Desconto obrigatório INSS (3% do proportionalSalary)
  irpsDeduction: number; // Desconto obrigatório IRPS (firstTotal * irpsPercent%)
  totalDeductions: number; // Total de Descontos (inssDeduction + irpsDeduction + advancesAndOthers)
  
  netToPay: number; // Importância a pagar / Último Total (firstTotal - irpsDeduction - inssDeduction - advancesAndOthers)
}

export interface PayrollPeriod {
  month: string;
  year: number;
  companyName: string;
  employees: Employee[];
}

export interface DepositedPDF {
  id: string;
  filename: string;
  employeeName: string;
  employeeCategory: string;
  month: string;
  year: number;
  depositedAt: string; // ISO timestamp
  fileSizeKb: number;
  pdfDataUrl: string; // Base64 data URL representing the PDF content
}

