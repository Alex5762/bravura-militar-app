import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { TargetExamId, TargetExamInfo } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(cents: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100);
}

export function formatDuration(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const remainingSecs = seconds % 60;
  if (mins === 0) return `${remainingSecs}s`;
  if (remainingSecs === 0) return `${mins} min`;
  return `${mins}m ${remainingSecs}s`;
}

export function formatDate(dateString?: string | null): string {
  if (!dateString) return "";
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

export function formatStudyTime(seconds: number): string {
  if (!seconds || seconds <= 0) return "0 min";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  return `${minutes} min`;
}

export function getCategoryLabel(category: string): string {
  switch (category) {
    case "forcas_armadas":
      return "Forças Armadas";
    case "policiais":
      return "Carreiras Policiais";
    case "bombeiros":
      return "Corpo de Bombeiros";
    default:
      return "Geral";
  }
}

export function getCategoryBadgeClass(category: string): string {
  switch (category) {
    case "forcas_armadas":
      return "bg-amber-500/10 text-amber-400 border-amber-500/30";
    case "policiais":
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
    case "bombeiros":
      return "bg-red-500/10 text-red-400 border-red-500/30";
    default:
      return "bg-gray-800 text-gray-300 border-gray-700";
  }
}

export function getInitials(name: string): string {
  if (!name) return "BM";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Validação rigorosa de URLs de redirecionamento para prevenir Open Redirect.
 * Permite apenas caminhos relativos internos autorizados no ecossistema da plataforma.
 */
export function getSafeRedirectUrl(
  target: string | null | undefined,
  fallback: string = "/dashboard"
): string {
  if (!target || typeof target !== "string") return fallback;

  const trimmed = target.trim();

  // Rejeita tentativas com protocolo, barras duplas ou backslashes
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("://") ||
    trimmed.includes("\\")
  ) {
    return fallback;
  }

  // Lista de prefixos internos autorizados
  const allowedPrefixes = [
    "/dashboard",
    "/cursos",
    "/provas",
    "/ia",
    "/redacao",
    "/taf",
    "/desempenho",
    "/perfil",
  ];

  const isAllowed = allowedPrefixes.some(
    (prefix) => trimmed === prefix || trimmed.startsWith(`${prefix}/`)
  );

  return isAllowed ? trimmed : fallback;
}

export interface PasswordStrength {
  score: number; // 0 to 4
  label: 'Muito Fraca' | 'Fraca' | 'Média' | 'Forte' | 'Excelente';
  color: string;
  feedback: string[];
}

export function calculatePasswordStrength(password: string): PasswordStrength {
  if (!password) {
    return {
      score: 0,
      label: 'Muito Fraca',
      color: 'bg-gray-700',
      feedback: ['Digite sua senha'],
    };
  }

  let score = 0;
  const feedback: string[] = [];

  if (password.length >= 8) {
    score += 1;
  } else {
    feedback.push('Mínimo de 8 caracteres');
  }

  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) {
    score += 1;
  } else {
    feedback.push('Letras maiúsculas e minúsculas');
  }

  if (/\d/.test(password)) {
    score += 1;
  } else {
    feedback.push('Pelo menos um número');
  }

  if (/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
    score += 1;
  } else {
    feedback.push('Caractere especial (!@#$...)');
  }

  switch (score) {
    case 1:
      return { score, label: 'Fraca', color: 'bg-red-500', feedback };
    case 2:
      return { score, label: 'Média', color: 'bg-amber-500', feedback };
    case 3:
      return { score, label: 'Forte', color: 'bg-emerald-500', feedback };
    case 4:
      return { score, label: 'Excelente', color: 'bg-emerald-400', feedback };
    default:
      return { score: 0, label: 'Muito Fraca', color: 'bg-red-700', feedback };
  }
}

export const TARGET_EXAMS: TargetExamInfo[] = [
  {
    id: 'ESA',
    name: 'Escola de Sargentos das Armas',
    shortName: 'ESA',
    organization: 'Exército Brasileiro',
    badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    description: 'Carreira militar do Exército Brasileiro para nível médio.',
  },
  {
    id: 'EsPCEx',
    name: 'Escola Preparatória de Cadetes do Exército',
    shortName: 'EsPCEx',
    organization: 'Exército Brasileiro',
    badgeColor: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    description: 'Formação de Oficiais Combatentes da Academia Militar das Agulhas Negras (AMAN).',
  },
  {
    id: 'EEAr',
    name: 'Escola de Especialistas de Aeronáutica',
    shortName: 'EEAr',
    organization: 'Força Aérea Brasileira',
    badgeColor: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
    description: 'Formação de Sargentos Especialistas da Força Aérea.',
  },
  {
    id: 'PM',
    name: 'Polícia Militar (Soldado & CFO)',
    shortName: 'Polícia Militar',
    organization: 'Segurança Pública Estadual',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    description: 'Preparação completa para concursos de Soldado e Oficial da PM.',
  },
  {
    id: 'CBM',
    name: 'Corpo de Bombeiros Militar',
    shortName: 'Bombeiros',
    organization: 'Segurança Pública & Resgate',
    badgeColor: 'bg-red-500/10 text-red-400 border-red-500/30',
    description: 'Preparação teórica e física focada para Soldado e Oficial Bombeiro.',
  },
];
