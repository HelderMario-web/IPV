/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Employee, PayrollRow } from './types';

/**
 * Calcula todas as rubricas da folha de salários para um colaborador específico.
 */
export function calculatePayrollRow(employee: Employee, options?: { inssOnTotal?: boolean }): PayrollRow {
  const inssOnTotal = options?.inssOnTotal ?? false;
  
  // 1. Salário correspondente aos dias trabalhados (Salário Bruto Proporcional)
  // Se dias trabalhados for 30, é igual ao salário base. Se alterar os dias, o salário bruto proporcional altera.
  const proportionalSalary = Number(((employee.baseSalary / 30) * employee.daysWorked).toFixed(2));
  
  // 2. Cálculo do Trabalho Noturno (opcional)
  // Fórmula: (Salário Bruto / 30) * 20 reduzidos a 25% => (Salário Bruto Proporcional / 30) * 20 * 25%
  const nightShiftValue = employee.hasNightShift
    ? Number(((proportionalSalary / 30) * 20 * 0.25).toFixed(2))
    : 0;
    
  // 3. Salário Ilíquido: acúmulo de salário bruto proporcional + subsídio de chefia + horas noturnas
  const grossIncome = Number((proportionalSalary + employee.liaisonSubsidy + nightShiftValue).toFixed(2));
  
  // 4. Primeiro Total: conta com salário ilíquido + retroativos + horas extras + férias não gozadas + aumentos adicionais
  const customIncreasesSum = employee.customIncreases?.reduce((acc, item) => acc + item.value, 0) || 0;
  const firstTotal = Number(
    (
      grossIncome +
      employee.retroactiveSalary +
      employee.extraHours +
      employee.unpaidVacation +
      customIncreasesSum
    ).toFixed(2)
  );
  
  // 5. INSS (3%): descontado do salário bruto automaticamente (ou do total, se selecionado igual à planilha modelo)
  const inssBase = inssOnTotal ? firstTotal : proportionalSalary;
  const inssDeduction = Number((inssBase * 0.03).toFixed(2));
  
  // 6. IRPS: deduzido baseado na percentagem manual sobre o Primeiro Total
  const irpsDeduction = Number((firstTotal * (employee.irpsPercent / 100)).toFixed(2));
  
  // 7. Total de descontos: IRPS + INSS + adiantamentos ou descontos não obrigatórios + descontos adicionais
  const customDiscountsSum = employee.customDiscounts?.reduce((acc, item) => acc + item.value, 0) || 0;
  const totalDeductions = Number(
    (irpsDeduction + inssDeduction + employee.advancesAndOthers + customDiscountsSum).toFixed(2)
  );
  
  // 8. Último Total / Valor disponível para pagamento
  const netToPay = Number((firstTotal - totalDeductions).toFixed(2));
  
  return {
    employee,
    proportionalSalary,
    nightShiftValue,
    grossIncome,
    firstTotal,
    inssDeduction,
    irpsDeduction,
    totalDeductions,
    netToPay,
  };
}

/**
 * Converte um número em texto legível correspondente ao valor em meticais por extenso.
 * Isso adiciona um altíssimo nível de refinamento (Craftsmanship) ao recibo e à folha.
 */
export function numeroPorExtenso(valor: number): string {
  if (valor < 0) return "valor negativo";
  if (valor === 0) return "Zero Meticais";

  const centavos = Math.round((valor % 1) * 100);
  const parteInteira = Math.floor(valor);

  const unidades = ["", "Um", "Dois", "Três", "Quatro", "Cinco", "Seis", "Sete", "Oito", "Nove"];
  const dezenas10 = ["Dez", "Onze", "Doze", "Treze", "Catorze", "Quinze", "Dezasseis", "Dezassete", "Dezoito", "Dezanove"];
  const dezenas = ["", "Dez", "Vinte", "Trinta", "Quarenta", "Cinquenta", "Sessenta", "Setenta", "Oitenta", "Noventa"];
  const centenas = ["", "Cento", "Duzentos", "Trezentos", "Quatrocentos", "Quinhentos", "Seissentos", "Setecentos", "Oitocentos", "Novecentos"];

  function converterGrupo(n: number): string {
    if (n === 0) return "";
    if (n === 100) return "Cem";
    
    let res = "";
    const c = Math.floor(n / 100);
    const d = Math.floor((n % 100) / 10);
    const u = n % 10;

    if (c > 0) res += centenas[c];
    
    if (d > 0 || u > 0) {
      if (c > 0) res += " e ";
      if (d === 1) {
        res += dezenas10[u];
      } else {
        if (d > 1) {
          res += dezenas[d];
          if (u > 0) res += " e " + unidades[u];
        } else if (u > 0) {
          res += unidades[u];
        }
      }
    }
    return res;
  }

  let extenso = "";
  let resto = parteInteira;

  const milhoes = Math.floor(resto / 1000000);
  resto = resto % 1000000;
  
  const milhares = Math.floor(resto / 1000);
  resto = resto % 1000;

  if (milhoes > 0) {
    extenso += milhoes === 1 ? "Um Milhão" : converterGrupo(milhoes) + " Milhões";
    if (milhares > 0 || resto > 0) extenso += ", ";
  }

  if (milhares > 0) {
    if (milhares === 1) {
      extenso += "Mil";
    } else {
      extenso += converterGrupo(milhares) + " Mil";
    }
    if (resto > 0) extenso += " e ";
  }

  if (resto > 0 || extenso === "") {
    extenso += converterGrupo(resto);
  }

  extenso += " Meticais";

  if (centavos > 0) {
    extenso += ` e ${converterGrupo(centavos)} Centavos`.toLowerCase();
  }

  return extenso;
}

/**
 * Lista de meses padrão em português para seleção.
 */
export const MESES_ANO = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

/**
 * Dados fictícios iniciais para demonstrar perfeitamente a planilha do usuário (Basilio e Sharon)
 */
export const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: "1",
    name: "Basilio Domingos Mulevele",
    category: "Administrativo",
    nuit: "142857369",
    inssNumber: "IN-2023-8392",
    baseSalary: 1000.00,
    liaisonSubsidy: 100.00,
    daysWorked: 30,
    hasNightShift: true,
    retroactiveSalary: 0.00,
    extraHours: 200.00,
    unpaidVacation: 0.00,
    familySize: 5,
    civilStatus: "Solteiro",
    irpsPercent: 10.00,
    advancesAndOthers: 100.00
  },
  {
    id: "2",
    name: "Sharon Aury Vicente Vilankulo",
    category: "Diretora de Saúde",
    nuit: "284759163",
    inssNumber: "IN-2021-3482",
    baseSalary: 1000.00,
    liaisonSubsidy: 0.00,
    daysWorked: 25,
    hasNightShift: false,
    retroactiveSalary: 0.00,
    extraHours: 0.00,
    unpaidVacation: 0.00,
    familySize: 3,
    civilStatus: "Solteiro",
    irpsPercent: 0.00,
    advancesAndOthers: 0.00
  },
  {
    id: "3",
    name: "Mia Cristovão",
    category: "Gestora",
    nuit: "951235746",
    inssNumber: "IN-2025-0193",
    baseSalary: 13000.00,
    liaisonSubsidy: 0.00,
    daysWorked: 30,
    hasNightShift: false,
    retroactiveSalary: 0.00,
    extraHours: 0.00,
    unpaidVacation: 0.00,
    familySize: 2,
    civilStatus: "Solteiro",
    irpsPercent: 0.00,
    advancesAndOthers: 0.00
  }
];
