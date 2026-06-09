/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Employee } from '../types';
import { X, Save, UserPlus, Info } from 'lucide-react';

interface EmployeeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (employee: Employee) => void;
  editingEmployee: Employee | null;
}

export default function EmployeeFormModal({
  isOpen,
  onClose,
  onSave,
  editingEmployee
}: EmployeeFormModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [nuit, setNuit] = useState('');
  const [inssNumber, setInssNumber] = useState('');
  
  // Retribuições
  const [baseSalary, setBaseSalary] = useState<number>(1000);
  const [liaisonSubsidy, setLiaisonSubsidy] = useState<number>(0);
  const [daysWorked, setDaysWorked] = useState<number>(30);
  
  // Opcionais
  const [hasNightShift, setHasNightShift] = useState(false);
  
  // Adicionais manuscritas
  const [retroactiveSalary, setRetroactiveSalary] = useState<number>(0);
  const [extraHours, setExtraHours] = useState<number>(0);
  const [unpaidVacation, setUnpaidVacation] = useState<number>(0);
  
  // Aumentos adicionais customizados
  const [customIncreases, setCustomIncreases] = useState<Employee['customIncreases']>([]);
  
  // Sociais
  const [familySize, setFamilySize] = useState<number>(0);
  const [civilStatus, setCivilStatus] = useState<Employee['civilStatus']>('Solteiro');
  
  // Descontos
  const [irpsPercent, setIrpsPercent] = useState<number>(0);
  const [advancesAndOthers, setAdvancesAndOthers] = useState<number>(0);

  // Descontos adicionais customizados
  const [customDiscounts, setCustomDiscounts] = useState<Employee['customDiscounts']>([]);

  // Sincroniza dados com o colaborador em edição
  useEffect(() => {
    if (editingEmployee) {
      setName(editingEmployee.name);
      setCategory(editingEmployee.category);
      setNuit(editingEmployee.nuit);
      setInssNumber(editingEmployee.inssNumber);
      setBaseSalary(editingEmployee.baseSalary);
      setLiaisonSubsidy(editingEmployee.liaisonSubsidy);
      setDaysWorked(editingEmployee.daysWorked);
      setHasNightShift(editingEmployee.hasNightShift);
      setRetroactiveSalary(editingEmployee.retroactiveSalary);
      setExtraHours(editingEmployee.extraHours);
      setUnpaidVacation(editingEmployee.unpaidVacation);
      setCustomIncreases(editingEmployee.customIncreases || []);
      setFamilySize(editingEmployee.familySize);
      setCivilStatus(editingEmployee.civilStatus);
      setIrpsPercent(editingEmployee.irpsPercent);
      setAdvancesAndOthers(editingEmployee.advancesAndOthers);
      setCustomDiscounts(editingEmployee.customDiscounts || []);
    } else {
      // Valores padrão para novo colaborador
      setName('');
      setCategory('');
      setNuit('');
      setInssNumber('');
      setBaseSalary(1000);
      setLiaisonSubsidy(0);
      setDaysWorked(30);
      setHasNightShift(false);
      setRetroactiveSalary(0);
      setExtraHours(0);
      setUnpaidVacation(0);
      setCustomIncreases([]);
      setFamilySize(1);
      setCivilStatus('Solteiro');
      setIrpsPercent(0);
      setAdvancesAndOthers(0);
      setCustomDiscounts([]);
    }
  }, [editingEmployee, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const savedData: Employee = {
      id: editingEmployee ? editingEmployee.id : Math.random().toString(36).substring(2, 9),
      name: name.trim(),
      category: category.trim() || 'Geral',
      nuit: nuit.trim(),
      inssNumber: inssNumber.trim(),
      baseSalary: Number(baseSalary) || 0,
      liaisonSubsidy: Number(liaisonSubsidy) || 0,
      daysWorked: Number(daysWorked) ?? 30,
      hasNightShift,
      retroactiveSalary: Number(retroactiveSalary) || 0,
      extraHours: Number(extraHours) || 0,
      unpaidVacation: Number(unpaidVacation) || 0,
      customIncreases,
      familySize: Number(familySize) || 0,
      civilStatus,
      irpsPercent: Number(irpsPercent) || 0,
      advancesAndOthers: Number(advancesAndOthers) || 0,
      customDiscounts
    };

    onSave(savedData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        id="modal-backdrop"
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-subtle transition-opacity duration-200"
        onClick={onClose}
      />

      {/* Box */}
      <div 
        id="employee-form-modal"
        className="relative bg-white rounded-2xl shadow-xl border border-slate-200 flex flex-col max-h-[90vh] w-full max-w-4xl overflow-hidden animate-in fade-in duration-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 p-5 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <UserPlus className="w-5 h-5 text-indigo-600" />
            <div>
              <h3 className="text-base font-bold text-slate-800">
                {editingEmployee ? '📝 Editar Dados do Colaborador' : '✨ Adicionar Novo Trabalhador'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Preencha os campos para atualizar os totais ou gerar o recibo eletrónico.</p>
            </div>
          </div>
          <button
            id="close-modal-btn"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Sessão 1: Informações de Identificação e Sociais */}
          <div>
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block mb-3 border-b border-indigo-100 pb-1">
              1. Identificação Fiscal & Social
            </span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Nome Completo *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Amade Abdul"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Ocupação / Categoria Profissional</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Ex: Técnico Administrativo"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Número NUIT (Fiscal)</label>
                <input
                  type="text"
                  value={nuit}
                  onChange={(e) => setNuit(e.target.value)}
                  placeholder="9 Dígitos"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg font-mono focus:outline-none focus:border-indigo-500 text-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Nº Contribuinte / INSS</label>
                <input
                  type="text"
                  value={inssNumber}
                  onChange={(e) => setInssNumber(e.target.value)}
                  placeholder="Ex: IN-2023-..."
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg font-mono focus:outline-none focus:border-indigo-500 text-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 font-sans">Agregado Familiar (Pessoas)</label>
                <input
                  type="number"
                  min="0"
                  value={familySize}
                  onChange={(e) => setFamilySize(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Estado Civil *</label>
                <select
                  value={civilStatus}
                  onChange={(e) => setCivilStatus(e.target.value as Employee['civilStatus'])}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800"
                >
                  <option value="Solteiro">Solteiro(a)</option>
                  <option value="Casado">Casado(a)</option>
                  <option value="Divorciado">Divorciado(a)</option>
                  <option value="Viúvo">Viúvo(a)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Sessão 2: Retribuições (Salário Bruto e Benefícios) */}
          <div>
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest block mb-3 border-b border-emerald-100 pb-1">
              2. Remuneração Base e Benefícios (Regalias)
            </span>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Salário Base Mensal (30 dias) *</label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={baseSalary || ''}
                    onChange={(e) => setBaseSalary(Math.max(0, parseFloat(e.target.value) || 0))}
                    placeholder="0.00"
                    className="w-full text-xs pl-3 pr-10 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800 font-mono text-right"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400 text-[10px] font-bold">MZN</div>
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Subsídio de Chefia (Manual)</label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={liaisonSubsidy || ''}
                    onChange={(e) => setLiaisonSubsidy(Math.max(0, parseFloat(e.target.value) || 0))}
                    placeholder="0.00"
                    className="w-full text-xs pl-3 pr-10 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800 font-mono text-right"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400 text-[10px] font-bold">MZN</div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Dias Trabalhados</label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={daysWorked}
                  onChange={(e) => setDaysWorked(Math.min(30, Math.max(1, parseInt(e.target.value) || 0)))}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800 font-mono"
                />
              </div>

              {/* Trabalho Noturno Toggle */}
              <div className="flex flex-col justify-end">
                <div className="flex items-center gap-2.5 h-10 px-1">
                  <input
                    type="checkbox"
                    id="hasNightShift"
                    checked={hasNightShift}
                    onChange={(e) => setHasNightShift(e.target.checked)}
                    className="w-4.5 h-4.5 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                  />
                  <label htmlFor="hasNightShift" className="text-xs font-semibold text-slate-700 cursor-pointer">
                    Trabalho Noturno (25%)
                  </label>
                </div>
              </div>
            </div>
            
            {hasNightShift && (
              <div className="bg-slate-50 p-2.5 rounded-lg text-[10px] text-slate-500 flex items-center gap-1.5 mt-3 border border-slate-100">
                <Info className="w-3.5 h-3.5 text-slate-400" />
                <span>
                  O trabalho noturno será calculado como: <strong>(Salário Proporcional / 30) × 20 × 25%</strong>, proporcional aos dias trabalhados.
                </span>
              </div>
            )}
          </div>

          {/* Sessão 3: Valores Manuais Adicionais */}
          <div>
            <span className="text-xs font-bold text-sky-600 uppercase tracking-widest block mb-3 border-b border-sky-100 pb-1">
              3. Outras Retribuições (Inseridas Manualmente)
            </span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Retroativos de Salário</label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={retroactiveSalary || ''}
                    onChange={(e) => setRetroactiveSalary(Math.max(0, parseFloat(e.target.value) || 0))}
                    placeholder="0.00"
                    className="w-full text-xs pl-3 pr-10 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800 font-mono text-right"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400 text-[10px] font-bold">MZN</div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 font-sans">Trabalho Extraordinário (Horas Extras)</label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={extraHours || ''}
                    onChange={(e) => setExtraHours(Math.max(0, parseFloat(e.target.value) || 0))}
                    placeholder="0.00"
                    className="w-full text-xs pl-3 pr-10 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800 font-mono text-right"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400 text-[10px] font-bold">MZN</div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 font-sans">Férias Não Gozadas</label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={unpaidVacation || ''}
                    onChange={(e) => setUnpaidVacation(Math.max(0, parseFloat(e.target.value) || 0))}
                    placeholder="0.00"
                    className="w-full text-xs pl-3 pr-10 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800 font-mono text-right"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400 text-[10px] font-bold">MZN</div>
                </div>
              </div>
            </div>

            {/* Aumentos adicionais dinâmicos */}
            <div className="mt-4 space-y-3 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-slate-550 uppercase tracking-wider font-sans">
                  💎 Aumentos Customizados Adicionais (Ajustes de Salário / Prémios) ({customIncreases?.length || 0})
                </span>
                <button
                  type="button"
                  onClick={() => setCustomIncreases(prev => [...(prev || []), { id: Math.random().toString(36).substring(2, 9), name: '', value: 0 }])}
                  className="px-2.5 py-1 bg-sky-55 hover:bg-sky-100 text-sky-700 hover:text-sky-850 text-[10px] font-bold rounded-lg border border-sky-200 transition-all cursor-pointer flex items-center gap-1 active:scale-95"
                >
                  <span>➕ Adicionar Rubrica</span>
                </button>
              </div>

              {(!customIncreases || customIncreases.length === 0) ? (
                <p className="text-[10px] text-slate-400 italic">Nenhum aumento customizado adicional registado.</p>
              ) : (
                <div className="space-y-2">
                  {customIncreases.map((item) => (
                    <div key={item.id} className="flex gap-2 items-center bg-white p-2.5 rounded-xl border border-slate-150 shadow-3xs animate-in slide-in-from-top-2 duration-150">
                      <div className="flex-1">
                        <input
                          type="text"
                          required
                          placeholder="Descrição (Ex: Prémio, Bónus, Ajuste de Vencimento, Cesta Básica, etc.)"
                          className="w-full text-xs px-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800 font-bold"
                          value={item.name}
                          onChange={(e) => {
                            const valStr = e.target.value;
                            setCustomIncreases(prev => prev?.map(c => c.id === item.id ? { ...c, name: valStr } : c));
                          }}
                        />
                      </div>
                      <div className="relative w-36 shrink-0">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          required
                          placeholder="0.00"
                          className="w-full text-xs pl-3 pr-10 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800 font-mono text-right"
                          value={item.value || ''}
                          onChange={(e) => {
                            const num = Math.max(0, parseFloat(e.target.value) || 0);
                            setCustomIncreases(prev => prev?.map(c => c.id === item.id ? { ...c, value: num } : c));
                          }}
                        />
                        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400 text-[10px] font-bold">MZN</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCustomIncreases(prev => prev?.filter(c => c.id !== item.id))}
                        className="p-1.5 bg-red-50 hover:bg-red-100 text-red-650 rounded-lg transition-colors cursor-pointer"
                        title="Remover rubrica"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <p className="text-[10px] text-slate-400 italic mt-2.5">
              * O Primeiro Total bruto somará o Salário Ilíquido com Retroativos, Horas Extras, Férias Não Gozadas e todos os aumentos customizados registados.
            </p>
          </div>

          {/* Sessão 4: Descontos e deduções */}
          <div>
            <span className="text-xs font-bold text-red-600 uppercase tracking-widest block mb-3 border-b border-red-100 pb-1">
              4. Descontos, Impostos e Deduções
            </span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Percentagem IRPS (%)</label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={irpsPercent || ''}
                    onChange={(e) => setIrpsPercent(Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)))}
                    placeholder="Ex: 10.00"
                    className="w-full text-xs pl-3 pr-10 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800 font-mono text-right"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400 text-xs font-bold">%</div>
                </div>
                <p className="text-[10px] text-slate-400 mt-1 font-sans">
                  A taxa é multiplicada pelo Primeiro Total e reduzida do saldo líquido automaticamente.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 font-sans">Adiantamento de Salário / Outros Descontos</label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={advancesAndOthers || ''}
                    onChange={(e) => setAdvancesAndOthers(Math.max(0, parseFloat(e.target.value) || 0))}
                    placeholder="0.00"
                    className="w-full text-xs pl-3 pr-10 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800 font-mono text-right"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400 text-[10px] font-bold">MZN</div>
                </div>
                <p className="text-[10px] text-slate-400 mt-1 font-sans">
                  Este adiantamento ou desconto não obrigatório é deduzido do último total a receber.
                </p>
              </div>
            </div>

            {/* Descontos adicionais dinâmicos */}
            <div className="mt-4 space-y-3 bg-red-50/10 p-4 rounded-xl border border-red-100/50">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-red-650 uppercase tracking-wider font-sans flex items-center gap-1">
                  🛑 Descontos Customizados Adicionais (Outras Deduções / Sindicatos) ({customDiscounts?.length || 0})
                </span>
                <button
                  type="button"
                  onClick={() => setCustomDiscounts(prev => [...(prev || []), { id: Math.random().toString(36).substring(2, 9), name: '', value: 0 }])}
                  className="px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-700 hover:text-red-850 text-[10px] font-bold rounded-lg border border-red-200 transition-all cursor-pointer flex items-center gap-1 active:scale-95 animate-scale"
                >
                  <span>➕ Adicionar Desconto</span>
                </button>
              </div>

              {(!customDiscounts || customDiscounts.length === 0) ? (
                <p className="text-[10px] text-slate-400 italic">Nenhum desconto customizado adicional registrado.</p>
              ) : (
                <div className="space-y-2">
                  {customDiscounts.map((item) => (
                    <div key={item.id} className="flex gap-2 items-center bg-white p-2.5 rounded-xl border border-slate-150 shadow-3xs animate-in slide-in-from-top-2 duration-150">
                      <div className="flex-1">
                        <input
                          type="text"
                          required
                          placeholder="Descrição (Ex: Sindicato, Empréstimo, Faltas, Indemnizações, etc.)"
                          className="w-full text-xs px-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800 font-bold"
                          value={item.name}
                          onChange={(e) => {
                            const valStr = e.target.value;
                            setCustomDiscounts(prev => prev?.map(c => c.id === item.id ? { ...c, name: valStr } : c));
                          }}
                        />
                      </div>
                      <div className="relative w-36 shrink-0">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          required
                          placeholder="0.00"
                          className="w-full text-xs pl-3 pr-10 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800 font-mono text-right"
                          value={item.value || ''}
                          onChange={(e) => {
                            const num = Math.max(0, parseFloat(e.target.value) || 0);
                            setCustomDiscounts(prev => prev?.map(c => c.id === item.id ? { ...c, value: num } : c));
                          }}
                        />
                        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400 text-[10px] font-bold">MZN</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCustomDiscounts(prev => prev?.filter(c => c.id !== item.id))}
                        className="p-1.5 bg-red-50 hover:bg-red-100 text-red-650 rounded-lg transition-colors cursor-pointer"
                        title="Remover desconto"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="bg-red-50/50 p-2.5 rounded-lg text-[10px] text-red-750 flex items-center gap-1.5 mt-3.5 border border-red-100">
              <Info className="w-3.5 h-3.5 text-red-500" />
              <span>
                O valor do INSS (3%) é calculado e deduzido de forma totalmente automática a partir do salário bruto. Todos os descontos customizados serão somados ao total de descontos.
              </span>
            </div>
          </div>

        </form>

        {/* Footer */}
        <div className="border-t border-slate-100 p-5 bg-slate-50 flex justify-end gap-3.5">
          <button
            id="cancel-modal-btn"
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 font-medium text-xs rounded-lg transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            id="save-modal-btn"
            type="button"
            onClick={handleSubmit}
            className="flex items-center gap-1.5 px-5 py-2 bg-indigo-600 hover:bg-indigo-755 text-white font-semibold text-xs rounded-lg transition-colors shadow-3xs cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Salvar Alterações</span>
          </button>
        </div>
      </div>
    </div>
  );
}
