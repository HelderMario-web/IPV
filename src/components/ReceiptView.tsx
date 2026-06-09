/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PayrollRow, PayrollPeriod } from '../types';
import { numeroPorExtenso } from '../utils';
import { Printer, Download, Award, ShieldAlert, FileText, FileDown, Trash2, Folder, Edit } from 'lucide-react';

const logoPng = new URL('../assets/images/ip_vilankulo_logo_1780637011502.png', import.meta.url).href;

function oklchToRgb(l: number, c: number, h: number): [number, number, number] {
  if (isNaN(l)) l = 0;
  if (isNaN(c)) c = 0;
  if (isNaN(h)) h = 0;
  
  const hRad = (h * Math.PI) / 180;
  
  const L = l;
  const a = c * Math.cos(hRad);
  const b = c * Math.sin(hRad);
  
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855414 * b;
  
  const l3 = l_ * l_ * l_;
  const m3 = m_ * m_ * m_;
  const s3 = s_ * s_ * s_;
  
  const rL = +4.0767416621 * l3 - 3.3077115913 * m3 + 0.2310103632 * s3;
  const gL = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413166113 * s3;
  const bL = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.7076147010 * s3;
  
  const fn = (v: number) => {
    if (v <= 0.0031308) return 12.92 * v;
    return 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  };
  
  const r = Math.max(0, Math.min(255, Math.round(fn(rL) * 255)));
  const g = Math.max(0, Math.min(255, Math.round(fn(gL) * 255)));
  const bVal = Math.max(0, Math.min(255, Math.round(fn(bL) * 255)));
  
  return [r, g, bVal];
}

