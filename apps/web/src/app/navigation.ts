import { matchPath } from 'react-router-dom';
import type { IconName } from '../components/Icons';
export type NavigationItem = { label: string; to: string; icon: IconName };
export type ScreenDefinition = { path: string; title: string; eyebrow: string; heading: string; description: string; emptyMessage: string };
export const primaryNavigation: NavigationItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: 'dashboard' },
  { label: 'Empresas', to: '/companies', icon: 'companies' },
  { label: 'Acceso', to: '/login', icon: 'login' },
];
export function companyNavigation(companyId: string): NavigationItem[] {
  const base = '/company/' + encodeURIComponent(companyId);
  return [
    { label: 'Resumen', to: base, icon: 'company' },
    { label: 'ADN de marca', to: base + '/brand', icon: 'brand' },
    { label: 'Tu Pixel', to: base + '/pixel', icon: 'pixel' },
    { label: 'Conversación', to: base + '/chat', icon: 'chat' },
  ];
}
export const screens = {
  "login": {
    "path": "/login",
    "title": "Acceso",
    "eyebrow": "Tu espacio Pixel",
    "heading": "Tu próxima idea empieza aquí.",
    "description": "Un punto de entrada a tu espacio de dirección creativa.",
    "emptyMessage": "El acceso a cuentas todavía no está disponible."
  },
  "dashboard": {
    "path": "/dashboard",
    "title": "Dashboard",
    "eyebrow": "Una nueva perspectiva",
    "heading": "El criterio detrás de cada idea.",
    "description": "Un espacio para conectar la identidad de tu marca con lo que viene.",
    "emptyMessage": "Este espacio aún está vacío."
  },
  "companies": {
    "path": "/companies",
    "title": "Empresas",
    "eyebrow": "Identidades propias",
    "heading": "Cada marca, su propio Pixel.",
    "description": "La dirección creativa empieza por entender quién eres.",
    "emptyMessage": "El espacio de empresas todavía no contiene información."
  },
  "company": {
    "path": "/company/:companyId",
    "title": "Empresa",
    "eyebrow": "Espacio de empresa",
    "heading": "Una marca. Un criterio propio.",
    "description": "El punto de encuentro de identidad, expresión y dirección.",
    "emptyMessage": "La información de esta empresa aún no está disponible."
  },
  "brand": {
    "path": "/company/:companyId/brand",
    "title": "ADN de marca",
    "eyebrow": "Lo que tu marca es",
    "heading": "La esencia antes de la forma.",
    "description": "Una identidad clara es el origen de una dirección creativa coherente.",
    "emptyMessage": "El ADN de marca aún no está disponible."
  },
  "pixel": {
    "path": "/company/:companyId/pixel",
    "title": "Tu Pixel",
    "eyebrow": "Identidad en presencia",
    "heading": "La identidad toma forma.",
    "description": "La presencia de tu Pixel nacerá del ADN de esta marca.",
    "emptyMessage": "El perfil de Pixel aún no está disponible."
  },
  "chat": {
    "path": "/company/:companyId/chat",
    "title": "Conversación",
    "eyebrow": "Pensamiento creativo",
    "heading": "Un espacio para pensar juntos.",
    "description": "Las buenas decisiones empiezan con una buena conversación.",
    "emptyMessage": "La conversación con Pixel aún no está disponible."
  }
} satisfies Record<string, ScreenDefinition>;
export const notFoundScreen: ScreenDefinition = {
  path: '*', title: 'Página no encontrada', eyebrow: 'Fuera de ruta', heading: 'Página no encontrada.',
  description: 'La dirección que abriste no corresponde a un espacio de Pixel.',
  emptyMessage: 'Puedes volver al dashboard para continuar.',
};
export function screenForPath(pathname: string): ScreenDefinition {
  if (pathname === '/') return screens.dashboard;
  return Object.values(screens).find((screen) => matchPath({ path: screen.path, end: true }, pathname)) ?? notFoundScreen;
}
