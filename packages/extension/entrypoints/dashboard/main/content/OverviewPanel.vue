<template>
  <div class="overview">
    <section class="stats-row">
      <div class="stat-card" @click="navigate('all')">
        <div class="stat-icon stat-icon--blue"><Layers :size="20" /></div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.totalTabs }}</span>
          <span class="stat-label">{{ t('overview.totalCollected') }}</span>
        </div>
      </div>
      <div class="stat-card" @click="navigate('recent')">
        <div class="stat-icon stat-icon--purple"><TrendingUp :size="20" /></div>
        <div class="stat-info">
          <span class="stat-value">+{{ stats.thisWeekNew }}</span>
          <span class="stat-label">{{ t('overview.newThisWeek') }}</span>
        </div>
      </div>
    </section>

    <section class="top-sites-card">
      <h3 class="chart-title">{{ t('overview.topSites') }}</h3>
      <div v-if="topSites.length" class="sites-list">
        <div v-for="(site, idx) in topSites" :key="site.domain" class="site-row">
          <span class="site-rank">{{ idx + 1 }}</span>
          <span class="site-domain">{{ site.domain }}</span>
          <div class="site-bar">
            <div class="site-bar-fill" :style="{ width: (site.count / maxSiteCount * 100) + '%' }"></div>
          </div>
          <span class="site-count">{{ site.count }} tabs</span>
        </div>
      </div>
      <div v-else class="sites-empty">
        <Globe :size="32" stroke-width="1.5" class="sites-empty-icon" />
        <span class="sites-empty-text">{{ t('overview.noSiteData') }}</span>
      </div>
    </section>

    <section class="charts-row">
      <div class="chart-card">
        <h3 class="chart-title">{{ t('overview.categoryDist') }}</h3>
        <div class="donut-wrapper">
          <div class="donut-chart">
            <svg viewBox="0 0 140 140">
              <circle cx="70" cy="70" r="56" fill="none" stroke="#f1f5f9" stroke-width="18" />
              <circle
                v-for="seg in donutSegments"
                :key="seg.name"
                cx="70" cy="70" r="56"
                fill="none"
                :stroke="seg.color"
                stroke-width="18"
                :stroke-dasharray="seg.dash + ' ' + circ"
                :stroke-dashoffset="seg.offset"
                stroke-linecap="butt"
                transform="rotate(-90 70 70)"
              />
            </svg>
            <div class="donut-center">
              <span class="donut-value">{{ stats.totalTabs }}</span>
              <span class="donut-label">{{ t('overview.totalTabs') }}</span>
            </div>
          </div>
          <div class="donut-legend">
            <div v-for="seg in donutSegments" :key="seg.name" class="legend-item">
              <span class="legend-dot" :style="{ background: seg.color }"></span>
              <span class="legend-name">{{ seg.name }}</span>
              <span class="legend-value">{{ seg.value }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="chart-card">
        <h3 class="chart-title">{{ t('overview.weeklyTrend') }}</h3>
        <div class="bar-wrapper">
          <div v-for="item in weeklyTrend" :key="item.day" class="bar-col">
            <span class="bar-value">{{ item.count }}</span>
            <div class="bar-track">
              <div class="bar-fill" :style="{ height: (item.count / maxWeekly * 100) + '%' }"></div>
            </div>
            <span class="bar-label">{{ item.day }}</span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Globe, Layers, TrendingUp } from '@lucide/vue';
import { useI18n } from 'vue-i18n';
import { useTabGroups } from '@/composables/useTabGroups';
import { useTabs } from '@/composables/useTabs';
import { useCategories } from '@/composables/useCategories';
import { getCategoryDisplayName } from '@/composables/useI18n';

defineOptions({ name: 'OverviewPanel' });

const { t } = useI18n()
const { setNav } = useTabGroups()
const { allTabs } = useTabs()
const { list: categories } = useCategories()

const CATEGORY_COLORS: Record<string, string> = {
  uncategorized: '#CBD5E1',
  work: '#1372FD',
  personal: '#FF9800',
  study: '#9C27B0',
}
const CATEGORY_FALLBACK_COLOR = '#94A3B8'

function navigate(nav: string) {
  setNav(nav)
}

const totalTabs = computed(() => allTabs.value.length)
const thisWeekNew = computed(() => {
  const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
  return allTabs.value.filter(t => t.createdAt > oneWeekAgo).length
})

const stats = computed(() => ({
  totalTabs: totalTabs.value,
  thisWeekNew: thisWeekNew.value,
}))

const groupDist = computed(() => {
  const catMap: Record<string, number> = {}
  allTabs.value.forEach(t => {
    catMap[t.categoryId] = (catMap[t.categoryId] || 0) + 1
  })
  return categories.value.map(cat => ({
    name: getCategoryDisplayName(cat),
    value: catMap[cat.id] || 0,
    color: CATEGORY_COLORS[cat.id] || CATEGORY_FALLBACK_COLOR,
  }))
})

const total = computed(() => groupDist.value.reduce((s, g) => s + g.value, 0));
const circ = 2 * Math.PI * 56;

const donutSegments = computed(() => {
  let cum = 0;
  const totalVal = total.value || 1;
  return groupDist.value.map((g) => {
    const pct = g.value / totalVal;
    const dash = pct * circ;
    const seg = {
      ...g,
      pct: Math.round(pct * 100),
      dash,
      offset: -cum,
    };
    cum += dash;
    return seg;
  });
});

