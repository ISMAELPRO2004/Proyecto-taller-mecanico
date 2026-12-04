import prisma from '../../config/prisma.js';
import { AppError, NotFoundError, ForbiddenError } from '../../utils/errors.js';
import { registrarLog } from '../auditoria/index.js';
import {
  TIPOS_FOTO,
  guardarFotoArchivo,
  leerFotoArchivo,
  borrarFotoArchivo,
  copiarFotoAuditoria,
  copiarBufferAuditoria,
} from '../fotoOrdenService.js';
import { includeOrdenDetalle } from './comun.js';

const campoFoto = {
  registro: 'fotoRegistro',
  solicitud: 'fotoSolicitud',
  desarrollo: 'fotoDesarrollo',
};

const etiquetaFoto = {
  registro: 'Foto de registro (ingreso)',
  solicitud: 'Foto de solicitud del cliente',
  desarrollo: 'Foto de desarrollo (rotativa)',
};

const puedeEditarDesarrollo = (orden) =>
  !orden.estaCerrada && !['TERMINADO', 'CANCELADO', 'EN_ESPERA'].includes(orden.estado);

export const subirFotoOrden = async (id, tipo, file, req) => {
  if (!TIPOS_FOTO.includes(tipo)) throw new AppError('Tipo de foto inválido');
  if (!file) throw new AppError('Selecciona una imagen');

  const orden = await prisma.ordenTrabajo.findUnique({
    where: { id: parseInt(id) },
    select: {
      id: true,
      estado: true,
      estaCerrada: true,
      pasoRecepcion: true,
      fotoRegistro: true,
      fotoSolicitud: true,
      fotoDesarrollo: true,
      numeroOrden: true,
    },
  });
  if (!orden) throw new NotFoundError('Orden no encontrada');

  const campo = campoFoto[tipo];
  const previa = orden[campo];
  const esAdmin = req.user?.rol === 'ADMIN';
  const ordenTerminada = ['TERMINADO', 'CANCELADO'].includes(orden.estado) || orden.estaCerrada;

  if (ordenTerminada) {
    throw new AppError('La orden ya terminó. Solo se puede ajustar la facturación.');
  }

  if (tipo === 'registro') {
    const recepcionEnCurso = orden.estado === 'EN_ESPERA' && orden.pasoRecepcion != null;
    if (previa && !esAdmin && !recepcionEnCurso) {
      throw new ForbiddenError('La foto de registro ya fue tomada. Solo un administrador puede cambiarla.');
    }
  } else if (tipo === 'solicitud') {
    if (orden.estado !== 'EN_ESPERA' && !esAdmin) {
      throw new ForbiddenError('La foto de solicitud solo se adjunta en recepción o por un administrador.');
    }
  } else if (!puedeEditarDesarrollo(orden)) {
    throw new AppError(
      orden.estado === 'EN_ESPERA'
        ? 'La foto de desarrollo se toma después de aceptar la orden.'
        : 'La foto de desarrollo solo se reemplaza mientras la orden está en trabajo.'
    );
  }

  const snapshotAnterior = previa
    ? await copiarFotoAuditoria(orden.id, tipo, previa)
    : null;

  const ruta = await guardarFotoArchivo(orden.id, tipo, file);
  const snapshotNuevo = await copiarBufferAuditoria(orden.id, tipo, file);

  const actualizada = await prisma.ordenTrabajo.update({
    where: { id: orden.id },
    data: { [campo]: ruta },
    include: includeOrdenDetalle,
  });

  const operacion = previa ? 'REEMPLAZAR' : 'SUBIR';
  await registrarLog(
    req,
    `${operacion} FOTO ${tipo.toUpperCase()}`,
    {
      operacion,
      tipoFoto: tipo,
      imagen: etiquetaFoto[tipo],
      archivoNuevo: ruta,
      archivoAnterior: previa || null,
      snapshotNuevo,
      snapshotAnterior,
      numeroOrden: orden.numeroOrden,
    },
    previa ? { archivo: previa, tipoFoto: tipo } : null,
    orden.id
  );

  return actualizada;
};

export const quitarFotoOrden = async (id, tipo, req) => {
  if (!TIPOS_FOTO.includes(tipo)) throw new AppError('Tipo de foto inválido');

  const orden = await prisma.ordenTrabajo.findUnique({
    where: { id: parseInt(id) },
    select: {
      id: true,
      estado: true,
      estaCerrada: true,
      fotoRegistro: true,
      fotoSolicitud: true,
      fotoDesarrollo: true,
    },
  });
  if (!orden) throw new NotFoundError('Orden no encontrada');
  if (['TERMINADO', 'CANCELADO'].includes(orden.estado) || orden.estaCerrada) {
    throw new AppError('La orden ya terminó. Solo se puede ajustar la facturación.');
  }
  const esAdmin = req.user?.rol === 'ADMIN';
  if (tipo === 'registro' && !esAdmin) {
    throw new ForbiddenError('Solo un administrador puede quitar la foto de registro.');
  }
  if (tipo === 'solicitud' && orden.estado !== 'EN_ESPERA' && !esAdmin) {
    throw new ForbiddenError('Solo un administrador puede quitar la foto de solicitud una vez aceptada la orden.');
  }
  if (tipo === 'desarrollo' && !puedeEditarDesarrollo(orden)) {
    throw new AppError('Ya no se puede quitar la foto de desarrollo.');
  }

  const campo = campoFoto[tipo];
  const previa = orden[campo];
  const snapshotAnterior = previa
    ? await copiarFotoAuditoria(orden.id, tipo, previa)
    : null;
  if (previa) await borrarFotoArchivo(previa);

  const actualizada = await prisma.ordenTrabajo.update({
    where: { id: orden.id },
    data: { [campo]: null },
    include: includeOrdenDetalle,
  });

  await registrarLog(
    req,
    `QUITAR FOTO ${tipo.toUpperCase()}`,
    {
      operacion: 'QUITAR',
      tipoFoto: tipo,
      imagen: etiquetaFoto[tipo],
      archivoNuevo: null,
      archivoAnterior: previa || null,
      snapshotAnterior,
      snapshotNuevo: null,
    },
    previa ? { archivo: previa, tipoFoto: tipo } : { archivo: null, tipoFoto: tipo },
    orden.id
  );
  return actualizada;
};

export const obtenerArchivoFoto = async (id, tipo) => {
  if (!TIPOS_FOTO.includes(tipo)) throw new AppError('Tipo de foto inválido');
  const orden = await prisma.ordenTrabajo.findUnique({
    where: { id: parseInt(id) },
    select: { fotoRegistro: true, fotoSolicitud: true, fotoDesarrollo: true },
  });
  if (!orden) throw new NotFoundError('Orden no encontrada');
  const ruta = orden[campoFoto[tipo]];
  if (!ruta) throw new NotFoundError('Imagen no encontrada');
  return leerFotoArchivo(ruta);
};