<template>
  <button
    type="button"
    class="group relative flex w-full items-center justify-between gap-4 overflow-hidden rounded-2xl border-2 border-lyer-accent/50 bg-gradient-to-r from-lyer-green via-[#301050] to-lyer-ink p-5 text-left shadow-xl shadow-lyer-green/15 transition-all duration-200 hover:border-lyer-accent hover:shadow-lyer-accent/20 active:scale-[0.99] sm:p-6"
    @click="$router.push('/ordenes/nueva')"
  >
    <div class="mesh-pattern pointer-events-none absolute inset-0 opacity-40" />
    <div class="pointer-events-none absolute -bottom-10 -right-10 h-72 w-72 rounded-full bg-lyer-accent/15 blur-3xl transition-opacity group-hover:opacity-90" />

    <div class="relative z-10 flex items-center gap-4 sm:gap-5">
      <span
        class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-2xl font-black leading-none text-lyer-green shadow-md transition-transform duration-200 group-hover:scale-105 sm:h-14 sm:w-14 sm:text-3xl"
      >
        +
      </span>

      <span class="font-display text-lg font-extrabold leading-snug tracking-tight text-white sm:text-xl md:text-2xl">
        Registrar vehículo nuevo - Nueva orden
      </span>
    </div>

    <span
      aria-hidden="true"
      class="relative z-10 hidden shrink-0 text-xl font-bold text-white/80 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-white sm:inline-block"
    >
      →
    </span>
  </button>
</template>