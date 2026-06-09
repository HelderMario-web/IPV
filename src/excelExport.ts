/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as XLSX from 'xlsx';
import { PayrollRow, PayrollPeriod } from './types';
import { calculatePayrollRow } from './utils';

/**
 * Exporta os dados para um arquivo Excel (.xlsx) com duas páginas (Worksheets):
 * 1. Folha de Salários (Dados de todos os colaboradores com totais)
 * 2. Recibo de Salário (Modelo de recibo individual para o colaborador atual ou todos)
 */
export function exportToExcel(
  period: PayrollPeriod,
  selectedRow: PayrollRow,
  options: { inssOnTotal: boolean }
) {
  // Inicializa o workbook
  const wb = XLSX.utils.book_new();

  // 1. Criar folha de salários (Sheet 1)
  const rows = period.employees.map(emp => calculatePayrollRow(emp, options));

  // Cabeçalhos institucionais
  const titleRow1 = ["", "", "", period.companyName.toUpperCase()];
  const titleRow2 = ["", "", "", `FOLHA DE SALÁRIOS - QUADRO EFECTIVO`];
  const titleRow3 = ["", "", "", `MÊS: ${period.month} | ANO: ${period.year}`];
  const spacerRow = [""];

  // Cabeçalhos de colunas
  const headerRow1 = [
    "Ord",
    "NOME DO TRABALHADOR",
    "CATEGORIA / OCUPACIONAL",
    "NUIT",
    "Nº INSS",
    "VALORES DE SALÁRIO",
    "", "", "", "",
    "OUTRAS RETRIBUIÇÕES (MANUAIS)",
    "", "",
    "TOTAL BRUTO",
    "DADOS SOCIAIS",
    "",
    "DESCONTOS E DEDUÇÕES",
    "", "", "",
    "TOTAL DESCONTOS",
    "VALOR LÍQUIDO"
  ];

  const headerRow2 = [
    "",
    "",
    "",
    "",
    "",
    "Salário Bruto (Mensal)",
    "Subsídio Chefia",
    "Trabalho Noturno (25%)",
    "Dias Trabalhados",
    "Salário Ilíquido do Mês",
    "Retroativos de Salário",
    "Trabalho Extra/Horas Extras",
    "Férias Não Gozadas",
    "PRIMEIRO TOTAL",
    "Agregado Familiar",
    "Estado Civil",
    "% IRPS",
    "Dedução IRPS",
    "Dedução INSS (3%)",
    "Adiantamentos / Outros",
    "TOTAL DESCONTOS",
    "LÍQUIDO A RECEBER"
  ];

  // Inserir dados dos colaboradores
  const excelDataRows = rows.map((row, index) => [
    index + 1,
    row.employee.name,
    row.employee.category,
    row.employee.nuit,
    row.employee.inssNumber,
    row.employee.baseSalary,
    row.employee.liaisonSubsidy,
    row.nightShiftValue,
    row.employee.daysWorked,
    row.grossIncome,
    row.employee.retroactiveSalary,
    row.employee.extraHours,
    row.employee.unpaidVacation,
    row.firstTotal,
    row.employee.familySize,
    row.employee.civilStatus,
    row.employee.irpsPercent / 100, // FORMATO %
    row.irpsDeduction,
    row.inssDeduction,
    row.employee.advancesAndOthers,
    row.totalDeductions,
    row.netToPay
  ]);

  // Adicionar linha de SOMA TOTAIS
  const sumBaseSalary = rows.reduce((acc, r) => acc + r.employee.baseSalary, 0);
  const sumLiaison = rows.reduce((acc, r) => acc + r.employee.liaisonSubsidy, 0);
  const sumNightShift = rows.reduce((acc, r) => acc + r.nightShiftValue, 0);
  const sumGrossIncome = rows.reduce((acc, r) => acc + r.grossIncome, 0);
  const sumRetroactive = rows.reduce((acc, r) => acc + r.employee.retroactiveSalary, 0);
  const sumExtra = rows.reduce((acc, r) => acc + r.employee.extraHours, 0);
  const sumUnpaidVac = rows.reduce((acc, r) => acc + r.employee.unpaidVacation, 0);
  const sumFirstTotal = rows.reduce((acc, r) => acc + r.firstTotal, 0);
  const sumFamily = rows.reduce((acc, r) => acc + r.employee.familySize, 0);
  const sumIrpsDeduct = rows.reduce((acc, r) => acc + r.irpsDeduction, 0);
  const sumInssDeduct = rows.reduce((acc, r) => acc + r.inssDeduction, 0);
  const sumAdvances = rows.reduce((acc, r) => acc + r.employee.advancesAndOthers, 0);
  const sumTotalDeduct = rows.reduce((acc, r) => acc + r.totalDeductions, 0);
  const sumNetToPay = rows.reduce((acc, r) => acc + r.netToPay, 0);

  const totalsRow = [
    "TOTAL",
    "", "", "", "",
    sumBaseSalary,
    sumLiaison,
    sumNightShift,
    "",
    sumGrossIncome,
    sumRetroactive,
    sumExtra,
    sumUnpaidVac,
    sumFirstTotal,
    sumFamily,
    "", "",
    sumIrpsDeduct,
    sumInssDeduct,
    sumAdvances,
    sumTotalDeduct,
    sumNetToPay
  ];

  // Junta toda a estrutura da Folha numa matriz
  const worksheet1Data = [
    titleRow1,
    titleRow2,
    titleRow3,
    spacerRow,
    headerRow1,
    headerRow2,
    ...excelDataRows,
    totalsRow
  ];

  const ws1 = XLSX.utils.aoa_to_sheet(worksheet1Data);

  // Auto-ajustar larguras de colunas
  const colWidths = [
    { wch: 5 },  // Ord
    { wch: 30 }, // Nome
    { wch: 22 }, // Categoria
    { wch: 12 }, // NUIT
    { wch: 12 }, // INSS
    { wch: 18 }, // Salário Bruto
    { wch: 15 }, // Chefia
    { wch: 18 }, // Trabalho Noturno
    { wch: 10 }, // Dias Trabalhados
    { wch: 18 }, // Salário Ilíquido
    { wch: 15 }, // Retroativos
    { wch: 15 }, // Trabalho Extra
    { wch: 15 }, // Férias Não Gozadas
    { wch: 18 }, // PRIMEIRO TOTAL
    { wch: 8 },  // Agregado
    { wch: 12 }, // Estado civil
    { wch: 8 },  // % IRPS
    { wch: 15 }, // IRPS
    { wch: 15 }, // INSS
    { wch: 18 }, // Adiantamentos
    { wch: 18 }, // Total Descontos
    { wch: 18 }  // Líquido
  ];
  ws1['!cols'] = colWidths;

  // Adicionar merges para as linhas iniciais institucionais e sub-cabeçalhos
  ws1['!merges'] = [
    { s: { r: 0, c: 3 }, e: { r: 0, c: 10 } }, // Título empresa
    { s: { r: 1, c: 3 }, e: { r: 1, c: 10 } }, // Título folha
    { s: { r: 2, c: 3 }, e: { r: 2, c: 10 } }, // Mês / Ano
    // Merges para colunas duplas de cabeçalho (Linha 4 e Linha 5)
    { s: { r: 4, c: 0 }, e: { r: 5, c: 0 } }, // Ord
    { s: { r: 4, c: 1 }, e: { r: 5, c: 1 } }, // Nome
    { s: { r: 4, c: 2 }, e: { r: 5, c: 2 } }, // Categoria
    { s: { r: 4, c: 3 }, e: { r: 5, c: 3 } }, // NUIT
    { s: { r: 4, c: 4 }, e: { r: 5, c: 4 } }, // INSS
    
    { s: { r: 4, c: 5 }, e: { r: 4, c: 9 } }, // Grupo Valores Salário
    { s: { r: 4, c: 10 }, e: { r: 4, c: 12 } }, // Grupo Outras Retribuições
    { s: { r: 4, c: 13 }, e: { r: 5, c: 13 } }, // Primeiro Total
    
    { s: { r: 4, c: 14 }, e: { r: 4, c: 15 } }, // Dados Sociais
    { s: { r: 4, c: 16 }, e: { r: 4, c: 19 } }, // Grupo Descontos
    
    { s: { r: 4, c: 20 }, e: { r: 5, c: 20 } }, // Total Descontos
    { s: { r: 4, c: 21 }, e: { r: 5, c: 21 } }  // Líquido a receber
  ];

  XLSX.utils.book_append_sheet(wb, ws1, "Folha de Salários");

  // 2. Criar folha do Recibo de Salário (Sheet 2)
  const emp = selectedRow.employee;
  const rec = selectedRow;

  const receiptData: any[][] = [
    [period.companyName.toUpperCase(), "", "", "", `MÊS: ${period.month}`],
    ["VILANKULO, MOÇAMBIQUE", "", "", "", `ANO: ${period.year}`],
    ["--------------------------------------------------------------------------------"],
    ["RECIBO DE SALÁRIO", "", "", "", `NUIT: ${emp.nuit}`],
    ["COLABORADOR:", emp.name.toUpperCase(), "", "", `Nº INSS: ${emp.inssNumber}`],
    ["CATEGORIA:", emp.category.toUpperCase()],
    ["--------------------------------------------------------------------------------"],
    ["DESCRIÇÃO DAS RUBRICAS", "", "", "DADOS", "VALOR (MZN)"],
    ["Salário Mensal Bruto (Base)", "", "", `${emp.baseSalary.toFixed(2)} MZN`, rec.proportionalSalary]
  ];

  if (emp.liaisonSubsidy > 0) {
    receiptData.push(["Subsídio de Chefia", "", "", "Fixo", emp.liaisonSubsidy]);
  }
  if (emp.hasNightShift) {
    receiptData.push(["Trabalho Noturno (25%)", "", "", "Atribuído", rec.nightShiftValue]);
  }
  
  receiptData.push(["Dias Trabalhados", "", "", `${emp.daysWorked} dias`, ""]);

  if (emp.retroactiveSalary > 0) {
    receiptData.push(["Retroativos do Salário", "", "", "Manual", emp.retroactiveSalary]);
  }
  if (emp.extraHours > 0) {
    receiptData.push(["Trabalho Extraordinário (Horas Extras)", "", "", "Manual", emp.extraHours]);
  }
  if (emp.unpaidVacation > 0) {
    receiptData.push(["Férias Não Gozadas", "", "", "Manual", emp.unpaidVacation]);
  }

  // Aumentos adicionais dinâmicos
  if (emp.customIncreases && emp.customIncreases.length > 0) {
    emp.customIncreases.forEach((item: any) => {
      receiptData.push([item.name, "", "", "Manual", item.value]);
    });
  }

  receiptData.push(
    ["--------------------------------------------------------------------------------"],
    ["TOTAL A RECEBER (PRIMEIRO TOTAL)", "", "", "", rec.firstTotal],
    ["--------------------------------------------------------------------------------"],
    ["DEDUÇÕES OBRIGATÓRIAS E DESCONTOS", "", "", "", ""]
  );

  if (rec.irpsDeduction > 0) {
    receiptData.push([`Imposto IRPS (Dedução ${emp.irpsPercent.toFixed(1)}%)`, "", "", `${emp.irpsPercent.toFixed(1)}%`, rec.irpsDeduction]);
  }
  if (rec.inssDeduction > 0) {
    receiptData.push(["INSS (3% sobre Salário Bruto)", "", "", "3.0%", rec.inssDeduction]);
  }
  if (emp.advancesAndOthers > 0) {
    receiptData.push(["Adiantamento / Descontos Não Obrigatórios", "", "", "Manual", emp.advancesAndOthers]);
  }

  // Descontos adicionais dinâmicos
  if (emp.customDiscounts && emp.customDiscounts.length > 0) {
    emp.customDiscounts.forEach((item: any) => {
      receiptData.push([item.name, "", "", "Manual", item.value]);
    });
  }

  receiptData.push(
    ["--------------------------------------------------------------------------------"],
    ["TOTAL DE DESCONTOS", "", "", "", rec.totalDeductions],
    ["VALOR LÍQUIDO A RECEBER", "", "", "", rec.netToPay],
    ["--------------------------------------------------------------------------------"],
    [""],
    ["Assinatura do Funcionário:", "___________________________________________"],
    [""],
    ["Data da Geração:", new Date().toLocaleDateString('pt-MZ')]
  );

  const ws2 = XLSX.utils.aoa_to_sheet(receiptData);
  
  // Custom widths for Receipt
  ws2['!cols'] = [
    { wch: 35 }, // Col A
    { wch: 25 }, // Col B
    { wch: 10 }, // Col C
    { wch: 18 }, // Col D
    { wch: 18 }  // Col E
  ];

  XLSX.utils.book_append_sheet(wb, ws2, `Recibo - ${emp.name.split(' ')[0]}`);

  // Gravar arquivo
  const fileName = `Folha_Recibo_${period.month}_${period.year}_${emp.name.replace(/\s+/g, '_')}.xlsx`;
  XLSX.writeFile(wb, fileName);
}