const rgbToHex = (r: number, g: number, b: number): string => {
  const componentToHex = (c: number) => {
    const hex = c.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return '#' + componentToHex(r) + componentToHex(g) + componentToHex(b);
};

const rgbaToHex = (r: number, g: number, b: number, a: number): string => {
  const componentToHex = (c: number) => {
    const hex = c.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  const alphaHex = Math.max(0, Math.min(255, Math.round(a * 255))).toString(16).padStart(2, '0');
  return '#' + componentToHex(r) + componentToHex(g) + componentToHex(b) + alphaHex;
};

const replaceColorFunctionsInText = (text: string, funcName: string, replacement: string | ((values: string) => string)): string => {
  let result = '';
  let index = 0;
  const searchStr = funcName + '(';
  
  while (true) {
    const found = text.indexOf(searchStr, index);
    if (found === -1) {
      result += text.substring(index);
      break;
    }
    
    // Adiciona o texto antes da função
    result += text.substring(index, found);
    
    // Encontra o parêntese de fecho correspondente considerando parênteses aninhados
    let parenCount = 1;
    let p = found + searchStr.length;
    while (p < text.length && parenCount > 0) {
      if (text[p] === '(') {
        parenCount++;
      } else if (text[p] === ')') {
        parenCount--;
      }
      p++;
    }
    
    if (parenCount === 0) {
      // Encontrou o bloco completo da função
      const content = text.substring(found + searchStr.length, p - 1).trim();
      if (typeof replacement === 'function') {
        result += replacement(content);
      } else {
        result += replacement;
      }
    } else {
      // Sem fecho correspondente, apenas anexa o resto
      result += text.substring(found);
      break;
    }
    index = p;
  }
  return result;
};

const convertOklchToRgbOrRgba = (content: string): string => {
  return 'rgb(76, 175, 80)';
};

const convertOklabToRgbOrRgba = (content: string): string => {
  return '#4CAF50';
};

const patchOklchAndOklab = (text: string): string => {
  let res = text;
  if (res.includes('oklch') || res.includes('OKLCH')) {
    res = replaceColorFunctionsInText(res, 'oklch', convertOklchToRgbOrRgba);
    res = replaceColorFunctionsInText(res, 'OKLCH', convertOklchToRgbOrRgba);
  }
  if (res.includes('oklab') || res.includes('OKLAB')) {
    res = replaceColorFunctionsInText(res, 'oklab', convertOklabToRgbOrRgba);
    res = replaceColorFunctionsInText(res, 'OKLAB', convertOklabToRgbOrRgba);
  }
  return res;
};

interface StylesheetPatch {
  sheet: CSSStyleSheet;
  tempStyleEl: HTMLStyleElement;
}

const patchAllDocumentStylesheets = async (): Promise<StylesheetPatch[]> => {
  const patches: StylesheetPatch[] = [];
  try {
    const allSheets: CSSStyleSheet[] = [];
    
    // 1. Coletar todas as folhas de estilo ativas no documento principal
    if (document.styleSheets) {
      for (let i = 0; i < document.styleSheets.length; i++) {
        allSheets.push(document.styleSheets[i]);
      }
    }
    
    // 2. Coletar todas as folhas de estilo adotadas (comuns em bundlers modernos e Tailwind)
    if ((document as any).adoptedStyleSheets) {
      const adopted = (document as any).adoptedStyleSheets;
      for (let i = 0; i < adopted.length; i++) {
        allSheets.push(adopted[i]);
      }
    }

    for (const sheet of allSheets) {
      if (sheet.disabled) continue;
      
      let originalCSS = '';
      try {
        const rules = sheet.cssRules || sheet.rules;
        if (rules) {
          for (let i = 0; i < rules.length; i++) {
            originalCSS += rules[i].cssText + '\n';
          }
        }
      } catch (e) {
        // Ignora erro de segurança CORS ao ler regras internas
      }

      // Tentar ler via fetch se for um link externo cujo cssRules não pôde ser lido
      if (!originalCSS && sheet.ownerNode instanceof HTMLLinkElement) {
        const linkEl = sheet.ownerNode;
        try {
          const response = await fetch(linkEl.href);
          if (response.ok) {
            originalCSS = await response.text();
          }
        } catch (err) {
          console.warn('Erro ao fazer fetch do link stylesheet:', linkEl.href, err);
        }
      }

      // Se temos o CSS original e contém oklch ou oklab
      const hasOkl = originalCSS && (
        originalCSS.includes('oklch') || 
        originalCSS.includes('oklab') || 
        originalCSS.includes('OKLCH') || 
        originalCSS.includes('OKLAB')
      );

      if (hasOkl) {
        const patchedCSS = patchOklchAndOklab(originalCSS);
        
        // Criar a tag <style> temporária com o CSS corrigido
        const tempStyle = document.createElement('style');
        tempStyle.setAttribute('data-temp-oklch-patch', 'true');
        tempStyle.textContent = patchedCSS;
        document.head.appendChild(tempStyle);
        
        // Desativar a folha original de forma invisível via CSSOM
        sheet.disabled = true;
        
        patches.push({
          sheet,
          tempStyleEl: tempStyle
        });
      }
    }
  } catch (err) {
    console.warn('Erro global ao patchear stylesheets:', err);
  }
  return patches;
};

const restoreAllDocumentStylesheets = (patches: StylesheetPatch[]) => {
  for (const patch of patches) {
    try {
      // Re-ativar folha original
      patch.sheet.disabled = false;
      
      // Remover folha temporária do DOM
      if (patch.tempStyleEl && patch.tempStyleEl.parentNode) {
        patch.tempStyleEl.parentNode.removeChild(patch.tempStyleEl);
      }
    } catch (e) {
      console.warn('Erro ao restaurar stylesheet:', e);
    }
  }
};

interface ReceiptCardContentProps {
  emp: any;
  row: any;
  period: PayrollPeriod;
  netPayWords: string;
}

const ReceiptCardContent: React.FC<ReceiptCardContentProps> = ({ emp, row, period, netPayWords }) => {
  return (
    <>
      {/* Cabeçalho do Recibo */}
      <div className="flex justify-between items-center border-b-2 border-dashed border-black pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-12 h-12 md:w-14 md:h-14 bg-white flex items-center justify-center p-0.5 shrink-0 overflow-hidden rounded-md select-none">
            <img 
              src={logoPng} 
              alt="Logo IP Vilankulo" 
              className="w-full h-full object-contain" 
              referrerPolicy="no-referrer"
            />
          </div>
          
          <div className="flex flex-col select-none text-left">
            <h1 className="text-sm font-extrabold text-black tracking-wider leading-none uppercase">
              Instituto Politécnico
            </h1>
            <span className="text-xs uppercase font-black text-black tracking-tight leading-tight mt-0.5">
              de Vilankulo
            </span>
            <p className="text-[9px] text-black font-extrabold font-mono tracking-wider mt-0.5 uppercase">
              VILANKULO, MOÇAMBIQUE
            </p>
          </div>
        </div>
        <div className="text-right">
          <span className="inline-block bg-white px-2.5 py-0.5 rounded-md text-[11px] font-bold text-black border border-black">
            RECIBO DE SALÁRIO
          </span>
          <div className="flex gap-3 mt-1.5 justify-end text-[10px] font-mono text-black font-bold">
            <div><span className="font-extrabold text-black">MÊS:</span> {period.month}</div>
            <div><span className="font-extrabold text-black">ANO:</span> {period.year}</div>
          </div>
        </div>
      </div>

      {/* Dados de Identificação */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 py-3 border-b border-black text-xs text-black font-bold">
        <div className="space-y-1">
          <div>
            <span className="font-extrabold text-black tracking-wide uppercase text-[9px]">Colaborador</span>
            <p className="font-black text-black text-sm mt-0.5">{emp.name.toUpperCase()}</p>
          </div>
          <div>
            <span className="font-extrabold text-black tracking-wide uppercase text-[9px]">Categoria Operacional</span>
            <p className="font-extrabold text-black mt-0.5">{emp.category.toUpperCase()}</p>
          </div>
        </div>
        <div className="space-y-1 md:text-right">
          <div>
            <span className="font-extrabold text-black tracking-wide uppercase text-[9px]">Nº de Identificação Fiscal (NUIT)</span>
            <p className="font-black font-mono text-black mt-0.5 tracking-wider">{emp.nuit || '--- --- ---'}</p>
          </div>
          <div>
            <span className="font-extrabold text-black tracking-wide uppercase text-[9px]">Nº de Beneficiário INSS</span>
            <p className="font-black font-mono text-black mt-0.5 tracking-wider">{emp.inssNumber || '--- --- ---'}</p>
          </div>
        </div>
      </div>

      {/* Tabela de Vencimentos e Descontos */}
      <div className="mt-3 border border-black rounded-lg overflow-hidden text-xs">
        <table className="w-full">
          <thead>
            <tr className="bg-white border-b border-black text-black font-extrabold uppercase tracking-wider text-[9px]">
              <th className="py-1.5 px-4 text-left">Rubrica / Vencimento / Benefício</th>
              <th className="py-1.5 px-3 text-center w-28">Dias/Referência</th>
              <th className="py-1.5 px-4 text-right w-36">Rendimentos (MZN)</th>
              <th className="py-1.5 px-4 text-right w-36">Deduções (MZN)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black font-mono text-black font-bold">
            {/* Rendimento: Salário Base Proporcional */}
            <tr>
              <td className="py-1.5 px-4 font-sans font-bold text-black">
                Salário Mensal Bruto Proporcional
                {emp.daysWorked < 30 && (
                  <span className="text-[10px] text-black font-sans block mt-0.5 font-bold">
                    (Reduzido proporcionalmente para {emp.daysWorked} dias)
                  </span>
                )}
              </td>
              <td className="py-1.5 px-3 text-center text-black font-bold">{emp.daysWorked} dias / 30</td>
              <td className="py-1.5 px-4 text-right text-black font-bold">
                {row.proportionalSalary.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
              <td className="py-1.5 px-4 text-right text-black font-bold">-</td>
            </tr>

            {/* Rendimento: Subsídio Chefia */}
            {emp.liaisonSubsidy > 0 && (
              <tr>
                <td className="py-1.5 px-4 font-sans font-bold text-black flex items-center gap-1.5 border-t border-black">
                  <Award className="w-3.5 h-3.5 text-black" />
                  Subsídio de Chefia
                </td>
                <td className="py-1.5 px-3 text-center text-black font-bold">Fixo</td>
                <td className="py-1.5 px-4 text-right text-black font-bold">
                  {emp.liaisonSubsidy.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
                <td className="py-1.5 px-4 text-right text-black font-bold">-</td>
              </tr>
            )}

            {/* Rendimento: Trabajo Noturno */}
            {emp.hasNightShift && (
              <tr>
                <td className="py-1.5 px-4 font-sans font-bold text-black text-left">
                  <span>Trabalho Noturno (Reduzido a 25%)</span>
                  <span className="text-[9px] text-black block mt-0.5 font-bold font-sans">
                    Fórmula: (Sal. Bruto / 30) × 20 × 25%
                  </span>
                </td>
                <td className="py-1.5 px-3 text-center text-black font-bold">Sim / Atribuído</td>
                <td className="py-1.5 px-4 text-right text-black font-bold">
                  {row.nightShiftValue.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
                <td className="py-1.5 px-4 text-right text-black font-bold">-</td>
              </tr>
            )}

            {/* Rendimento: Retroativos */}
            {emp.retroactiveSalary > 0 && (
              <tr>
                <td className="py-1.5 px-4 font-sans font-bold text-black text-left">Retroativos do Salário</td>
                <td className="py-1.5 px-3 text-center text-black font-bold">Manual</td>
                <td className="py-1.5 px-4 text-right text-black font-bold">
                  {emp.retroactiveSalary.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
                <td className="py-1.5 px-4 text-right text-black font-bold">-</td>
              </tr>
            )}

            {/* Rendimento: Trabalho Extra */}
            {emp.extraHours > 0 && (
              <tr>
                <td className="py-1.5 px-4 font-sans font-bold text-black text-left">Trabalho Extraordinário / Horas Extras</td>
                <td className="py-1.5 px-3 text-center text-black font-bold">Manual</td>
                <td className="py-1.5 px-4 text-right text-black font-bold">
                  {emp.extraHours.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
                <td className="py-1.5 px-4 text-right text-black font-bold">-</td>
              </tr>
            )}

            {/* Rendimento: Férias não gozadas */}
            {emp.unpaidVacation > 0 && (
              <tr>
                <td className="py-1.5 px-4 font-sans font-bold text-black text-left">Férias Não Gozadas</td>
                <td className="py-1.5 px-3 text-center text-black font-bold">Manual</td>
                <td className="py-1.5 px-4 text-right text-black font-bold">
                  {emp.unpaidVacation.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
                <td className="py-1.5 px-4 text-right text-black font-bold">-</td>
              </tr>
            )}

            {/* Rendimento: Aumentos Customizados */}
            {emp.customIncreases && emp.customIncreases.map((item: any) => (
              <tr key={item.id}>
                <td className="py-1.5 px-4 font-sans font-bold text-black text-left">{item.name}</td>
                <td className="py-1.5 px-3 text-center text-black font-bold">Manual</td>
                <td className="py-1.5 px-4 text-right text-black font-bold">
                  {item.value.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
                <td className="py-1.5 px-4 text-right text-black font-bold">-</td>
              </tr>
            ))}

            {/* Desconto: IRPS */}
            {row.irpsDeduction > 0 && (
              <tr>
                <td className="py-1.5 px-4 font-sans font-bold text-black">
                  Dedução de Imposto IRPS ({emp.irpsPercent.toFixed(1)}%)
                  <span className="text-[9px] text-black block mt-0.5 font-bold">
                    Calculado automaticamente sobre o Primeiro Total
                  </span>
                </td>
                <td className="py-1.5 px-3 text-center text-black font-bold font-sans">
                  {emp.irpsPercent.toFixed(1)}% Taxa
                </td>
                <td className="py-1.5 px-4 text-right text-black font-bold">-</td>
                <td className="py-1.5 px-4 text-right text-black font-bold">
                  {row.irpsDeduction.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>
            )}

            {/* Desconto: INSS */}
            {row.inssDeduction > 0 && (
              <tr>
                <td className="py-1.5 px-4 font-sans font-bold text-black">
                  Dedução Obrigatória INSS (3%)
                  <span className="text-[9px] text-black block mt-0.5 font-bold font-sans">
                    Descontado do salário base bruto proporcional
                  </span>
                </td>
                <td className="py-1.5 px-3 text-center text-black font-bold">3.00% Fixo</td>
                <td className="py-1.5 px-4 text-right text-black font-bold">-</td>
                <td className="py-1.5 px-4 text-right text-black font-bold">
                  {row.inssDeduction.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>
            )}

            {/* Desconto: Adiantamento */}
            {emp.advancesAndOthers > 0 && (
              <tr>
                <td className="py-1.5 px-4 font-sans font-bold text-black">Adiantamento de Salário / Outros Descontos</td>
                <td className="py-1.5 px-3 text-center text-black font-bold">Manual</td>
                <td className="py-1.5 px-4 text-right text-black font-bold">-</td>
                <td className="py-1.5 px-4 text-right text-black font-bold">
                  {emp.advancesAndOthers.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>
            )}

            {/* Desconto: Descontos Customizados */}
            {emp.customDiscounts && emp.customDiscounts.map((item: any) => (
              <tr key={item.id}>
                <td className="py-1.5 px-4 font-sans font-bold text-black text-left">{item.name}</td>
                <td className="py-1.5 px-3 text-center text-black font-bold">Manual</td>
                <td className="py-1.5 px-4 text-right text-black font-bold">-</td>
                <td className="py-1.5 px-4 text-right text-black font-bold">
                  {item.value.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Resumos de Totais e Saldo Líquido */}
      <div className="grid grid-cols-1 md:grid-cols-2 mt-4 border-t border-black pt-3 gap-4 text-xs text-black">
        <div>
          <div className="bg-white p-3 rounded-lg border border-black flex flex-col gap-1.5 font-bold text-black">
            <span className="font-extrabold text-black uppercase tracking-wide text-[9px]">INFORMAÇÕES ADICIONAIS</span>
            <div>
              <span className="font-bold text-black">Agregado Familiar:</span> {emp.familySize} pessoas
            </div>
            <div>
              <span className="font-bold text-black">Estado Civil do Colaborador:</span> {emp.civilStatus}
            </div>
            <div>
              <span className="font-bold text-black">Situação Tributária:</span> Retenção na fonte por escala
            </div>
          </div>
        </div>
        <div className="space-y-2 font-mono text-right flex flex-col justify-end text-black font-bold">
          <div className="flex justify-between md:justify-end md:gap-6 border-b border-black pb-1.5">
            <span className="font-sans text-black font-bold uppercase text-[9px]">Soma dos Benefícios (Total Bruto):</span>
            <span className="font-extrabold text-black">
              {row.firstTotal.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MZN
            </span>
          </div>
          <div className="flex justify-between md:justify-end md:gap-6 border-b border-black pb-1.5">
            <span className="font-sans text-black font-bold uppercase text-[9px]">Soma dos Descontos:</span>
            <span className="font-extrabold text-black">
              {row.totalDeductions.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MZN
            </span>
          </div>
          <div className="flex justify-between md:justify-end md:gap-6 bg-white p-2 border-2 border-black rounded-lg text-black">
            <span className="font-sans text-black font-extrabold uppercase text-[10px] self-center">Valor Líquido a Receber:</span>
            <span className="text-sm font-black text-black font-mono">
              {row.netToPay.toLocaleString('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MZN
            </span>
          </div>
        </div>
      </div>

      {/* Valor Por Extenso Uniformizado */}
      <div className="mt-3.5 p-3 bg-white border border-black rounded-lg text-xs leading-relaxed text-black font-sans italic font-bold">
        <span className="font-extrabold text-black uppercase tracking-widest text-[8px] block mb-0.5 not-italic font-mono">
          Valor por extenso conforme recibo:
        </span>
        "{netPayWords}"
      </div>

      {/* Seção de Assinaturas e Compromisso */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-5 border-t-2 border-dashed border-black text-xs">
        <div className="space-y-2">
          <p className="text-black italic font-bold">Recebi em conformidade.</p>
          {/* Campo em branco puro para assinatura e preenchimento manuscrito */}
          <div className="pt-6 border-b-2 border-black w-full md:w-4/5 text-center font-bold"></div>
          <span className="text-black font-extrabold uppercase text-[8px] block tracking-wide">
            Assinatura do Colaborador (Manuscrita)
          </span>
        </div>
        <div className="space-y-2 md:text-right flex flex-col justify-end items-start md:items-end">
          <div className="text-left md:text-right">
            <span className="text-black font-extrabold uppercase text-[8px] block mb-0.5">Data da Vencibilidade</span>
            <div className="font-bold text-black text-xs font-sans">
              {new Date().toLocaleDateString('pt-MZ', { day: '2-digit', month: 'long', year: 'numeric' })}
            </div>
          </div>
          <p className="text-black text-[9px] italic font-bold">Documento autogerado para fins de recibo de salário.</p>
        </div>
      </div>
    </>
  );
};

export interface ReceiptViewRef {
  exportAllPDFs: (selectedIds?: string[]) => Promise<void>;
  exportSinglePDF: () => Promise<void>;
  printSingleReceipt: () => Promise<void>;
}

interface ReceiptViewProps {
  row: PayrollRow;
  period: PayrollPeriod;
  onDownload: () => void;
  onDeleteEmployee: (id: string) => void;
  onEditEmployee?: (emp: any) => void;
  payrollRows?: PayrollRow[];
  onSelectEmployee?: (id: string) => void;
  onTriggerPdfSelector?: () => void;
}

const ReceiptView = React.forwardRef<ReceiptViewRef, ReceiptViewProps>(function ReceiptView({ 
  row, 
  period, 
  onDownload, 
  onDeleteEmployee,
  onEditEmployee,
  payrollRows,
  onSelectEmployee,
  onTriggerPdfSelector
}, ref) {
  const emp = row.employee;
  const [showPrintOptions, setShowPrintOptions] = React.useState(false);
  const [printSubStep, setPrintSubStep] = React.useState<'select' | 'printer-guide' | 'pdf-guide' | 'printer-sync'>('select');
  const [isExportingPDF, setIsExportingPDF] = React.useState(false);
  const [bulkExportStatus, setBulkExportStatus] = React.useState<string | null>(null);

  React.useImperativeHandle(ref, () => ({
    exportAllPDFs: handleExportAllPDFs,
    exportSinglePDF: handleExportPDF,
    printSingleReceipt: handlePrint,
  }));

  // Permitir fechar o modal com a tecla Escape
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showPrintOptions) {
        setShowPrintOptions(false);
        setPrintSubStep('select');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showPrintOptions]);

  // Função para imprimir somente o container do recibo de forma limpa no diálogo nativo do sistema
  const handlePrint = async () => {
    const element = document.getElementById('printable-receipt-card');
    if (!element) return;

    // Dispara diretamente o diálogo de impressão nativo do navegador para a página ativa.
    // O estilo CSS personalizado no escopo @media print do index.css se encarregará
    // de ocultar de forma limpa todos os elementos desnecessários da aplicação.
    window.print();
  };

  // Função para imprimir vários recibos ao mesmo tempo
  const handlePrintBatch = async (selectedIds?: string[]) => {
    const ids = selectedIds || (payrollRows ? payrollRows.map(r => r.employee.id) : []);
    if (ids.length === 0) {
      alert("Nenhum colaborador disponível para imprimir.");
      return;
    }

    // Criar um iframe invisível para isolar a impressão
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.visibility = 'hidden';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (!doc) {
      window.print();
      return;
    }

    // Copiar estilos CSS do documento principal para o iframe de impressão
    let stylesHtml = '';
    document.querySelectorAll('style, link[rel="stylesheet"]').forEach((el) => {
      stylesHtml += el.outerHTML;
    });

    // Buscar o HTML pré-renderizado de cada colaborador do container oculto
    let receiptsHtml = '';
    ids.forEach((id) => {
      const cardEl = document.getElementById(`bulk-receipt-card-${id}`);
      if (cardEl) {
        receiptsHtml += `
          <div 
            class="bg-white p-5 rounded-lg border-2 border-black font-sans text-black font-bold mb-5"
            style="page-break-after: always; break-after: page; background: white !important; color: black !important; border: 2px solid black !important; margin-bottom: 10mm;"
          >
            ${cardEl.innerHTML}
          </div>
        `;
      }
    });

    if (!receiptsHtml) {
      const currentEl = document.getElementById('printable-receipt-card');
      if (currentEl) {
        receiptsHtml = currentEl.innerHTML;
      }
    }

    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Recibos de Salário - IP Vilankulo</title>
          ${stylesHtml}
          <link rel="preconnect" href="https://fonts.googleapis.com">
          <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;850;900&family=JetBrains+Mono:wght@400;500;700;800&display=swap" rel="stylesheet">
          <style>
            body {
              background: white !important;
              color: black !important;
              padding: 5mm !important;
              margin: 0 !important;
              font-family: 'Inter', sans-serif;
            }
            @page {
              size: A4 portrait;
              margin: 10mm !important;
            }
          </style>
        </head>
        <body class="print-section">
          ${receiptsHtml}
          <script>
            window.addEventListener('load', () => {
              setTimeout(() => {
                window.focus();
                window.print();
                setTimeout(() => {
                  if (window.frameElement && window.frameElement.parentNode) {
                    window.frameElement.parentNode.removeChild(window.frameElement);
                  }
                }, 1500);
              }, 500);
            });
          </script>
        </body>
      </html>
    `);
    doc.close();
  };

  // Função para descarregar o recibo como PDF diretamente
  const handleExportPDF = async () => {
    const element = document.getElementById('printable-receipt-card');
    if (!element) return;

    setIsExportingPDF(true);
    const originalInlineStyles = new Map<Element, string>();
    let activePatches: StylesheetPatch[] = [];
    const originalGetComputedStyle = window.getComputedStyle;

    try {
      // Configurar patch global para getComputedStyle intercetar e converter Oklch/Oklab para cores seguras
      window.getComputedStyle = function (elt, pseudoElt) {
        const style = originalGetComputedStyle(elt, pseudoElt);
        return new Proxy(style, {
          get(target, prop, receiver) {
            if (prop === 'getPropertyValue') {
              return function (propertyName: string) {
                const val = target.getPropertyValue(propertyName);
                if (typeof val === 'string' && (val.includes('oklch') || val.includes('oklab') || val.includes('OKLCH') || val.includes('OKLAB'))) {
                  return patchOklchAndOklab(val);
                }
                return val;
              };
            }
            const val = Reflect.get(target, prop, target);
            if (typeof val === 'function') {
              return val.bind(target);
            }
            if (typeof val === 'string' && (val.includes('oklch') || val.includes('oklab') || val.includes('OKLCH') || val.includes('OKLAB'))) {
              return patchOklchAndOklab(val);
            }
            return val;
          }
        });
      };

      // 1. Patch de regras do CSSOM, styles inline e externos
      activePatches = await patchAllDocumentStylesheets();

      // 2. Processar estilos inline nos elementos que contêm oklch ou oklab em todo o documento
      const elementsToPatchStyle = Array.from(document.querySelectorAll('[style]'));

      elementsToPatchStyle.forEach((el) => {
        const inlineStyle = el.getAttribute('style') || '';
        if (inlineStyle.includes('oklch') || inlineStyle.includes('oklab') || inlineStyle.includes('OKLCH') || inlineStyle.includes('OKLAB')) {
          originalInlineStyles.set(el, inlineStyle);
          el.setAttribute('style', patchOklchAndOklab(inlineStyle));
        }
      });

      const { jsPDF } = await import('jspdf');
      const html2canvas = (await import('html2canvas')).default;

      const canvas = await html2canvas(element, {
        scale: 1.8, // Qualidade otimizada e mais leve para evitar estouro de memória ou restrições da DOM (reduzido conforme pedido)
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      });

      // Converter o canvas obtido para tons de cinza / Preto e Branco integral
      const ctx = canvas.getContext('2d');
      if (ctx) {
        try {
          const imgDataObj = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imgDataObj.data;
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            // Fórmula clássica de luminosidade para conversão em preto e branco (escala de cinza)
            const gray = 0.299 * r + 0.587 * g + 0.114 * b;
            data[i] = gray;     // Vermelho
            data[i + 1] = gray; // Verde
            data[i + 2] = gray; // Azul
          }
          ctx.putImageData(imgDataObj, 0, 0);
        } catch (ctxErr) {
          console.warn('Falha ao aplicar filtro preto e branco no contexto da canvas:', ctxErr);
        }
      }

      const imgData = canvas.toDataURL('image/png');

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const imgWidth = 210; // largura A4 em mm
      const pageHeight = 297; // altura A4 em mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
        heightLeft -= pageHeight;
      }

      const cleanName = emp.name.replace(/\s+/g, '_');
      const filename = `Recibo_Salario_${period.month}_${period.year}_${cleanName}.pdf`;
      const blob = pdf.output('blob');

      // Descarrega o PDF automaticamente no browser de forma direta
      const blobUrl = URL.createObjectURL(blob);
      const downloadLink = document.createElement('a');
      downloadLink.href = blobUrl;
      downloadLink.download = filename;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      URL.revokeObjectURL(blobUrl);

      // Descarrega o PDF sem alertas bloqueadores irritantes, igual ao Excel
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      alert('Ocorreu um erro ao gerar o PDF. Pode usar o botão "Imprimir Recibo" e escolher "Guardar como PDF".');
    } finally {
      // Restaurar getComputedStyle original
      window.getComputedStyle = originalGetComputedStyle;

      // 1. Restaurar todos os stylesheets originais do site
      restoreAllDocumentStylesheets(activePatches);

      // 2. Restaurar atributos de style inline
      originalInlineStyles.forEach((originalStyle, el) => {
        el.setAttribute('style', originalStyle);
      });

      setIsExportingPDF(false);
    }
  };

  // Função para gerar PDFs em lote de todos os colaboradores e descarregar no browser
  const handleExportAllPDFs = async (selectedIds?: string[]) => {
    if (!payrollRows || payrollRows.length === 0 || !onSelectEmployee) {
      alert("Nenhum colaborador disponível para gerar.");
      return;
    }

    const rowsToProcess = selectedIds 
      ? payrollRows.filter(r => selectedIds.includes(r.employee.id))
      : payrollRows;

    if (rowsToProcess.length === 0) {
      alert("Nenhum colaborador selecionado para gerar.");
      return;
    }

    // Se selectedIds não foi fornecido e existe a função onTriggerPdfSelector, redirecionamos para o modal.
    if (!selectedIds && onTriggerPdfSelector) {
      onTriggerPdfSelector();
      return;
    }

    setIsExportingPDF(true);
    const originalSelectedId = emp.id;
    let activePatches: StylesheetPatch[] = [];
    const originalInlineStyles = new Map<Element, string>();
    const originalGetComputedStyle = window.getComputedStyle;

    try {
      // Configurar patch global para getComputedStyle intercetar e converter Oklch/Oklab para cores seguras
      window.getComputedStyle = function (elt, pseudoElt) {
        const style = originalGetComputedStyle(elt, pseudoElt);
        return new Proxy(style, {
          get(target, prop, receiver) {
            if (prop === 'getPropertyValue') {
              return function (propertyName: string) {
                const val = target.getPropertyValue(propertyName);
                if (typeof val === 'string' && (val.includes('oklch') || val.includes('oklab') || val.includes('OKLCH') || val.includes('OKLAB'))) {
                  return patchOklchAndOklab(val);
                }
                return val;
              };
            }
            const val = Reflect.get(target, prop, target);
            if (typeof val === 'function') {
              return val.bind(target);
            }
            if (typeof val === 'string' && (val.includes('oklch') || val.includes('oklab') || val.includes('OKLCH') || val.includes('OKLAB'))) {
              return patchOklchAndOklab(val);
            }
            return val;
          }
        });
      };

      // 1. Patch de regras do CSSOM, styles inline e externos (feito uma única vez antes do loop)
      activePatches = await patchAllDocumentStylesheets();

      // 2. Processar estilos inline nos elementos que contêm oklch ou oklab em todo o documento (feito uma única vez antes do loop)
      const elementsToPatchStyle = Array.from(document.querySelectorAll('[style]'));
      elementsToPatchStyle.forEach((el) => {
        const inlineStyle = el.getAttribute('style') || '';
        if (inlineStyle.includes('oklch') || inlineStyle.includes('oklab') || inlineStyle.includes('OKLCH') || inlineStyle.includes('OKLAB')) {
          originalInlineStyles.set(el, inlineStyle);
          el.setAttribute('style', patchOklchAndOklab(inlineStyle));
        }
      });

      for (let i = 0; i < rowsToProcess.length; i++) {
        const currRow = rowsToProcess[i];
        const currEmp = currRow.employee;
        
        setBulkExportStatus(`A processar ${i + 1}/${rowsToProcess.length} (${currEmp.name})...`);
        
        // 1. Seleciona o colaborador para atualizar o DOM
        onSelectEmployee(currEmp.id);
        
        // 2. Aguarda a renderização do DOM
        await new Promise((resolve) => setTimeout(resolve, 310));

        // 3. Obtém o elemento renderizado
        const element = document.getElementById('printable-receipt-card');
        if (!element) continue;

        // Processar estilos inline nos elementos recém-renderizados deste recibo (incluindo o próprio element root)
        const loopInlineStyles = new Map<Element, string>();
        const elementsToPatchStyle = Array.from(element.querySelectorAll('[style]'));
        const inlineStyleSelf = element.getAttribute('style') || '';
        if (inlineStyleSelf.includes('oklch') || inlineStyleSelf.includes('oklab') || inlineStyleSelf.includes('OKLCH') || inlineStyleSelf.includes('OKLAB')) {
          elementsToPatchStyle.push(element);
        }

        elementsToPatchStyle.forEach((el) => {
          const inlineStyle = el.getAttribute('style') || '';
          if (inlineStyle.includes('oklch') || inlineStyle.includes('oklab') || inlineStyle.includes('OKLCH') || inlineStyle.includes('OKLAB')) {
            loopInlineStyles.set(el, inlineStyle);
            el.setAttribute('style', patchOklchAndOklab(inlineStyle));
          }
        });

        const { jsPDF } = await import('jspdf');
        const html2canvas = (await import('html2canvas')).default;

        const canvas = await html2canvas(element, {
          scale: 1.8,
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff',
        });

        // Restauro imediato dos estilos inline originais após captura do canvas
        loopInlineStyles.forEach((originalStyle, el) => {
          el.setAttribute('style', originalStyle);
        });

        // Tons de cinza
        const ctx = canvas.getContext('2d');
        if (ctx) {
          try {
            const imgDataObj = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imgDataObj.data;
            for (let j = 0; j < data.length; j += 4) {
              const r = data[j];
              const g = data[j + 1];
              const b = data[j + 2];
              const gray = 0.299 * r + 0.587 * g + 0.114 * b;
              data[j] = gray;
              data[j + 1] = gray;
              data[j + 2] = gray;
            }
            ctx.putImageData(imgDataObj, 0, 0);
          } catch (ctxErr) {
            console.warn(ctxErr);
          }
        }

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a4',
        });

        const imgWidth = 210;
        const pageHeight = 297;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        let heightLeft = imgHeight;
        let position = 0;

        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
        heightLeft -= pageHeight;

        while (heightLeft >= 0) {
          position = heightLeft - imgHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
          heightLeft -= pageHeight;
        }

        const cleanName = currEmp.name.replace(/\s+/g, '_');
        const filename = `Recibo_Salario_${period.month}_${period.year}_${cleanName}.pdf`;
        const blob = pdf.output('blob');

        // Descarrega o ficheiro PDF de forma a herdar comportamento nativo de download ("Guardar como")
        const blobUrl = URL.createObjectURL(blob);
        const downloadLink = document.createElement('a');
        downloadLink.href = blobUrl;
        downloadLink.download = filename;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        URL.revokeObjectURL(blobUrl);
      }

      // Restaura o selecionado
      onSelectEmployee(originalSelectedId);
      setBulkExportStatus(null);
    } catch (error) {
      console.error('Erro ao gerar PDFs em lote:', error);
      alert('Ocorreu um erro ao gerar todos os PDFs.');
      onSelectEmployee(originalSelectedId);
      setBulkExportStatus(null);
    } finally {
      // Restaurar getComputedStyle original
      window.getComputedStyle = originalGetComputedStyle;

      // 1. Restaurar as regras originais de todos os stylesheets do documento
      restoreAllDocumentStylesheets(activePatches);

      // 2. Restaurar atributos de style inline de todo o documento
      originalInlineStyles.forEach((originalStyle, el) => {
        el.setAttribute('style', originalStyle);
      });

      setIsExportingPDF(false);
    }
  };

  const netPayWords = numeroPorExtenso(row.netToPay);

  return (
    <div className="flex flex-col gap-5 h-full">
      {/* Modal de escolha de Impressão ou Guardar PDF diretamente */}
      {showPrintOptions && (
        <div 
          onClick={() => {
            setShowPrintOptions(false);
            setPrintSubStep('select');
          }}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-2xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150 cursor-pointer"
          title="Clique fora da janela para fechar"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden transform transition-all animate-in zoom-in-95 duration-200 cursor-default max-h-[92vh] flex flex-col"
          >
            <div className="bg-slate-950 p-5 text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2.5 font-sans">
                {printSubStep === 'printer-sync' ? (
                  <Printer className="w-5 h-5 text-emerald-400 animate-pulse" />
                ) : (
                  <Printer className="w-5 h-5 text-indigo-400 animate-pulse" />
                )}
                <h3 className="font-bold text-sm tracking-tight text-white m-0">
                  {printSubStep === 'select' 
                    ? 'Opções de Impressão e PDF' 
                    : printSubStep === 'printer-sync'
                    ? 'Sincronizar Impressora Local'
                    : 'Impressoras do seu Computador'}
                </h3>
              </div>
              <button 
                onClick={() => {
                  setShowPrintOptions(false);
                  setPrintSubStep('select');
                }}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer p-1.5 rounded-lg hover:bg-white/10 flex items-center gap-1 text-[11px] font-bold"
                title="Fechar janela"
              >
                <span>Fechar</span>
                <span className="text-sm">✕</span>
              </button>
            </div>
            
            {printSubStep === 'select' && (
              <div className="p-6 flex flex-col gap-5 text-left font-sans overflow-y-auto">
                <p className="text-xs text-slate-500 leading-relaxed font-sans">
                  Escolha abaixo como gostaria de processar o recibo de remuneração de <strong className="text-slate-750">{emp.name}</strong> para o período de <strong>{period.month}/{period.year}</strong>:
                </p>
 
                <div className="flex flex-col gap-3 font-sans">
                  {/* Opção 1: Descarregar Recibo em PDF diretamente */}
                  <button
                    disabled={isExportingPDF}
                    onClick={async () => {
                      setShowPrintOptions(false);
                      setPrintSubStep('select');
                      await handleExportPDF();
                    }}
                    className={`flex items-start gap-4 p-4 rounded-xl border border-dashed border-rose-300 ${
                      isExportingPDF ? 'bg-slate-100 opacity-60 cursor-not-allowed' : 'bg-rose-50/50 hover:bg-rose-50 cursor-pointer'
                    } text-left transition-all group`}
                  >
                    <div className="p-2.5 bg-rose-100 rounded-lg text-rose-700 shrink-0 group-hover:scale-105 transition-transform">
                      <FileDown className="w-5 h-5 text-rose-600 animate-pulse" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-rose-950 leading-tight font-sans flex items-center gap-1.5">
                        <span>Descarregar Recibo em PDF</span>
                        <span className="text-[9px] bg-rose-500 text-white font-bold px-1.5 py-0.5 rounded-full animate-pulse">Recomendado</span>
                      </h4>
                      <p className="text-[11px] text-rose-750 font-medium leading-relaxed mt-1 font-sans">
                        Gera e descarrega o recibo em formato <strong>PDF</strong> diretamente no seu computador, de forma instantânea.
                      </p>
                    </div>
                  </button>
 
                  {/* Opção 2: Imprimir em Impressora Física do Painel de Controlo */}
                  <button
                    onClick={() => {
                      setPrintSubStep('printer-guide');
                    }}
                    className="flex items-start gap-4 p-4 rounded-xl border border-slate-200 bg-slate-50/55 hover:bg-slate-55 text-left transition-all cursor-pointer group"
                  >
                    <div className="p-2.5 bg-slate-150 rounded-lg text-slate-700 shrink-0 group-hover:scale-105 transition-transform">
                      <Printer className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-800 leading-tight font-sans">Imprimir Recibo (Formato A4)</h4>
                      <p className="text-[11px] text-slate-500 leading-relaxed mt-1 font-sans">
                        Abre as opções e sincroniza diretamente com todas as impressoras físicas (Canon, Epson, HP, Brother) instaladas no seu computador para impressão rápida.
                      </p>
                    </div>
                  </button>
                </div>
 
                <div className="border-t border-slate-100 pt-4 flex justify-between items-center font-sans mt-2 shrink-0">
                  <span className="text-[10px] text-slate-400 font-medium">Pode pressionar ESC para sair</span>
                  <button
                    onClick={() => setShowPrintOptions(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Fechar Opções
                  </button>
                </div>
              </div>
            )}

            {printSubStep === 'printer-guide' && (
              // SUB-STEP DA LISTA DE IMPRESSORAS INSTALADAS
              <div className="p-6 flex flex-col gap-4 text-left font-sans overflow-y-auto max-h-[75vh]">
                <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3.5 flex items-start gap-3">
                  <Award className="w-5 h-5 text-indigo-700 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-[11px] text-indigo-900 leading-none font-sans">Sincronização Direta com o Sistema:</h4>
                    <p className="text-[10px] text-indigo-800 leading-relaxed mt-1 font-sans">
                      Por exigência de segurança dos navegadores web, o browser não pode listar diretamente o seu hardware físico de forma oculta. Ao clicar nas opções abaixo, a janela de impressão nativa carregará <strong>exclusivamente a lista oficial de "Impressoras e Scanners"</strong> configurada no seu computador.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2 font-mono">
                    Selecione o seu Dispositivo da lista (Clique Para Ver):
                  </label>
                  
                  <div className="flex flex-col gap-2.5">
                    {/* Botão de Impressora Física - REQUISITO: Mostra as impressoras do computador ao clicar */}
                    <button
                      onClick={() => {
                        setPrintSubStep('printer-sync');
                      }}
                      className="w-full flex items-center justify-between p-3 bg-emerald-50/40 hover:bg-emerald-50 border border-emerald-200 hover:border-emerald-300 rounded-xl text-xs font-sans text-left transition-all cursor-pointer group/card hover:scale-[1.01]"
                      title="Clique aqui para ver a lista de impressoras e o caminho físico no Painel de Controlo"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl shrink-0 group-hover/card:scale-110 transition-transform">🖨️</span>
                        <div>
                          <p className="font-bold text-slate-900 font-sans">Impressoras Físicas Instaladas (Rede / USB)</p>
                          <p className="text-[10px] text-emerald-700 font-semibold leading-relaxed mt-0.5">
                            Clique para listar os seus equipamentos físicos (HP, Epson, Canon, Brother, etc).
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] bg-emerald-500 text-white font-bold px-2.5 py-1 rounded-full shrink-0 shadow-xs group-hover/card:bg-emerald-600 transition-colors">
                        Sincronizar
                      </span>
                    </button>

                    {/* Botão de Impressora Virtual PDF - REQUISITO: Mostra os PDFs do computador ao clicar */}
                    <button
                      onClick={() => {
                        setShowPrintOptions(false);
                        setPrintSubStep('select');
                        handlePrint();
                      }}
                      className="w-full flex items-center justify-between p-3 bg-indigo-50/40 hover:bg-indigo-50 border border-indigo-200 hover:border-indigo-300 rounded-xl text-xs font-sans text-left transition-all cursor-pointer group/pdf hover:scale-[1.01]"
                      title="Clique aqui para abrir as opções de PDF do sistema"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl shrink-0 group-hover/pdf:scale-110 transition-transform">📄</span>
                        <div>
                          <p className="font-bold text-slate-900 font-sans">Guardar como PDF / Microsoft Print to PDF</p>
                          <p className="text-[10px] text-indigo-750 font-semibold leading-relaxed mt-0.5">
                            Selecione este destino na janela para converter e guardar como arquivo PDF limpo.
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] bg-indigo-500 text-white font-bold px-2.5 py-1 rounded-full shrink-0 shadow-xs group-hover/pdf:bg-indigo-600 transition-colors">
                        Ativar PDF
                      </span>
                    </button>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 text-white rounded-xl p-3.5 text-[11px] leading-relaxed flex flex-col gap-1.5 shadow-lg">
                  <span className="font-bold text-indigo-400 text-[9px] uppercase tracking-wider block font-mono">Como selecionar a sua Impressora:</span>
                  <p className="font-sans">1. Clique em <strong className="text-indigo-300">"Abrir Diálogo"</strong> ou num dos botões acima para carregar o Panel de Controlo.</p>
                  <p className="font-sans">2. No campo <strong className="text-emerald-400">"Destino / Impressora"</strong>, escolha a sua marca habitual de impressora configurada.</p>
                </div>

                <div className="border-t border-slate-100 pt-4 flex justify-between gap-3 font-sans shrink-0 mt-auto">
                  <button
                    onClick={() => setPrintSubStep('select')}
                    className="px-4 py-2 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Voltar
                  </button>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setShowPrintOptions(false);
                        setPrintSubStep('select');
                      }}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      Fechar
                    </button>
                    <button
                      onClick={() => {
                        setShowPrintOptions(false);
                        setPrintSubStep('select');
                        handlePrint();
                      }}
                      className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-2 shadow-sm"
                    >
                      <Printer className="w-4 h-4 text-emerald-400 animate-pulse" />
                      <span>Abrir Diálogo</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {printSubStep === 'printer-sync' && (
              // SUB-STEP: CAMINHO DAS IMPRESSORAS FÍSICAS NO PAINEL DE CONTROLO / CONTROL PANEL
              <div className="p-6 flex flex-col gap-4 text-left font-sans overflow-y-auto max-h-[75vh]">
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-start gap-3">
                  <Printer className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5 animate-pulse" />
                  <div>
                    <h4 className="font-bold text-[11px] text-emerald-900 leading-none font-sans">
                      Aceder às Impressoras Instaladas no Computador:
                    </h4>
                    <p className="text-[10px] text-emerald-800 leading-relaxed mt-1.5 font-sans">
                      Para sincronizar e gerir as impressoras físicas do seu computador, siga os caminhos oficiais do sistema operacional listados abaixo de forma independente da língua configurada.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3 font-sans">
                  {/* Atalho de Comando Direto */}
                  <div className="border border-emerald-200 bg-emerald-50/20 rounded-xl p-3 text-xs font-sans">
                    <span className="font-bold text-emerald-950 text-[10px] uppercase tracking-wider block font-mono mb-1">
                      ⚡ Método Universal (Funciona em todos os PC's):
                    </span>
                    <p className="text-[11px] text-slate-600 leading-relaxed mb-2 font-sans">
                      Abra a caixa Executar pressionando <kbd className="bg-white border px-1 rounded text-[10px] font-mono font-bold shadow-2xs">Win + R</kbd>, digite o comando abaixo e clique em <strong className="text-slate-800">OK</strong> para abrir as impressoras instantaneamente:
                    </p>
                    <div className="flex items-center gap-1.5 mt-1.5 bg-white border border-emerald-100 rounded-lg p-1.5">
                      <code className="bg-slate-50 border border-slate-200 rounded px-2 py-1 text-emerald-700 font-mono font-bold text-xs flex-1 select-all text-center">
                        control printers
                      </code>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText('control printers');
                        }}
                        className="text-[10px] whitespace-nowrap font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-md transition-colors cursor-pointer active:scale-95 shadow-2xs"
                      >
                        Copiar Comando
                      </button>
                    </div>
                  </div>

                  {/* Caminho Multilíngua oficial */}
                  <div className="border border-slate-150 rounded-xl p-3 bg-slate-50/70 text-xs text-slate-700 font-sans leading-relaxed">
                    <span className="font-bold text-slate-900 text-[10px] uppercase tracking-wider block font-mono mb-2">
                      📂 Caminho Manual pela Configuração (Por Língua):
                    </span>
                    <div className="space-y-3 font-sans">
                      <div className="border-l-2 border-slate-350 pl-2.5">
                        <span className="text-[10px] font-bold text-slate-500 uppercase font-mono block">🇵🇹 Português / Moçambique</span>
                        <div className="text-[10px] text-slate-700 font-medium leading-normal mt-0.5">
                          <strong>Painel de Controlo</strong> ➔ <strong>Dispositivos e Impressoras</strong>
                          <div className="text-[9px] text-slate-500 mt-0.5">
                            ou: Configurações ➔ Bluetooth e dispositivos ➔ Impressoras e digitalizadores
                          </div>
                        </div>
                      </div>

                      <div className="border-l-2 border-slate-350 pl-2.5">
                        <span className="text-[10px] font-bold text-slate-500 uppercase font-mono block">🇬🇧 English (Global)</span>
                        <div className="text-[10px] text-slate-700 font-medium leading-normal mt-0.5">
                          <strong>Control Panel</strong> ➔ <strong>Devices and Printers</strong>
                          <div className="text-[9px] text-slate-500 mt-0.5">
                            or: Settings ➔ Bluetooth & devices ➔ Printers & scanners
                          </div>
                        </div>
                      </div>

                      <div className="border-l-2 border-slate-350 pl-2.5">
                        <span className="text-[10px] font-bold text-slate-500 uppercase font-mono block">🇪🇸 Español / Castellano</span>
                        <div className="text-[10px] text-slate-700 font-medium leading-normal mt-0.5">
                          <strong>Panel de control</strong> ➔ <strong>Dispositivos e impresoras</strong>
                          <div className="text-[9px] text-slate-500 mt-0.5">
                            o: Configuración ➔ Dispositivos ➔ Impresoras y escáneres
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 flex justify-between gap-3 font-sans shrink-0 mt-auto">
                  <button
                    onClick={() => setPrintSubStep('printer-guide')}
                    className="px-4 py-2 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Voltar
                  </button>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setShowPrintOptions(false);
                        setPrintSubStep('select');
                      }}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      Fechar
                    </button>
                    <button
                      onClick={() => {
                        setShowPrintOptions(false);
                        setPrintSubStep('select');
                        handlePrint();
                      }}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-2 shadow-sm"
                    >
                      <Printer className="w-4 h-4 text-emerald-200" />
                      <span>Abrir Diálogo de Impressão</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Opções e botões de ação */}
      <div className="flex flex-wrap gap-4 justify-between items-center bg-white p-4 rounded-xl border border-slate-100 shadow-3xs">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-indigo-600" />
          <h3 className="text-sm font-semibold text-slate-700">Ações do Recibo de Remuneração</h3>
        </div>
        <div className="flex gap-2 flex-wrap">
          {onEditEmployee && (
            <button
              id="edit-receipt-emp-btn"
              onClick={() => onEditEmployee(emp)}
              className="flex items-center gap-2 px-3.5 py-2 bg-indigo-50 hover:bg-slate-100 text-indigo-700 border border-indigo-200 font-medium text-xs rounded-lg transition-colors cursor-pointer"
              title="Editar dados, aumentos e descontos deste colaborador"
            >
              <Edit className="w-4 h-4 text-indigo-600" />
              <span>Editar Remunerações</span>
            </button>
          )}

          <button
            id="print-receipt-btn"
            disabled={isExportingPDF}
            onClick={handlePrint}
            className={`flex items-center gap-2 px-3.5 py-2 ${
              isExportingPDF ? 'bg-indigo-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
            } text-white font-medium text-xs rounded-lg transition-colors cursor-pointer shadow-3xs`}
            title="Abrir o diálogo de impressão do sistema para imprimir ou guardar como PDF"
          >
            <Printer className="w-4 h-4" />
            <span>IMPRIMIR PDF</span>
          </button>

          <button
            id="generate-pdf-btn"
            disabled={isExportingPDF}
            onClick={handleExportPDF}
            className={`flex items-center gap-2 px-3.5 py-2 ${
              isExportingPDF ? 'bg-amber-400 cursor-not-allowed' : 'bg-amber-600 hover:bg-amber-700'
            } text-white font-medium text-xs rounded-lg transition-colors cursor-pointer shadow-3xs`}
          >
            <FileDown className="w-4 h-4" />
            <span>{isExportingPDF && !bulkExportStatus ? 'A processar PDF...' : 'GERAR PDF'}</span>
          </button>

          <button
            id="download-excel-btn"
            onClick={onDownload}
            className="flex items-center gap-2 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-750 text-white font-medium text-xs rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Descarregar Excel</span>
          </button>
          <button
            id="delete-receipt-emp-btn"
            onClick={() => {
              onDeleteEmployee(emp.id);
            }}
            className="flex items-center gap-2 px-3.5 py-2 bg-red-650 hover:bg-red-750 text-white font-medium text-xs rounded-lg transition-colors cursor-pointer shadow-3xs"
            title="Mover Colaborador para a Lata de Reciclagem"
          >
            <Trash2 className="w-4 h-4" />
            <span>Remover Colaborador</span>
          </button>
        </div>
      </div>

      {/* Folha do Recibo de Salário Física (Ideal para impressão) */}
      <div 
        id="printable-receipt-card"
        className="bg-white p-5 md:p-6 rounded-lg border-2 border-black shadow-xs flex-1 max-w-4xl mx-auto w-full print:border-0 print:shadow-none print:p-0 font-sans print-section text-black font-bold"
      >
        <ReceiptCardContent emp={emp} row={row} period={period} netPayWords={netPayWords} />
      </div>

      {/* Container invisível para geração de impressão em lote */}
      <div className="hidden" aria-hidden="true">
        {payrollRows && payrollRows.map((currRow) => (
          <div 
            key={currRow.employee.id} 
            id={`bulk-receipt-card-${currRow.employee.id}`}
          >
            <ReceiptCardContent 
              emp={currRow.employee} 
              row={currRow} 
              period={period} 
              netPayWords={numeroPorExtenso(currRow.netToPay)} 
            />
          </div>
        ))}
      </div>
    </div>
  );
});

export default ReceiptView;
