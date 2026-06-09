/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PayrollRow, Employee } from '../types';
import { Trash2, Edit, AlertCircle } from 'lucide-react';

interface EmployeeTableProps {
  rows: PayrollRow[];
  selectedEmployeeId: string;
  onSelectEmployee: (id: string) => void;
  onEditEmployee: (row: PayrollRow) => void;
  onDeleteEmployee: (id: string) => void;
  inssOnTotal: boolean;
  onToggleInssConfig: () => void;
  recycledEmployees: Employee[];
  onRestoreEmployee: (id: string) => void;
  onEmptyRecycleBin: () => void;
}

export default function EmployeeTable({
  rows,
  selectedEmployeeId,
  onSelectEmployee,
  onEditEmployee,
  onDeleteEmployee,
  inssOnTotal,
  onToggleInssConfig,
  recycledEmployees,
  onRestoreEmployee,
  onEmptyRecycleBin
}: EmployeeTableProps) {
  const [isRecycleOpen, setIsRecycleOpen] = React.useState(false);

  // Calculando somas totais
  const totals = rows.reduce(
    (acc, row) => ({
      baseSalary: acc.baseSalary + row.employee.baseSalary,
      liaison: acc.liaison + row.employee.liaisonSubsidy,
      nightShift: acc.nightShift + row.nightShiftValue,
      proportional: acc.proportional + row.proportionalSalary,
      gross: acc.gross + row.grossIncome,
      retroactive: acc.retroactive + row.employee.retroactiveSalary,
      extra: acc.extra + row.employee.extraHours,
      unpaidVac: acc.unpaidVac + row.employee.unpaidVacation,
      firstTotal: acc.firstTotal + row.firstTotal,
      family: acc.family + row.employee.familySize,
      irps: acc.irps + row.irpsDeduction,
      inss: acc.inss + row.inssDeduction,
      advances: acc.advances + row.employee.advancesAndOthers,
      deductions: acc.deductions + row.totalDeductions,
      net: acc.net + row.netToPay,
    }),
    {
      baseSalary: 0,
      liaison: 0,
      nightShift: 0,
      proportional: 0,
      gross: 0,
      retroactive: 0,
      extra: 0,
      unpaidVac: 0,
      firstTotal: 0,
      family: 0,
      irps: 0,
      inss: 0,
      advances: 0,
      deductions: 0,
      net: 0,
    }
  );

  return (
    <div id="payroll-table-container" className="flex flex-col h-full bg-white rounded-xl shadow-xs border border-slate-100 overflow-hidden">
      {/* Barra de título e Configurações rápidas */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 border-b border-slate-100 bg-slate-50">
        <div>
          <h2 className="text-base font-semibold text-slate-800 flex items-center gap-2">
            <span>📊 Folha de Salários Ativa</span>
            <span className="text-xs font-normal text-slate-500">
              ({rows.length} {rows.length === 1 ? 'colaborador' : 'colaboradores'})
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Clique em qualquer colaborador para abrir seu recibo de remuneração.</p>
        </div>
        
        {/* Configuração rápida e Lata de Reciclagem */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-3xs text-xs">
            <AlertCircle className="w-3.5 h-3.5 text-blue-500" />
            <span className="font-medium text-slate-600">Base do Desconto INSS (3%):</span>
            <button
              id="toggle-inss-base-btn"
              onClick={onToggleInssConfig}
              className="font-semibold text-blue-600 hover:text-blue-800 transition-colors underline cursor-pointer"
            >
              {inssOnTotal ? 'Primeiro Total (Como Modelo)' : 'Salário Bruto Proporcional'}
            </button>
          </div>

          {/* Lata de Reciclagem ♻️ */}
          <div className="relative">
            <button
              id="recycle-bin-toggle-btn"
              onClick={() => setIsRecycleOpen(!isRecycleOpen)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-all ${
                recycledEmployees.length > 0
                  ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200 shadow-3xs'
                  : 'bg-slate-100/60 hover:bg-slate-100 text-slate-400 border-slate-200'
              }`}
            >
              <span>♻️ Lata de Reciclagem</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                recycledEmployees.length > 0 ? 'bg-amber-200 text-amber-950 font-black' : 'bg-slate-200 text-slate-500'
              }`}>
                {recycledEmployees.length}
              </span>
            </button>

            {isRecycleOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-xl shadow-lg p-3.5 z-50 text-xs animate-fadeIn space-y-2.5">
                <div className="flex items-center justify-between border-b border-slate-150 pb-2">
                  <span className="font-bold text-slate-700 flex items-center gap-1">
                    ♻️ Lixeira de Colaboradores
                  </span>
                  {recycledEmployees.length > 0 && (
                    <button
                      onClick={() => {
                        onEmptyRecycleBin();
                        setIsRecycleOpen(false);
                      }}
                      className="text-[10px] text-red-500 hover:text-red-700 font-semibold cursor-pointer"
                    >
                      Limpar Tudo
                    </button>
                  )}
                </div>

                {recycledEmployees.length === 0 ? (
                  <p className="text-slate-400 text-center py-4">Lixeira vazia. Colaboradores removidos aparecerão aqui.</p>
                ) : (
                  <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-0.5">
                    {recycledEmployees.map((emp) => (
                      <div key={emp.id} className="flex items-center justify-between p-2 bg-slate-50 hover:bg-slate-100 rounded-lg border border-dashed border-slate-200 text-slate-700">
                        <div className="min-w-0 pr-2">
                          <span className="truncate block font-medium">{emp.name}</span>
                          <span className="text-[9px] uppercase text-slate-450 block">{emp.category}</span>
                        </div>
                        <button
                          onClick={() => {
                            onRestoreEmployee(emp.id);
                          }}
                          className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 hover:text-emerald-800 rounded text-[10px] font-semibold transition-all cursor-pointer"
                        >
                          Restaurar
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Container da tabela com scroll horizontal e vertical */}
      <div className="overflow-x-auto overflow-y-auto max-h-[500px] flex-1">
        <table className="w-full text-left border-collapse min-w-[1400px]">
          <thead>
            {/* Super Header agrupando categorias */}
            <tr className="bg-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-center border-b border-slate-200">
              <th colSpan={5} className="py-2 px-3 border-r border-slate-200">Identificação</th>
              <th colSpan={5} className="py-2 px-3 border-r border-slate-200 bg-emerald-50 text-emerald-800">Retribuições do Período</th>
              <th colSpan={3} className="py-2 px-3 border-r border-slate-200 bg-sky-50 text-sky-800">Inserções Manuais adicionais</th>
              <th className="py-2 px-3 border-r border-slate-200 bg-amber-50 text-amber-900">Totalizadores de Receita</th>
              <th colSpan={2} className="py-2 px-3 border-r border-slate-200">Informações Sociais</th>
              <th colSpan={4} className="py-2 px-3 border-r border-slate-200 bg-red-50 text-red-800">Descontos e Retenções</th>
              <th colSpan={2} className="py-2 px-2 text-slate-700">Ações</th>
            </tr>
            {/* Headers reais das colunas */}
            <tr className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200 sticky top-0 shadow-3xs">
              <th className="py-3 px-3 border-r border-slate-200 text-center w-12">Ord</th>
              <th className="py-3 px-3 border-r border-slate-200 min-w-[200px]">Nome do Trabalhador</th>
              <th className="py-3 px-3 border-r border-slate-200 min-w-[130px]">Ocupação / Categoria</th>
              <th className="py-3 px-3 border-r border-slate-200 min-w-[100px]">NUIT</th>
              <th className="py-3 px-3 border-r border-slate-200 min-w-[100px]">Nº INSS</th>
              <th className="py-3 px-3 border-r border-slate-200 text-right bg-emerald-50/40">Sal. Bruto Mensal</th>
              <th className="py-3 px-3 border-r border-slate-200 text-right bg-emerald-50/40">Sub. Chefia</th>
              <th className="py-3 px-3 border-r border-slate-200 text-right bg-emerald-50/40">Trab. Noturno (25%)</th>
              <th className="py-3 px-3 border-r border-slate-200 text-center bg-emerald-50/40">Dias</th>
              <th className="py-3 px-3 border-r border-slate-200 text-right bg-emerald-50/40 font-semibold">Sal. Ilíquido</th>
              <th className="py-3 px-3 border-r border-slate-200 text-right bg-sky-50/40">Retroativos</th>
              <th className="py-3 px-3 border-r border-slate-200 text-right bg-sky-50/40">Horas Extra</th>
              <th className="py-3 px-3 border-r border-slate-200 text-right bg-sky-50/40">Férias não Gozadas</th>
              <th className="py-3 px-3 border-r border-slate-200 text-right bg-amber-50 font-bold text-amber-900">PRIMEIRO TOTAL</th>
              <th className="py-3 px-3 border-r border-slate-200 text-center">Familiar</th>
              <th className="py-3 px-3 border-r border-slate-200 text-center">E. Civil</th>
              <th className="py-3 px-3 border-r border-slate-200 text-center bg-red-50/40">% IRPS</th>
              <th className="py-3 px-3 border-r border-slate-200 text-right bg-red-50/40">Dedução IRPS</th>
              <th className="py-3 px-3 border-r border-slate-200 text-right bg-red-50/40">Dedução INSS</th>
              <th className="py-3 px-3 border-r border-slate-200 text-right bg-red-50/40">Adiantamento</th>
              <th className="py-3 px-3 border-r border-slate-200 text-right bg-red-50 font-bold text-red-900">Total Descontos</th>
              <th className="py-3 px-4 text-right bg-indigo-50 font-bold text-indigo-900">A RECEBER</th>
              <th className="py-3 px-2 text-center" colSpan={2}>Acções</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {rows.map((row, index) => {
              const isSelected = row.employee.id === selectedEmployeeId;
              return (
                <tr
                  key={row.employee.id}
                  onClick={() => onSelectEmployee(row.employee.id)}
                  className={`hover:bg-blue-50/50 cursor-pointer transition-colors ${
                    isSelected ? 'bg-blue-50/70 border-l-4 border-l-blue-600 font-medium' : ''
                  }`}
                >
                  <td className="py-2.5 px-3 border-r border-slate-100 text-center text-slate-500">{index + 1}</td>
                  <td className="py-2.5 px-3 border-r border-slate-100 font-semibold text-slate-800">{row.employee.name}</td>
                  <td className="py-2.5 px-3 border-r border-slate-100 text-slate-600">{row.employee.category}</td>
                  <td className="py-2.5 px-3 border-r border-slate-100 font-mono text-slate-600">{row.employee.nuit || '-'}</td>
                  <td className="py-2.5 px-3 border-r border-slate-100 font-mono text-slate-600">{row.employee.inssNumber || '-'}</td>
                  
                  {/* Retribuições */}
                  <td className="py-2.5 px-3 border-r border-slate-100 text-right font-mono bg-emerald-50/10 text-slate-700">
                    {row.employee.baseSalary.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-100 text-right font-mono bg-emerald-50/10 text-slate-700">
                    {row.employee.liaisonSubsidy.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-100 text-right font-mono bg-emerald-50/10 text-slate-700">
                    {row.employee.hasNightShift ? (
                      <span className="text-emerald-700 font-semibold">
                        {row.nightShiftValue.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    ) : (
                      <span className="text-slate-400">,00</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-100 text-center font-mono bg-emerald-50/10 text-slate-700">
                    {row.employee.daysWorked}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-100 text-right font-mono bg-emerald-50/20 font-semibold text-slate-800">
                    {row.grossIncome.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  
                  {/* Manuais adicionais */}
                  <td className="py-2.5 px-3 border-r border-slate-100 text-right font-mono bg-sky-50/10 text-slate-700">
                    {row.employee.retroactiveSalary.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-100 text-right font-mono bg-sky-50/10 text-slate-700">
                    {row.employee.extraHours.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-100 text-right font-mono bg-sky-50/10 text-slate-700">
                    {row.employee.unpaidVacation.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  
                  {/* Primeiro Total */}
                  <td className="py-2.5 px-3 border-r border-slate-100 text-right font-mono bg-amber-50 font-bold text-amber-950">
                    {row.firstTotal.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  
                  {/* Sociais */}
                  <td className="py-2.5 px-3 border-r border-slate-100 text-center font-mono text-slate-600">{row.employee.familySize}</td>
                  <td className="py-2.5 px-3 border-r border-slate-100 text-center text-slate-600">{row.employee.civilStatus}</td>
                  
                  {/* Descontos */}
                  <td className="py-2.5 px-3 border-r border-slate-100 text-center font-mono bg-red-50/10 text-slate-700">
                    {row.employee.irpsPercent.toFixed(1)}%
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-100 text-right font-mono bg-red-50/10 text-slate-700">
                    {row.irpsDeduction.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-100 text-right font-mono bg-red-50/10 text-slate-700">
                    {row.inssDeduction.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-100 text-right font-mono bg-red-50/10 text-slate-700">
                    {row.employee.advancesAndOthers.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-100 text-right font-mono bg-red-50 font-bold text-red-950">
                    {row.totalDeductions.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  
                  {/* Valor Líquido */}
                  <td className="py-2.5 px-4 border-r border-slate-100 text-right font-mono bg-indigo-50 font-bold text-indigo-900 text-sm">
                    {row.netToPay.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>

                  {/* Ações */}
                  <td className="py-2.5 px-1.5 text-center border-r border-slate-100 w-10">
                    <button
                      id={`edit-${row.employee.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditEmployee(row);
                      }}
                      className="p-1 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                      title="Editar Colaborador"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  </td>
                  <td className="py-2.5 px-1.5 text-center w-10">
                    <button
                      id={`delete-${row.employee.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteEmployee(row.employee.id);
                      }}
                      className="p-1 text-slate-500 hover:text-red-650 hover:bg-slate-100 rounded-md transition-colors cursor-pointer animate-scale"
                      title="Mover Colaborador para Lata de Reciclagem"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
            
            {/* Linha de Totais da Planilha */}
            <tr className="bg-slate-800 text-white font-semibold divide-y-0 text-right sticky bottom-0 border-t-2 border-slate-700 shadow-lg">
              <td colSpan={5} className="py-3 px-3 text-left font-bold tracking-wider rounded-bl-xl border-r border-slate-700">
                SOMA DOS TOTAIS:
              </td>
              <td className="py-3 px-3 border-r border-slate-700 font-mono text-xs">
                {totals.baseSalary.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
              <td className="py-3 px-3 border-r border-slate-700 font-mono text-xs">
                {totals.liaison.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
              <td className="py-3 px-3 border-r border-slate-700 font-mono text-xs text-emerald-300">
                {totals.nightShift.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
              <td className="py-3 px-3 border-r border-slate-700"></td>
              <td className="py-3 px-3 border-r border-slate-700 font-mono text-xs">
                {totals.gross.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
              <td className="py-3 px-3 border-r border-slate-700 font-mono text-xs text-sky-300">
                {totals.retroactive.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
              <td className="py-3 px-3 border-r border-slate-700 font-mono text-xs text-sky-300">
                {totals.extra.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
              <td className="py-3 px-3 border-r border-slate-700 font-mono text-xs text-sky-300">
                {totals.unpaidVac.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
              <td className="py-3 px-3 border-r border-slate-700 font-mono text-xs text-amber-300 font-bold">
                {totals.firstTotal.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
              <td className="py-3 px-3 border-r border-slate-700 font-mono text-xs text-center">{totals.family}</td>
              <td className="py-3 px-3 border-r border-slate-700"></td>
              <td className="py-3 px-3 border-r border-slate-700"></td>
              <td className="py-3 px-3 border-r border-slate-700 font-mono text-xs">
                {totals.irps.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
              <td className="py-3 px-3 border-r border-slate-700 font-mono text-xs">
                {totals.inss.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
              <td className="py-3 px-3 border-r border-slate-700 font-mono text-xs">
                {totals.advances.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
              <td className="py-3 px-3 border-r border-slate-700 font-mono text-xs text-red-300">
                {totals.deductions.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
              <td className="py-3 px-4 font-mono text-right text-indigo-200 text-sm font-bold rounded-br-xl" colSpan={3}>
                {totals.net.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