const weeklyTrend = computed(() => {
  const days = [t('day.sun'), t('day.mon'), t('day.tue'), t('day.wed'), t('day.thu'), t('day.fri'), t('day.sat')]
  const counts = new Array(7).fill(0)
  const now = new Date()
  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
  allTabs.value.forEach(t => {
    if (t.createdAt > sevenDaysAgo) {
      const d = new Date(t.createdAt)
      counts[d.getDay()]++
    }
  })
  const today = now.getDay()
  return days.map((day, i) => ({
    day: days[(today + 1 + i) % 7],
    count: counts[(today + 1 + i) % 7],
  }))
})
const maxWeekly = computed(() => Math.max(1, ...weeklyTrend.value.map((d) => d.count)))

const topSites = computed(() => {
  const domainMap: Record<string, number> = {}
  allTabs.value.forEach(t => {
    domainMap[t.domain] = (domainMap[t.domain] || 0) + 1
  })
  return Object.entries(domainMap)
    .map(([domain, count]) => ({ domain, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
})
const maxSiteCount = computed(() => topSites.value[0]?.count ?? 1)
</script>

<style lang="scss" scoped>
.overview {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;

  .stat-card {
    background: #fff;
    border: 1px solid #edf0f3;
    border-radius: 12px;
    padding: 16px 20px;
    display: flex;
    align-items: center;
    gap: 16px;
    cursor: default;
    transition: box-shadow 150ms, border-color 150ms;

    &:has(.stat-icon--blue):hover {
      border-color: #1372FD;
      box-shadow: 0 2px 12px rgba(19, 114, 253, 0.1);
      cursor: pointer;
    }

    &:has(.stat-icon--purple):hover {
      border-color: #9C27B0;
      box-shadow: 0 2px 12px rgba(156, 39, 176, 0.1);
      cursor: pointer;
    }

    .stat-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex: none;

      &--blue { background: #E8EFFD; color: #1372FD; }
      &--purple { background: #F3E5F5; color: #9C27B0; }
    }

    .stat-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .stat-value {
      font-size: 22px;
      font-weight: 700;
      color: #1A202C;
      line-height: 1.2;
    }

    .stat-label {
      font-size: 12px;
      color: #6B7689;
    }
  }
}

.charts-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.chart-card {
  background: #fff;
  border: 1px solid #edf0f3;
  border-radius: 12px;
  padding: 20px 24px;
}

.chart-title {
  font-size: 13px;
  font-weight: 700;
  color: #4A5568;
  margin: 0 0 16px;
}

.donut-wrapper {
  display: flex;
  align-items: center;
  gap: 24px;
}

.donut-chart {
  position: relative;
  width: 140px;
  height: 140px;
  flex: none;

  .donut-center {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    pointer-events: none;
  }

  .donut-value {
    font-size: 26px;
    font-weight: 700;
    color: #1A202C;
    line-height: 1;
  }

  .donut-label {
    font-size: 11px;
    color: #A0A8B8;
    margin-top: 2px;
  }
}

.donut-legend {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 3px;
  flex: none;
}

.legend-name {
  font-size: 12px;
  color: #4A5568;
  flex: 1;
  min-width: 40px;
}

.legend-value {
  font-size: 12px;
  font-weight: 600;
  color: #1A202C;
}

.bar-wrapper {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 4px;
  height: 160px;
  padding-top: 8px;
}

.bar-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  height: 100%;
}

.bar-value {
  font-size: 11px;
  font-weight: 600;
  color: #A0A8B8;
}

.bar-track {
  flex: 1;
  width: 100%;
  max-width: 36px;
  background: #f1f5f9;
  border-radius: 6px 6px 0 0;
  display: flex;
  align-items: flex-end;
  overflow: hidden;
}

.bar-fill {
  width: 100%;
  background: linear-gradient(180deg, #1372FD 0%, #6DB3FF 100%);
  border-radius: 6px 6px 0 0;
  min-height: 4px;
  transition: height 400ms ease;
}

.bar-label {
  font-size: 11px;
  color: #6B7689;
}

.top-sites-card {
  background: #fff;
  border: 1px solid #edf0f3;
  border-radius: 12px;
  padding: 20px 24px;

  .sites-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding-block: 28px;
  }

  .sites-empty-icon {
    color: #CBD5E1;
  }

  .sites-empty-text {
    font-size: 13px;
    color: #A0A8B8;
  }
}

.sites-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.site-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-block: 6px;
}

.site-rank {
  width: 20px;
  height: 20px;
  border-radius: 6px;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  color: #6B7689;
  flex: none;
}

.site-domain {
  width: 130px;
  font-size: 13px;
  font-weight: 500;
  color: #4A5568;
  flex: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.site-bar {
  flex: 1;
  height: 6px;
  background: #f1f5f9;
  border-radius: 3px;
  overflow: hidden;

  .site-bar-fill {
    height: 100%;
    background: #1372FD;
    border-radius: 3px;
    transition: width 400ms ease;
  }
}

.site-count {
  font-size: 12px;
  font-weight: 600;
  color: #1A202C;
  flex: none;
  width: 44px;
  text-align: right;
}
</style>
