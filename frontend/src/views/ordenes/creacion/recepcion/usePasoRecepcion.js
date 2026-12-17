import { ordenService } from '../../../../services/ordenService.js';
import { notify } from '../../../../utils/alerts.js';
import {
  limpiarBorradorLocal,
  guardarFotoLocal,
  leerFotoLocal,
  borrarFotoLocal,
} from '../../../../utils/borradorRecepcion.js';

export function usePasoRecepcion(ctx) {
  const {
    form,
    errores,
    ordenId,
    fotoSrc,
    archivoRegistro,
    subiendoFoto,
    fotoSolicitudSrc,
    archivoSolicitud,
    subiendoFotoSolicitud,
    guardando,
    router,
    claveFoto,
    claveFotoSolicitud,
  } = ctx;

  const cargarFotoRegistro = async (id, ruta) => {
    if (fotoSrc.value) URL.revokeObjectURL(fotoSrc.value);
    fotoSrc.value = '';
    if (!ruta || !id) return;
    try {
      const blob = await ordenService.descargarFoto(id, 'registro');
      fotoSrc.value = URL.createObjectURL(blob);
    } catch {
      fotoSrc.value = '';
    }
  };

  const cargarFotoSolicitud = async (id, ruta) => {
    if (fotoSolicitudSrc.value) URL.revokeObjectURL(fotoSolicitudSrc.value);
    fotoSolicitudSrc.value = '';
    if (!ruta || !id) return;
    try {
      const blob = await ordenService.descargarFoto(id, 'solicitud');
      fotoSolicitudSrc.value = URL.createObjectURL(blob);
    } catch {
      fotoSolicitudSrc.value = '';
    }
  };

  const restaurarFotoPendiente = async () => {
    if (form.value.fotoRegistro) {
      await borrarFotoLocal(claveFoto()).catch(() => {});
    } else {
      const file = await leerFotoLocal(claveFoto()).catch(() => null);
      if (file) {
        archivoRegistro.value = file;
        if (fotoSrc.value) URL.revokeObjectURL(fotoSrc.value);
        fotoSrc.value = URL.createObjectURL(file);
      }
    }

    if (form.value.fotoSolicitud) {
      await borrarFotoLocal(claveFotoSolicitud()).catch(() => {});
    } else {
      const fileSol = await leerFotoLocal(claveFotoSolicitud()).catch(() => null);
      if (fileSol) {
        archivoSolicitud.value = fileSol;
        if (fotoSolicitudSrc.value) URL.revokeObjectURL(fotoSolicitudSrc.value);
        fotoSolicitudSrc.value = URL.createObjectURL(fileSol);
      }
    }
  };

  const alElegirFoto = async (file) => {
    if (!file) return;
    errores.value = { ...errores.value, fotoRegistro: '' };
    archivoRegistro.value = file;
    if (fotoSrc.value?.startsWith('blob:')) URL.revokeObjectURL(fotoSrc.value);
    fotoSrc.value = URL.createObjectURL(file);
    const clave = claveFoto();
    try {
      await guardarFotoLocal(clave, file);
    } catch {
      /* respaldo opcional en navegador */
    }
    ctx.persistirLocal();
    if (!ordenId.value) return;

    subiendoFoto.value = true;
    try {
      const ordenFoto = await ordenService.subirFoto(ordenId.value, 'registro', file);
      form.value.fotoRegistro = ordenFoto.fotoRegistro || form.value.fotoRegistro;
      archivoRegistro.value = null;
      await borrarFotoLocal(clave).catch(() => {});
      await cargarFotoRegistro(ordenId.value, form.value.fotoRegistro);
    } catch (e) {
      notify.error(
        'No se pudo subir la foto',
        e.response?.data?.message || 'Quedó en este borrador y se reintentará al finalizar.',
      );
    } finally {
      subiendoFoto.value = false;
    }
  };

  const quitarRegistro = async () => {
    const habiaPendiente = !!archivoRegistro.value;
    archivoRegistro.value = null;
    await borrarFotoLocal(claveFoto()).catch(() => {});
    if (habiaPendiente) {
      // Solo se descarta la foto que aún no subió; la del servidor (si hay) vuelve a mostrarse.
      await cargarFotoRegistro(ordenId.value, form.value.fotoRegistro);
      ctx.persistirLocal();
      return;
    }
    if (!ordenId.value || !form.value.fotoRegistro) return;
    subiendoFoto.value = true;
    try {
      await ordenService.quitarFoto(ordenId.value, 'registro');
      form.value.fotoRegistro = '';
      if (fotoSrc.value) URL.revokeObjectURL(fotoSrc.value);
      fotoSrc.value = '';
      notify.success('Foto quitada');
    } catch (e) {
      notify.error('No se pudo quitar', e.response?.data?.message);
    } finally {
      subiendoFoto.value = false;
    }
  };

  const alElegirFotoSolicitud = async (file) => {
    if (!file) return;
    archivoSolicitud.value = file;
    if (fotoSolicitudSrc.value?.startsWith('blob:')) URL.revokeObjectURL(fotoSolicitudSrc.value);
    fotoSolicitudSrc.value = URL.createObjectURL(file);
    const clave = claveFotoSolicitud();
    try {
      await guardarFotoLocal(clave, file);
    } catch {
      /* respaldo opcional en navegador */
    }
    ctx.persistirLocal();
    if (!ordenId.value) return;

    subiendoFotoSolicitud.value = true;
    try {
      const ordenFoto = await ordenService.subirFoto(ordenId.value, 'solicitud', file);
      form.value.fotoSolicitud = ordenFoto.fotoSolicitud || form.value.fotoSolicitud;
      archivoSolicitud.value = null;
      await borrarFotoLocal(clave).catch(() => {});
      await cargarFotoSolicitud(ordenId.value, form.value.fotoSolicitud);
    } catch (e) {
      notify.error(
        'No se pudo subir la foto de solicitud',
        e.response?.data?.message || 'Quedó en este borrador y se reintentará al finalizar.',
      );
    } finally {
      subiendoFotoSolicitud.value = false;
    }
  };

  const quitarSolicitud = async () => {
    const habiaPendiente = !!archivoSolicitud.value;
    archivoSolicitud.value = null;
    await borrarFotoLocal(claveFotoSolicitud()).catch(() => {});
    if (habiaPendiente) {
      // Solo se descarta la foto que aún no subió; la del servidor (si hay) vuelve a mostrarse.
      await cargarFotoSolicitud(ordenId.value, form.value.fotoSolicitud);
      ctx.persistirLocal();
      return;
    }
    if (!ordenId.value || !form.value.fotoSolicitud) return;
    subiendoFotoSolicitud.value = true;
    try {
      await ordenService.quitarFoto(ordenId.value, 'solicitud');
      form.value.fotoSolicitud = '';
      if (fotoSolicitudSrc.value) URL.revokeObjectURL(fotoSolicitudSrc.value);
      fotoSolicitudSrc.value = '';
      notify.success('Foto de solicitud quitada');
    } catch (e) {
      notify.error('No se pudo quitar', e.response?.data?.message);
    } finally {
      subiendoFotoSolicitud.value = false;
    }
  };

  const validarTrabajo = () => {
    const e = {};
    const { estadoIngreso, observacionIngreso, descripcionInformal } = form.value;
    if (!descripcionInformal?.trim()) {
      e.descripcionInformal = 'Escribe la solicitud del cliente';
    }
    if (!archivoRegistro.value && !form.value.fotoRegistro) {
      e.fotoRegistro = 'La foto de registro inicial es obligatoria';
    }
    if (estadoIngreso === 'OBSERVADO' && !observacionIngreso?.trim()) {
      e.observacionIngreso = 'Describe la observación de ingreso';
    }
    errores.value = e;
    return Object.keys(e).length === 0;
  };

  const completarBorrador = async () => {
    if (!ordenId.value) return;
    if (!validarTrabajo()) {
      return notify.error('Revisa la recepción', 'La solicitud del cliente y la foto inicial son obligatorias.');
    }

    guardando.value = true;
    try {
      if (archivoRegistro.value) {
        subiendoFoto.value = true;
        try {
          const ordenFoto = await ordenService.subirFoto(ordenId.value, 'registro', archivoRegistro.value);
          form.value.fotoRegistro = ordenFoto.fotoRegistro || form.value.fotoRegistro;
          archivoRegistro.value = null;
        } catch (e) {
          notify.error('No se pudo subir la foto', e.response?.data?.message || 'Vuelve a elegirla.');
          return;
        }
      }

      if (archivoSolicitud.value) {
        subiendoFotoSolicitud.value = true;
        try {
          const ordenSol = await ordenService.subirFoto(ordenId.value, 'solicitud', archivoSolicitud.value);
          form.value.fotoSolicitud = ordenSol.fotoSolicitud || form.value.fotoSolicitud;
          archivoSolicitud.value = null;
        } catch (e) {
          notify.error('No se pudo subir la foto de solicitud', e.response?.data?.message || 'Vuelve a elegirla.');
          return;
        }
      }

      await ordenService.completarRecepcion(ordenId.value, {
        descripcionInformal: form.value.descripcionInformal.trim(),
        estadoIngreso: form.value.estadoIngreso,
        observacionIngreso: form.value.observacionIngreso || null,
      });

      notify.success('Borrador listo', 'La orden quedó en espera de validación.');
      await limpiarBorradorLocal();
      router.push('/ordenes');
    } catch (e) {
      const msg = e.response?.data?.errors?.[0]?.mensaje
        || e.response?.data?.message
        || 'No se pudo guardar.';
      notify.error('Error', msg);
    } finally {
      guardando.value = false;
      subiendoFoto.value = false;
      subiendoFotoSolicitud.value = false;
    }
  };

  return {
    cargarFotoRegistro,
    cargarFotoSolicitud,
    restaurarFotoPendiente,
    alElegirFoto,
    quitarRegistro,
    alElegirFotoSolicitud,
    quitarSolicitud,
    completarBorrador,
  };
}