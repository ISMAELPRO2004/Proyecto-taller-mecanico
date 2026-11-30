<script setup>
import { ref, computed, watch, nextTick } from 'vue';
import { Car, Plus, Edit3, Search, X, Check } from 'lucide-vue-next';

const props = defineProps({
  vehiculo: { type: Object, required: true },
  marcas: { type: Array, default: () => [] },
  errores: { type: Object, default: () => ({}) },
  bloqueado: { type: Boolean, default: false },
  puedeEditar: { type: Boolean, default: false },
});

const emit = defineEmits(['update:vehiculo', 'crear-marca', 'editar']);

const busquedaMarca = ref('');
const mostrarSugerencias = ref(false);
const marcaInputRef = ref(null);
const nuevaMarca = ref('');
const mostrandoNueva = ref(false);
let ignorarSyncVacio = false;

const patch = (campo, valor) => {
  if (props.bloqueado) return;
  emit('update:vehiculo', { ...props.vehiculo, [campo]: valor });
};

watch(
  () => [props.vehiculo.marcaId, props.marcas],
  ([nuevoId]) => {
    if (!nuevoId) {
      if (ignorarSyncVacio) {
        ignorarSyncVacio = false;
        return;
      }
      busquedaMarca.value = '';
      return;
    }
    const encontrada = props.marcas.find((m) => String(m.id) === String(nuevoId));
    if (encontrada) {
      busquedaMarca.value = encontrada.nombre;
    }
  },
  { immediate: true }
);

const qMarca = computed(() => busquedaMarca.value.trim().toLowerCase());

const marcasFiltradas = computed(() => {
  if (!qMarca.value) return props.marcas;
  return props.marcas.filter((m) => m.nombre.toLowerCase().includes(qMarca.value));
});

const marcaExacta = computed(() => {
  if (!qMarca.value) return null;
  return props.marcas.find((m) => m.nombre.trim().toLowerCase() === qMarca.value) || null;
});

const onInputMarca = (e) => {
  if (props.bloqueado) return;
  busquedaMarca.value = e.target.value;
  mostrarSugerencias.value = true;

  if (props.vehiculo.marcaId) {
    const actual = props.marcas.find((m) => String(m.id) === String(props.vehiculo.marcaId));
    if (!actual || actual.nombre.trim().toLowerCase() !== qMarca.value) {
      ignorarSyncVacio = true;
      patch('marcaId', '');
    }
  }
};

const elegirMarca = (marca) => {
  busquedaMarca.value = marca.nombre;
  mostrarSugerencias.value = false;
  patch('marcaId', marca.id);
};

const limpiarBusquedaMarca = async () => {
  busquedaMarca.value = '';
  mostrarSugerencias.value = true;
  if (props.vehiculo.marcaId) {
    ignorarSyncVacio = true;
    patch('marcaId', '');
  }
  await nextTick();
  marcaInputRef.value?.focus();
};

const onEnterMarca = () => {
  if (marcaExacta.value) {
    elegirMarca(marcaExacta.value);
  } else if (marcasFiltradas.value.length === 1) {
    elegirMarca(marcasFiltradas.value[0]);
  }
};

const ocultarSugerencias = () => {
  setTimeout(() => {
    mostrarSugerencias.value = false;
    if (!props.vehiculo.marcaId && marcaExacta.value) {
      elegirMarca(marcaExacta.value);
    }
  }, 160);
};

const crearMarcaDesdeBusqueda = () => {
  const nombre = busquedaMarca.value.trim();
  if (!nombre || props.bloqueado) return;
  mostrarSugerencias.value = false;
  emit('crear-marca', nombre);
};

const crearMarca = () => {
  if (!nuevaMarca.value.trim() || props.bloqueado) return;
  emit('crear-marca', nuevaMarca.value.trim());
  nuevaMarca.value = '';
  mostrandoNueva.value = false;
};

const campo = 'h-12 w-full rounded-xl border border-lyer-linea/50 bg-lyer-fondo px-4 text-sm text-lyer-fg placeholder:text-lyer-muted focus:border-lyer-cyan focus:outline-none disabled:cursor-not-allowed disabled:opacity-80';
</script>

