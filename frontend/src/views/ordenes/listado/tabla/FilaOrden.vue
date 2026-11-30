<script setup>
import AccionesOrden from './AccionesOrden.vue';
import { useTablaOrdenes } from './useTablaOrdenes.js';
import {
  fechaOrden,
  esFechaHoy,
  nombreClienteOrden,
  pillEstado,
  etiquetaEstado,
} from './ordenTabla.js';

defineProps({
  orden: { type: Object, required: true },
  imprimiendoId: { type: [Number, String, null], default: null },
});

defineEmits(['verDetalle', 'imprimir', 'editar', 'eliminar', 'aceptar', 'factura', 'cancelar']);

const { recepcionPendiente, verFacturaPendiente } = useTablaOrdenes();
</script>

<template>
  <tr class="transition-colors hover:bg-white/5">
    <td class="whitespace-nowrap px-4 py-3.5">
      <span class="inline-block rounded-md border border-lyer-linea/60 bg-lyer-fondo px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-lyer-fg">
        {{ orden.placa }}
      </span>
    </td>

    <td class="px-4 py-3.5">
      <div class="flex flex-wrap items-center gap-1.5">
        <span :class="['whitespace-nowrap rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider', pillEstado(orden.estado)]">
          {{ etiquetaEstado(orden.estado) }}
        </span>
        <span
          v-if="recepcionPendiente(orden)"
          class="whitespace-nowrap rounded-md border border-amber-500/35 bg-amber-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-amber-200"
        >
          Pendiente a terminar
        </span>
        <span
          v-if="verFacturaPendiente(orden)"
          class="whitespace-nowrap rounded-md border border-amber-500/35 bg-amber-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-amber-200"
        >
          Factura pendiente
        </span>
      </div>
    </td>

    <td class="whitespace-nowrap px-4 py-3.5 font-semibold text-lyer-fg">
      {{ nombreClienteOrden(orden) }}
    </td>

    <td class="whitespace-nowrap px-4 py-3.5 font-mono text-xs">
      <span
        v-if="esFechaHoy(orden)"
        class="rounded-md border border-lyer-accent/40 bg-lyer-accent/15 px-2 py-0.5 font-bold tracking-wider text-lyer-accent"
      >
        {{ fechaOrden(orden) }}
      </span>
      <span v-else class="text-lyer-muted">
        {{ fechaOrden(orden) }}
      </span>
    </td>

    <td class="px-4 py-3.5">
      <AccionesOrden
        :orden="orden"
        :imprimiendo-id="imprimiendoId"
        @ver-detalle="$emit('verDetalle', $event)"
        @imprimir="$emit('imprimir', $event)"
        @editar="$emit('editar', $event)"
        @eliminar="$emit('eliminar', $event)"
        @aceptar="$emit('aceptar', $event)"
        @factura="$emit('factura', $event)"
        @cancelar="$emit('cancelar', $event)"
      />
    </td>
  </tr>
</template>