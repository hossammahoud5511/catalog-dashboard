<template>
  <div class="dashboard" aria-busy="true" aria-live="polite">
    <p class="sr-only">Loading the catalog…</p>

    <section class="intro">
      <SkeletonBlock width="220px" height="26px" />
      <SkeletonBlock width="min(520px, 100%)" height="14px" />
    </section>

    <section class="card filters">
      <SkeletonBlock v-for="index in 4" :key="index" height="64px" />
    </section>

    <section class="stats-grid">
      <article v-for="index in 4" :key="index" class="card stat-card">
        <SkeletonBlock width="55%" height="12px" />
        <SkeletonBlock width="70%" height="28px" />
        <SkeletonBlock width="85%" height="12px" />
      </article>
    </section>

    <div class="panel-grid">
      <section class="card panel">
        <SkeletonBlock width="45%" height="16px" />
        <SkeletonBlock v-for="index in 6" :key="index" :width="`${95 - index * 9}%`" height="22px" />
      </section>

      <section class="card panel">
        <SkeletonBlock width="30%" height="16px" />
        <div class="skeleton-rows">
          <SkeletonBlock v-for="index in 8" :key="index" height="34px" />
        </div>
      </section>
    </div>
  </div>
</template>
