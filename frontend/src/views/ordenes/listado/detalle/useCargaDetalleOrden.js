import { ref, watch } from 'vue';
import { ordenService } from '../../../../services/ordenService.js';

const campoPorTipo = {
  registro: 'fotoRegistro',
  solicitud: 'fotoSolicitud',
  desarrollo: 'fotoDesarrollo',
};

export function useCargaDetalleOrden(props, tiposFoto = ['registro', 'solicitud', 'desarrollo']) {
  const orden = ref(null);
  const loading = ref(false);
  const fotos = ref({ registro: '', solicitud: '', desarrollo: '' });

  const revocarFotos = () => {
    Object.values(fotos.value).forEach((url) => {
      if (url) URL.revokeObjectURL(url);
    });
    fotos.value = { registro: '', solicitud: '', desarrollo: '' };
  };

  const cargarFoto = async (tipo, ruta) => {
    if (fotos.value[tipo]) URL.revokeObjectURL(fotos.value[tipo]);
    fotos.value[tipo] = '';
    if (!ruta || !props.ordenId) return;
    try {
      const blob = await ordenService.descargarFoto(props.ordenId, tipo);
      fotos.value[tipo] = URL.createObjectURL(blob);
    } catch {
      fotos.value[tipo] = '';
    }
  };

  const cargarDetalle = async () => {
    if (!props.ordenId) return;
    loading.value = true;
    try {
      orden.value = await ordenService.obtener(props.ordenId);
      await Promise.all(
        tiposFoto.map((tipo) => cargarFoto(tipo, orden.value[campoPorTipo[tipo]]))
      );
    } catch (error) {
      console.error('Error al cargar detalle:', error);
    } finally {
      loading.value = false;
    }
  };

  watch(
    () => [props.isOpen, props.ordenId],
    ([abierto]) => {
      if (abierto) cargarDetalle();
      else {
        orden.value = null;
        revocarFotos();
      }
    }
  );

  return { orden, loading, fotos };
}