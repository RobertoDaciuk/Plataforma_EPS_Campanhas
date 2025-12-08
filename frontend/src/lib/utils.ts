import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
 
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Formata um valor de CNPJ (apenas números) com a máscara ##.###.###/####-##.
 * @param cnpj String contendo apenas os dígitos do CNPJ.
 * @returns CNPJ formatado.
 */
export const formatarCNPJ = (cnpj: string): string => {
  const cleaned = cnpj.replace(/\D/g, '');
  return cleaned
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2')
    .substring(0, 18);
};

/**
 * Formata um valor de CPF (apenas números) com a máscara ###.###.###-##.
 * @param cpf String contendo apenas os dígitos do CPF.
 * @returns CPF formatado.
 */
export const formatarCPF = (cpf: string): string => {
  const cleaned = cpf.replace(/\D/g, '');
  return cleaned
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
    .substring(0, 14);
};

/**
 * Formata um valor de telefone (apenas números) com a máscara (##) # ####-####.
 * @param phone String contendo apenas os dígitos do telefone.
 * @returns Telefone formatado.
 */
export const formatarTelefone = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length > 10) {
    return cleaned
      .replace(/^(\d{2})(\d{1})(\d{4})(\d{4}).*/, '($1) $2 $3-$4')
      .substring(0, 16);
  } else {
    return cleaned
      .replace(/^(\d{2})(\d{4})(\d{4}).*/, '($1) $2-$3')
      .substring(0, 14);
  }
};

/**
 * Formata um valor numérico para o padrão BRL (R$).
 * @param valor Valor numérico a ser formatado.
 * @returns String formatada no padrão BRL (ex: "R$ 1.234,56").
 */
export const formatarBRL = (valor: number | null | undefined): string => {
  const valorSeguro = valor ?? 0;
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valorSeguro);
};

/**
 * Obtém a saudação baseada na hora do dia.
 * @param nome Nome do usuário (apenas primeiro nome será usado).
 * @returns String com saudação formatada (ex: "Bom dia, João!").
 */
export const getSaudacao = (nome?: string | null): string => {
  if (!nome) return "Carregando...";
  
  const hora = new Date().getHours();
  let periodo = "Bom dia";
  if (hora >= 12 && hora < 18) periodo = "Boa tarde";
  if (hora >= 18) periodo = "Boa noite";

  const primeiroNome = nome.split(" ")[0];
  return `${periodo}, ${primeiroNome}!`;
};

/**
 * Obtém a subsaudação baseada no papel do usuário.
 * @param papel Papel do usuário (ADMIN, GERENTE, VENDEDOR).
 * @returns String com mensagem contextualizada.
 */
export const getSubsaudacao = (papel?: string | null): string => {
  if (!papel) return "Aguarde enquanto buscamos suas informações...";
  
  switch (papel) {
    case "VENDEDOR":
      return "Aqui está o resumo completo das suas atividades e metas.";
    case "GERENTE":
      return "Acompanhe o desempenho da sua equipe em tempo real.";
    case "ADMIN":
      return "Visão geral do sistema e métricas administrativas.";
    default:
      return "";
  }
};