<template>
  <section class="space-y-6">
    <div class="flex items-center justify-between gap-3">
      <div class="flex items-center gap-2.5">
        <div class="flex h-8 w-8 items-center justify-center rounded-lg border border-lyer-cyan/30 bg-lyer-cyan/10 text-lyer-cyan">
          <Car class="h-4 w-4" />
        </div>
        <h2 class="font-display text-base font-bold uppercase tracking-wider text-lyer-fg md:text-lg">Datos del vehículo</h2>
      </div>
      <button
        v-if="bloqueado && puedeEditar"
        type="button"
        class="inline-flex items-center gap-1 text-sm font-semibold text-lyer-cyan hover:text-lyer-fg"
        @click="$emit('editar')"
      >
        <Edit3 class="h-4 w-4" />
        Editar
      </button>
      <span
        v-else-if="bloqueado"
        class="rounded-md border border-lyer-cyan/30 bg-lyer-cyan/10 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-lyer-cyan"
      >
        Guardado
      </span>
    </div>

    <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
      <div>
        <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-lyer-muted">
          Marca
          <span class="text-lyer-accent">*</span>
        </label>
        <div class="flex items-center gap-2">
          <div :class="['relative min-w-0 flex-1', mostrarSugerencias && !bloqueado && 'z-20']">
            <Search
              v-if="!bloqueado"
              class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-lyer-cyan"
            />
            <input
              ref="marcaInputRef"
              :value="busquedaMarca"
              :disabled="bloqueado"
              autocomplete="off"
              placeholder="Buscar marca (ej: Toyota, Kia...)"
              :class="[
                campo,
                !bloqueado ? 'pl-10 pr-9' : '',
                errores.marcaId ? 'border-rose-400 focus:border-rose-400' : '',
              ]"
              @input="onInputMarca"
              @focus="!bloqueado && (mostrarSugerencias = true)"
              @blur="ocultarSugerencias"
              @keydown.enter.prevent="onEnterMarca"
            />
            <button
              v-if="busquedaMarca && !bloqueado"
              type="button"
              title="Limpiar búsqueda"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-lyer-muted hover:text-lyer-fg"
              @mousedown.prevent="limpiarBusquedaMarca"
            >
              <X class="h-4 w-4" />
            </button>

            <div
              v-if="mostrarSugerencias && !bloqueado"
              class="absolute left-0 right-0 top-full z-30 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-lyer-linea/50 bg-lyer-fondo shadow-xl"
            >
              <button
                v-for="m in marcasFiltradas"
                :key="m.id"
                type="button"
                class="flex w-full items-center justify-between gap-2 border-b border-lyer-linea/30 px-3.5 py-2.5 text-left transition-colors last:border-0 hover:bg-lyer-hover"
                @mousedown.prevent="elegirMarca(m)"
              >
                <span class="truncate text-sm font-semibold text-lyer-fg">{{ m.nombre }}</span>
                <Check
                  v-if="String(vehiculo.marcaId) === String(m.id)"
                  class="h-4 w-4 shrink-0 text-lyer-cyan"
                />
              </button>

              <p
                v-if="marcasFiltradas.length === 0 && !qMarca"
                class="px-3.5 py-3 text-xs text-lyer-muted"
              >
                No hay marcas registradas.
              </p>

              <button
                v-if="qMarca && !marcaExacta"
                type="button"
                class="flex w-full items-center gap-2 border-t border-lyer-linea/40 bg-lyer-panel/60 px-3.5 py-2.5 text-left text-xs font-bold uppercase tracking-wider text-lyer-cyan hover:bg-lyer-hover"
                @mousedown.prevent="crearMarcaDesdeBusqueda"
              >
                <Plus class="h-4 w-4 shrink-0" />
                Crear marca “{{ busquedaMarca.trim() }}”
              </button>
            </div>
          </div>

          <button
            v-if="!bloqueado"
            type="button"
            title="Añadir nueva marca"
            class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-lyer-linea/50 bg-lyer-hover text-lyer-cyan hover:border-lyer-cyan/50"
            @click="mostrandoNueva = !mostrandoNueva"
          >
            <Plus class="h-5 w-5" />
          </button>
        </div>
        <p v-if="errores.marcaId" class="mt-1 text-xs text-rose-300">{{ errores.marcaId }}</p>
        <div v-if="mostrandoNueva && !bloqueado" class="mt-2 flex gap-2">
          <input
            v-model="nuevaMarca"
            placeholder="Nueva marca"
            :class="campo"
            @keyup.enter="crearMarca"
          />
          <button type="button" class="h-12 shrink-0 rounded-xl bg-lyer-accent px-4 text-sm font-bold text-[#1a0633]" @click="crearMarca">
            OK
          </button>
        </div>
      </div>

      <div>
        <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-lyer-muted">
          Modelo
          <span class="text-lyer-accent">*</span>
        </label>
        <input
          :value="vehiculo.modelo"
          :disabled="bloqueado"
          placeholder="ej: Hilux 4x4"
          :class="[campo, errores.modelo ? 'border-rose-400' : '']"
          @input="patch('modelo', $event.target.value)"
        />
        <p v-if="errores.modelo" class="mt-1 text-xs text-rose-300">{{ errores.modelo }}</p>
      </div>

      <div>
        <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-lyer-muted">Kilometraje</label>
        <div class="relative">
          <input
            :value="vehiculo.kilometraje ?? ''"
            type="number"
            :disabled="bloqueado"
            placeholder="Opcional"
            :class="[campo, 'pr-12 font-mono']"
            @input="patch('kilometraje', $event.target.value === '' ? null : $event.target.value)"
          />
          <span class="absolute right-3.5 top-3.5 font-mono text-xs font-bold text-slate-500">KM</span>
        </div>
      </div>

      <div>
        <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-lyer-muted">Horómetro</label>
        <div class="relative">
          <input
            :value="vehiculo.horometro ?? ''"
            type="number"
            :disabled="bloqueado"
            placeholder="Opcional"
            :class="[campo, 'pr-14 font-mono']"
            @input="patch('horometro', $event.target.value === '' ? null : $event.target.value)"
          />
          <span class="absolute right-3.5 top-3.5 font-mono text-xs font-bold text-slate-500">HRS</span>
        </div>
      </div>
    </div>
  </section>
</template>