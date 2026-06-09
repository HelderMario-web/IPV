/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  Download, 
  Settings, 
  Building, 
  Calendar, 
  Users, 
  DollarSign, 
  Percent,
  TrendingDown,
  BookOpen,
  Info,
  Trash2,
  FileDown,
  Search,
  Printer,
  X
} from 'lucide-react';

const logoPng = new URL('./assets/images/ip_vilankulo_logo_1780637011502.png', import.meta.url).href;

import { Employee, PayrollPeriod, PayrollRow } from './types';
import { calculatePayrollRow, INITIAL_EMPLOYEES, MESES_ANO } from './utils';
import { exportToExcel } from './excelExport';

// Importando os componentes modulares
import EmployeeTable from './components/EmployeeTable';
import ReceiptView, { ReceiptViewRef } from './components/ReceiptView';
import EmployeeFormModal from './components/EmployeeFormModal';

export default function App() {
  // Estado principal dos dados da folha
  const [period, setPeriod] = useState<PayrollPeriod>(() => {
    const saved = localStorage.getItem('gestao_salarios_period');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Erro ao ler do localStorage', e);
      }
    }
    return {
      month: 'Agosto',
      year: 2025,
      companyName: 'Instituto Politécnico de Vilankulo',
      employees: INITIAL_EMPLOYEES
    };
  });

  // Salvar no localStorage sempre que houver alteração
  useEffect(() => {
    localStorage.setItem('gestao_salarios_period', JSON.stringify(period));
  }, [period]);

  // Outros estados do ciclo de vida
  const [activeTab, setActiveTab] = useState<'dados' | 'recibo' | 'pasta'>('dados');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(() => {
    return period.employees[0]?.id || '';
  });
  
  // Estado para colaboradores na Lata de Reciclagem
  const [recycledEmployees, setRecycledEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem('gestao_salarios_recycled');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Erro ao ler recycled do localStorage', e);
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('gestao_salarios_recycled', JSON.stringify(recycledEmployees));
  }, [recycledEmployees]);

  // Opção para alterar cálculo do INSS (se sobre salário bruto proporcional ou primeiro total)
  const [inssOnTotal, setInssOnTotal] = useState<boolean>(() => {
    return localStorage.getItem('gestao_salarios_inssOnTotal') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('gestao_salarios_inssOnTotal', String(inssOnTotal));
  }, [inssOnTotal]);

  // Estado para monitoramento de conectividade (offline/online)
  const [isOnline, setIsOnline] = useState<boolean>(() => typeof navigator !== 'undefined' ? navigator.onLine : true);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Estados do Modal de formulário
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  // Estados para edição inline do período/empresa
  const [isEditingPeriod, setIsEditingPeriod] = useState(false);
  const [tempCompanyName, setTempCompanyName] = useState(period.companyName);
  const [tempMonth, setTempMonth] = useState(period.month);
  const [tempYear, setTempYear] = useState(period.year);

  // Sincroniza o colaborador selecionado se a lista mudar e o atual sumir
  useEffect(() => {
    if (period.employees.length > 0) {
      const exists = period.employees.some(e => e.id === selectedEmployeeId);
      if (!exists) {
        setSelectedEmployeeId(period.employees[0].id);
      }
    } else {
      setSelectedEmployeeId('');
    }
  }, [period.employees, selectedEmployeeId]);

  // Calcula todas as rows ativas
  const payrollRows: PayrollRow[] = period.employees.map(emp => 
    calculatePayrollRow(emp, { inssOnTotal })
  );

  // Colaborador ativo ou selecionado
  const activeRow = payrollRows.find(r => r.employee.id === selectedEmployeeId) || payrollRows[0];

  // Métodos CRUD
  const handleSaveEmployee = (empData: Employee) => {
    setPeriod(prev => {
      const exists = prev.employees.some(e => e.id === empData.id);
      let updatedList;
      if (exists) {
        updatedList = prev.employees.map(e => e.id === empData.id ? empData : e);
      } else {
        updatedList = [...prev.employees, empData];
      }
      return { ...prev, employees: updatedList };
    });
    
    // Auto seleciona se for um novo colaborador
    if (!period.employees.some(e => e.id === empData.id)) {
      setSelectedEmployeeId(empData.id);
    }
  };

  const handleDeleteEmployee = (id: string) => {
    const employeeToDelete = period.employees.find(e => e.id === id);
    if (employeeToDelete) {
      setRecycledEmployees(prev => {
        // Garantir que não duplica se por algum motivo já estiver lá
        if (prev.some(e => e.id === id)) return prev;
        return [...prev, employeeToDelete];
      });
    }
    
    setPeriod(prev => ({
      ...prev,
      employees: prev.employees.filter(e => e.id !== id)
    }));
    
    if (selectedEmployeeId === id) {
      setSelectedEmployeeId('');
    }
  };

  const handleRestoreEmployee = (id: string) => {
    const employeeToRestore = recycledEmployees.find(e => e.id === id);
    if (employeeToRestore) {
      setPeriod(prev => {
        if (prev.employees.some(e => e.id === id)) return prev;
        return {
          ...prev,
          employees: [...prev.employees, employeeToRestore]
        };
      });
      setRecycledEmployees(prev => prev.filter(e => e.id !== id));
      setSelectedEmployeeId(id);
    }
  };

  const handleEmptyRecycleBin = () => {
    setRecycledEmployees([]);
  };

  const handleOpenEdit = (row: PayrollRow) => {
    setEditingEmployee(row.employee);
    setIsModalOpen(true);
  };

  const handleOpenAdd = () => {
    setEditingEmployee(null);
    setIsModalOpen(true);
  };

  const handleSavePeriodConfig = (e: React.FormEvent) => {
    e.preventDefault();
    setPeriod(prev => ({
      ...prev,
      companyName: tempCompanyName,
      month: tempMonth,
      year: Number(tempYear) || prev.year
    }));
    setIsEditingPeriod(false);
  };

  const triggerExcelDownload = () => {
    if (payrollRows.length === 0) {
      alert("Adicione pelo menos um colaborador para gerar a planilha de download!");
      return;
    }
    const rowToExport = activeRow || payrollRows[0];
    exportToExcel(period, rowToExport, { inssOnTotal });
  };

  const receiptViewRef = React.useRef<ReceiptViewRef>(null);

  // Estados para o Modal de Seleção de Recibos para Impressão
  const [isPrintSelectorOpen, setIsPrintSelectorOpen] = useState(false);
  const [selectedPrintEmployeeIds, setSelectedPrintEmployeeIds] = useState<string[]>([]);
  const [printSearchQuery, setPrintSearchQuery] = useState("");

  const triggerPrintSelector = () => {
    if (payrollRows.length === 0) {
      alert("Adicione pelo menos um colaborador para imprimir os recibos!");
      return;
    }
    setSelectedPrintEmployeeIds(payrollRows.map(r => r.employee.id));
    setPrintSearchQuery("");
    setIsPrintSelectorOpen(true);
  };

  const handleConfirmPrint = () => {
    if (selectedPrintEmployeeIds.length === 0) {
      alert("Por favor, selecione pelo menos um colaborador para imprimir.");
      return;
    }
    setIsPrintSelectorOpen(false);
    if (receiptViewRef.current) {
      receiptViewRef.current.exportAllPDFs(selectedPrintEmployeeIds);
    } else {
      alert("O visualizador de recibos de vencimento ainda não foi inicializado completamente.");
    }
  };

  const toggleSelectAllPrint = () => {
    if (selectedPrintEmployeeIds.length === payrollRows.length) {
      setSelectedPrintEmployeeIds([]);
    } else {
      setSelectedPrintEmployeeIds(payrollRows.map(r => r.employee.id));
    }
  };

  const togglePrintEmployeeSelection = (id: string) => {
    setSelectedPrintEmployeeIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Totais Gerais para as estatísticas superiores do Dashboard
  const sumBaseSalaries = payrollRows.reduce((sum, r) => sum + r.proportionalSalary, 0);
  const sumTotalDeductions = payrollRows.reduce((sum, r) => sum + r.totalDeductions, 0);
  const sumNetPayments = payrollRows.reduce((sum, r) => sum + r.netToPay, 0);

  return (
    <div id="app-root-container" className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      
      {/* HEADER PRINCIPAL */}
      <header className="bg-slate-900 text-white shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo e identificação */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-md overflow-hidden p-0.5 shrink-0 select-none">
              <img 
                src={logoPng} 
                alt="Logotipo IP Vilankulo" 
                className="w-full h-full object-contain" 
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5 md:gap-2">
                <span className="text-[9px] bg-indigo-500/30 text-indigo-300 font-bold tracking-widest px-1.5 py-0.5 rounded-sm uppercase">Moçambique</span>
                <span className="text-[9px] bg-slate-800 text-slate-400 font-mono">v1.2.0</span>
                {isOnline ? (
                  <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-bold px-1.5 py-0.5 rounded-sm flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    ONLINE &bull; SEGURO LOCALMENTE
                  </span>
                ) : (
                  <span className="text-[9px] bg-amber-500/20 text-amber-300 font-bold px-1.5 py-0.5 rounded-sm flex items-center gap-1 animate-pulse">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-450"></span>
                    OFFLINE &bull; MODO LOCAL ATIVO
                  </span>
                )}
              </div>
              <h1 className="text-base font-bold tracking-tight text-white mt-0.5">
                {period.companyName}
              </h1>
            </div>
          </div>

          {/* Configuração do Período de Trabalho */}
          <div className="flex items-center gap-2 bg-slate-850 px-3 py-1.5 rounded-xl border border-slate-750 max-w-full">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            
            {isEditingPeriod ? (
              <form onSubmit={handleSavePeriodConfig} className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={tempCompanyName}
                  onChange={(e) => setTempCompanyName(e.target.value)}
                  placeholder="Nome Empresa"
                  className="bg-slate-800 text-white text-xs px-2 py-1 rounded border border-slate-700 w-36 focus:outline-none focus:border-indigo-500"
                />
                <select
                  value={tempMonth}
                  onChange={(e) => setTempMonth(e.target.value)}
                  className="bg-slate-800 text-white text-xs px-1.5 py-1 rounded border border-slate-700 focus:outline-none focus:border-indigo-500"
                >
                  {MESES_ANO.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
                <input
                  type="number"
                  value={tempYear}
                  onChange={(e) => setTempYear(parseInt(e.target.value) || 2025)}
                  className="bg-slate-800 text-white text-xs px-1.5 py-1 rounded border border-slate-700 w-16 focus:outline-none"
                />
                <button
                  id="save-period-btn"
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold px-2 py-1 rounded transition-colors cursor-pointer"
                >
                  Ok
                </button>
              </form>
            ) : (
              <div className="flex items-center justify-between gap-3 text-xs w-full">
                <div>
                  <span className="text-slate-400 mr-1">Folha de:</span>
                  <span className="font-bold text-slate-100">{period.month} de {period.year}</span>
                </div>
                <button
                  id="edit-period-btn"
                  onClick={() => {
                    setTempCompanyName(period.companyName);
                    setTempMonth(period.month);
                    setTempYear(period.year);
                    setIsEditingPeriod(true);
                  }}
                  className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Alterar</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* PAINEL DE PERFORMANCE / CARDS RESUMO */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* CARD 1: Nº COLABORADORES */}
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total de Colaboradores</span>
                <span className="text-xl font-bold text-slate-800 mt-1 block">{period.employees.length}</span>
              </div>
              <div className="w-9 h-9 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>

            {/* CARD 2: SALÁRIOS BRUTOS PROPORCIONAIS */}
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Acúmulo Vencimento Bruto</span>
                <span className="text-xl font-bold text-slate-800 mt-1 block">
                  {sumBaseSalaries.toLocaleString('pt-MZ', { style: 'currency', currency: 'MZN' })}
                </span>
              </div>
              <div className="w-9 h-9 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>

            {/* CARD 3: TOTAL DESCONTOS / RETENÇÕES */}
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Retido (IRPS + INSS)</span>
                <span className="text-xl font-bold text-red-600 mt-1 block">
                  {sumTotalDeductions.toLocaleString('pt-MZ', { style: 'currency', currency: 'MZN' })}
                </span>
              </div>
              <div className="w-9 h-9 bg-red-100 text-red-600 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-5 h-5" />
              </div>
            </div>

            {/* CARD 4: VALOR LÍQUIDO TOTAL */}
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Líquido Escopo Global</span>
                <span className="text-xl font-bold text-indigo-900 mt-1 block">
                  {sumNetPayments.toLocaleString('pt-MZ', { style: 'currency', currency: 'MZN' })}
                </span>
              </div>
              <div className="w-9 h-9 bg-indigo-100 text-indigo-700 rounded-lg flex items-center justify-center">
                <Percent className="w-5 h-5" />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* MAIN CONTAINER COM DUAS PÁGINAS (TABS DADOS & RECIBO) */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full space-y-6">
        
        {/* NAVEGAÇÃO ENTRE ABAS DO EXCEL E DADOS */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-slate-200 pb-2">
          
          {/* Abas simulando as opções do Excel */}
          <div className="flex bg-slate-200/60 p-1.5 rounded-xl border border-slate-250 self-start flex-wrap gap-1">
            <button
              id="tab-dados-btn"
              onClick={() => setActiveTab('dados')}
              className={`flex items-center gap-2 px-4 py-2 font-medium text-xs rounded-lg transition-colors cursor-pointer ${
                activeTab === 'dados'
                  ? 'bg-white text-slate-800 shadow-3xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              📊 Folha de Salários (Pág. Dados)
            </button>
            <button
              id="tab-recibo-btn"
              onClick={() => setActiveTab('recibo')}
              className={`flex items-center gap-2 px-4 py-2 font-medium text-xs rounded-lg transition-colors cursor-pointer ${
                activeTab === 'recibo'
                  ? 'bg-white text-slate-800 shadow-3xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              📄 Recibo de Salário (Pág. Recibo)
            </button>
          </div>

          {/* Botões de Ação para Adicionar Colaborador ou Descarregar */}
          <div className="flex gap-2">
            {activeTab === 'dados' && (
              <button
                id="add-employee-main-btn"
                onClick={handleOpenAdd}
                className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-755 text-white font-semibold text-xs rounded-xl shadow-3xs transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Adicionar Colaborador</span>
              </button>
            )}
            {activeTab === 'recibo' && (
              <>
                <button
                  id="download-excel-main-btn"
                  onClick={triggerExcelDownload}
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-755 text-white font-semibold text-xs rounded-xl shadow-3xs transition-all cursor-pointer"
                  title="Baixar planilha de salários em formato .xlsx do Excel de forma idêntica ao modelo"
                >
                  <Download className="w-4 h-4" />
                  <span>Descarregar Excel (.xlsx)</span>
                </button>
                <button
                  id="download-pdfs-main-btn"
                  onClick={triggerPrintSelector}
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-755 text-white font-semibold text-xs rounded-xl shadow-3xs transition-all cursor-pointer"
                  title="Selecionar e descarregar recibos em formato PDF de forma direta"
                >
                  <FileDown className="w-4 h-4" />
                  <span>Descarregar PDFs</span>
                </button>
                <button
                  id="print-single-pdf-main-btn"
                  disabled={!selectedEmployeeId}
                  onClick={() => {
                    if (receiptViewRef.current) {
                      receiptViewRef.current.printSingleReceipt();
                    }
                  }}
                  className={`flex items-center justify-center gap-1.5 px-4 py-2.5 ${
                    !selectedEmployeeId ? 'bg-slate-300 cursor-not-allowed opacity-50' : 'bg-indigo-600 hover:bg-indigo-755 cursor-pointer'
                  } text-white font-semibold text-xs rounded-xl shadow-3xs transition-all`}
                  title="Abrir diálogo de impressão do sistema para o recibo do colaborador selecionado"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimir PDF</span>
                </button>
              </>
            )}
          </div>

        </div>

        {/* CONTEÚDO DA ABA SELECIONADA */}
        <div className="space-y-6">
          {/* Aba Dados */}
          <div className={activeTab === 'dados' ? 'block' : 'hidden'}>
            <motion.div
              key="tab-dados"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15 }}
              className="space-y-6"
            >
              {period.employees.length === 0 ? (
                <div className="bg-white border rounded-2xl p-12 text-center text-slate-500 flex flex-col items-center max-w-lg mx-auto shadow-3xs">
                  <Users className="w-12 h-12 text-slate-300 mb-4" />
                  <h3 className="font-bold text-slate-700 text-sm">Nenhum Colaborador Cadastrado</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm">Adicione os dados do primeiro trabalhador informando o NUIT, INSS, salário base, subsídio e deduções.</p>
                  <button
                    id="add-first-employee-btn"
                    onClick={handleOpenAdd}
                    className="mt-5 flex items-center gap-1 px-4 py-2 bg-indigo-600 text-white font-semibold text-xs rounded-lg hover:bg-indigo-700 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Cadastrar Primeiro Trabalhador</span>
                  </button>
                </div>
              ) : (
                <>
                  {/* Tabela dos Colaboradores */}
                  <EmployeeTable
                    rows={payrollRows}
                    selectedEmployeeId={selectedEmployeeId}
                    onSelectEmployee={(id) => {
                      setSelectedEmployeeId(id);
                      setActiveTab('recibo'); // Auto direciona para o recibo ao selecionar
                    }}
                    onEditEmployee={handleOpenEdit}
                    onDeleteEmployee={handleDeleteEmployee}
                    inssOnTotal={inssOnTotal}
                    onToggleInssConfig={() => setInssOnTotal(!inssOnTotal)}
                    recycledEmployees={recycledEmployees}
                    onRestoreEmployee={handleRestoreEmployee}
                    onEmptyRecycleBin={handleEmptyRecycleBin}
                  />

                  {/* Informações Tributárias e Práticas */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-5 text-xs text-slate-700 space-y-2">
                      <div className="flex items-center gap-2 text-indigo-800 font-bold uppercase tracking-wider text-[10px] mb-1">
                        <BookOpen className="w-4 h-4" />
                        <span>Sistemática de Cálculo do Recibo</span>
                      </div>
                      <p>
                        A folha está programada conforme leis laborais em vigor:
                      </p>
                      <ul className="list-disc pl-5 space-y-1 text-slate-600">
                        <li><strong>Trabalho Noturno (opcional):</strong> Calculado sob o salário bruto na base de <code>(Salário Base / 30) × 20 dias × 25%</code>.</li>
                        <li><strong>Salário Proporcional:</strong> Se o número de dias trabalhados mudar, o salário bruto mensal varia (salário bruto base dividido por 30 multiplicado pelos dias).</li>
                        <li><strong>INSS Obrigatório (3%):</strong> Descontado automaticamente do Salário Bruto Proporcional com opção de reter sobre a remuneração total.</li>
                        <li><strong>Dedução IRPS:</strong> Desconto de imposto calculado com base no preenchimento de % IRPS sobre o Primeiro Total.</li>
                      </ul>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-5 text-xs text-slate-500 space-y-3">
                      <div className="flex items-center gap-2 text-slate-700 font-bold uppercase tracking-widest text-[9px]">
                        <Info className="w-4 h-4" />
                        <span>Como exportar perfeitamente para Excel?</span>
                      </div>
                      <p className="leading-relaxed">
                        Ao clicar no botão <strong>Descarregar Excel</strong>, o sistema cria um livro de cálculo multi-folha autêntico contendo a planilha de dados completa com as somatórias automáticas nas células no primeiro plano (Folha de Salários) e um demonstrativo impresso do recibo sob medida do trabalhador selecionado no segundo plano.
                      </p>
                      <p className="leading-relaxed border-t border-slate-100 pt-2.5">
                        * O imposto e o agregado familiar não interferem nas somatórias obrigatórias de retenção automática de 3% à segurança social como determinado no modelo da planilha real.
                      </p>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </div>

          {/* Aba Recibo (Mantida montada off-screen para permitir que o gerador de PDF leia a qualquer momento do Header) */}
          <div className={activeTab === 'recibo' ? 'block' : 'absolute -left-[50000px] -top-[50000px] w-full max-w-7xl opacity-0 pointer-events-none'}>
            <motion.div
              key="tab-recibo"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15 }}
              className="space-y-6"
            >
              {period.employees.length === 0 ? (
                <div className="bg-white border rounded-2xl p-12 text-center text-slate-500 max-w-lg mx-auto shadow-3xs">
                  <Users className="w-12 h-12 text-slate-300 mb-4 mx-auto" />
                  <span className="font-bold text-slate-700 block">Nenhum Recibo Disponível</span>
                  <p className="text-xs text-slate-400 mt-1">É necessário registrar ou selecionar colaboradores na primeira página (Folha de Salários).</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                  
                  {/* Caixa de seleção rápida no lado do recibo */}
                  <div className="lg:col-span-1 bg-white p-4 rounded-xl border border-slate-200 h-fit space-y-3.5 shadow-3xs">
                    <div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Selecionar Trabalhador</span>
                      <p className="text-xs text-slate-500 mb-2">Selecione para refletir os valores individuais no recibo ao lado:</p>
                    </div>
                    
                    <div className="space-y-1.5">
                      {payrollRows.map(row => (
                        <div
                          key={row.employee.id}
                          className={`group w-full flex items-center justify-between p-2 rounded-lg text-xs transition-all border ${
                            row.employee.id === selectedEmployeeId
                              ? 'bg-indigo-55/60 border-indigo-200 text-indigo-950 font-semibold'
                              : 'hover:bg-slate-50 border-slate-100 text-slate-650'
                          }`}
                        >
                          <button
                            id={`select-emp-${row.employee.id}`}
                            onClick={() => setSelectedEmployeeId(row.employee.id)}
                            className="flex-1 text-left min-w-0 pr-1.5 cursor-pointer outline-none focus:outline-none"
                          >
                            <span className="truncate block font-medium">{row.employee.name}</span>
                            <span className={`text-[9.5px] uppercase block ${
                              row.employee.id === selectedEmployeeId ? 'text-indigo-650' : 'text-slate-400'
                            }`}>
                              {row.employee.category}
                            </span>
                          </button>
                          
                          <button
                            id={`delete-sidebar-emp-${row.employee.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteEmployee(row.employee.id);
                            }}
                            className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 focus:outline-none cursor-pointer shrink-0"
                            title="Remover Colaborador"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {recycledEmployees.length > 0 && (
                      <div className="pt-3.5 border-t border-slate-200 mt-4 animate-fadeIn">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                            ♻️ Lata de Reciclagem ({recycledEmployees.length})
                          </span>
                          <button
                            onClick={handleEmptyRecycleBin}
                            className="text-[9px] text-red-500 hover:text-red-700 transition-colors p-0 cursor-pointer font-semibold"
                            title="Limpar lixeira permanentemente"
                          >
                            Limpar Tudo
                          </button>
                        </div>
                        <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-0.5">
                          {recycledEmployees.map((emp) => (
                            <div key={emp.id} className="flex items-center justify-between p-1.5 bg-slate-50 hover:bg-slate-100 rounded-lg border border-dashed border-slate-200 text-[11px] text-slate-700">
                              <span className="truncate pr-1 font-medium">{emp.name}</span>
                              <button
                                onClick={() => handleRestoreEmployee(emp.id)}
                                className="px-1.5 py-0.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 hover:text-emerald-800 rounded font-semibold text-[9.5px] cursor-pointer shrink-0 transition-colors"
                              >
                                Restaurar
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Recibo de Vencimento Físico */}
                  <div className="lg:col-span-3">
                    {activeRow ? (
                      <ReceiptView
                        ref={receiptViewRef}
                        row={activeRow}
                        period={period}
                        onDownload={triggerExcelDownload}
                        onDeleteEmployee={handleDeleteEmployee}
                        onEditEmployee={(emp) => {
                          setEditingEmployee(emp);
                          setIsModalOpen(true);
                        }}
                        payrollRows={payrollRows}
                        onSelectEmployee={setSelectedEmployeeId}
                        onTriggerPdfSelector={triggerPrintSelector}
                      />
                    ) : (
                      <div className="bg-white p-8 rounded-xl border border-dashed border-slate-300 text-center text-slate-500">
                        Nenhum colaborador selecionado.
                      </div>
                    )}
                  </div>

                </div>
              )}
            </motion.div>
          </div>
        </div>

      </main>

      {/* FOOTER */}
      <footer className="bg-slate-900 border-t border-slate-800 py-6 mt-12 text-xs text-slate-450">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <p className="font-semibold text-slate-300">Gestão de Salários e Recibos — Moçambique</p>
            <p className="text-[11px] text-slate-500 mt-1">Concebido para processamento automático de folha de remuneração e preenchimento de recibos de vencimento.</p>
          </div>
          <div className="text-[11px] text-slate-500 font-mono">
            Instituto Politécnico de Vilankulo &middot; {period.year}
          </div>
        </div>
      </footer>

      {/* MODAL DE CADASTRAR/EDITAR COLABORADORES */}
      <EmployeeFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveEmployee}
        editingEmployee={editingEmployee}
      />

      {/* MODAL DE SELEÇÃO DE RECIBOS PARA DESCARREGAR EM PDF */}
      {isPrintSelectorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            id="print-selector-backdrop"
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-200"
            onClick={() => setIsPrintSelectorOpen(false)}
          />

          {/* Box */}
          <div 
            id="print-selector-modal"
            className="relative bg-white rounded-2xl shadow-xl border border-slate-200 flex flex-col max-h-[85vh] w-full max-w-xl overflow-hidden animate-in fade-in duration-200"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 p-5 bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <FileDown className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">
                    Selecione os Recibos para Descarregar (PDF)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Escolha de quais colaboradores deseja descarregar os recibos em formato PDF de forma direta.
                  </p>
                </div>
              </div>
              <button
                id="close-print-selector-btn"
                onClick={() => setIsPrintSelectorOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Barra de Pesquisa e Opções Rápidas */}
            <div className="p-4 border-b border-slate-100 bg-white space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Pesquisar por nome ou categoria..."
                  value={printSearchQuery}
                  onChange={(e) => setPrintSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
                />
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                <div>
                  <span>Selecionados: </span>
                  <span className="font-bold text-slate-800">{selectedPrintEmployeeIds.length}</span>
                  <span> de </span>
                  <span className="font-bold text-slate-800">{payrollRows.length}</span>
                </div>
                <button
                  type="button"
                  onClick={toggleSelectAllPrint}
                  className="font-semibold text-indigo-600 hover:text-indigo-750 cursor-pointer transition-colors"
                >
                  {selectedPrintEmployeeIds.length === payrollRows.length ? "Desmarcar Todos" : "Selecionar Todos"}
                </button>
              </div>
            </div>

            {/* Lista de Colaboradores */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-slate-50/50 max-h-[45vh]">
              {payrollRows.filter(r => {
                const q = printSearchQuery.toLowerCase();
                return r.employee.name.toLowerCase().includes(q) || 
                       r.employee.category.toLowerCase().includes(q);
              }).length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500 bg-white rounded-xl border border-dashed border-slate-200">
                  Nenhum colaborador encontrado com "{printSearchQuery}".
                </div>
              ) : (
                payrollRows
                  .filter(r => {
                    const q = printSearchQuery.toLowerCase();
                    return r.employee.name.toLowerCase().includes(q) || 
                           r.employee.category.toLowerCase().includes(q);
                  })
                  .map((rowItem) => {
                    const isChecked = selectedPrintEmployeeIds.includes(rowItem.employee.id);
                    return (
                      <div
                        key={rowItem.employee.id}
                        onClick={() => togglePrintEmployeeSelection(rowItem.employee.id)}
                        className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer select-none bg-white ${
                          isChecked 
                            ? 'border-indigo-200 bg-indigo-50/10 hover:bg-indigo-50/20' 
                            : 'border-slate-100 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          {/* Checkbox customizado */}
                          <div className={`w-4 h-4 rounded flex items-center justify-center border transition-all ${
                            isChecked 
                              ? 'bg-indigo-600 border-indigo-600 text-white' 
                              : 'border-slate-300 bg-white'
                          }`}>
                            {isChecked && (
                              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-2.5 h-2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                              </svg>
                            )}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-800">{rowItem.employee.name}</p>
                            <p className="text-[10px] text-slate-500 mt-0.5">{rowItem.employee.category}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-mono font-bold text-slate-700">
                            {rowItem.netToPay.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MT
                          </p>
                          <p className="text-[9px] text-slate-400 mt-0.5">S. Líquido</p>
                        </div>
                      </div>
                    );
                  })
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-slate-100 p-4 bg-slate-50 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsPrintSelectorOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmPrint}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-755 text-white font-bold text-xs rounded-xl shadow-3xs hover:shadow-2xs transition-all flex items-center gap-2 cursor-pointer"
              >
                <FileDown className="w-4 h-4" />
                <span>Descarregar ({selectedPrintEmployeeIds.length})</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
