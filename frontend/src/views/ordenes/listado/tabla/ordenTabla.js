import { nombreClienteOrden, marcaVehiculoOrden, modeloVehiculoOrden } from '../../../../utils/ordenDisplay.js';
import { ESTADO, labelEstadoOrden } from '../../../../constants/estadosOrden.js';

export const PILLS = {
  [ESTADO.EN_ESPERA]: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  [ESTADO.ACEPTADO]: 'border-lyer-accent/40 bg-lyer-green/40 text-lyer-soft',
  [ESTADO.EN_REPARACION]: 'border-orange-500/40 bg-orange-500/15 text-orange-300',
  [ESTADO.CAMBIO_ACEITE]: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
  [ESTADO.ESPERANDO_REPUESTO]: 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200',
  [ESTADO.TERMINADO]: 'border-green-500/40 bg-green-500/15 text-green-300',
  [ESTADO.CANCELADO]: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
};

export const pillEstado = (estado) => PILLS[estado] || 'border-slate-600 bg-slate-800 text-lyer-muted';

export const etiquetaEstado = labelEstadoOrden;

const parsearFechaLocal = (valor) => {
  if (!valor) return null;
  if (typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor.trim())) {
    return new Date(`${valor.trim()}T00:00:00`);
  }
  const fecha = new Date(valor);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
};

export const esFechaHoy = (orden) => {
  const fecha = parsearFechaLocal(orden?.fechaCreacion);
  if (!fecha) return false;
  const hoy = new Date();
  return (
    fecha.getDate() === hoy.getDate() &&
    fecha.getMonth() === hoy.getMonth() &&
    fecha.getFullYear() === hoy.getFullYear()
  );
};

export const fechaOrden = (orden) => {
  const fecha = parsearFechaLocal(orden?.fechaCreacion);
  if (!fecha) return '—';
  if (esFechaHoy(orden)) return 'HOY';

  const dia = String(fecha.getDate()).padStart(2, '0');
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const anio = String(fecha.getFullYear()).slice(-2);
  return `${dia}/${mes}/${anio}`;
};

export const montoOrden = (orden) => Number(orden?.totalFinal || 0).toLocaleString('es-PE', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const vehiculoOrden = (orden) =>
  [marcaVehiculoOrden(orden), modeloVehiculoOrden(orden)].filter(Boolean).join(' ');

export { nombreClienteOrden };

export const accionBtn = 'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-lyer-linea/50 bg-lyer-hover transition-colors disabled:opacity-40';