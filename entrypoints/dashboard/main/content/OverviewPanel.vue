<template>
  <div class="overview">
    <section class="stats-row">
      <div class="stat-card" @click="navigate('all')">
        <div class="stat-icon stat-icon--blue"><Layers :size="20" /></div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.totalTabs }}</span>
          <span class="stat-label">收纳总数</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon stat-icon--green"><Database :size="20" /></div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.memorySavedMB }}<span class="stat-unit"> MB</span></span>
          <span class="stat-label">节省内存</span>
        </div>
      </div>
      <div class="stat-card" @click="navigate('recent')">
        <div class="stat-icon stat-icon--purple"><TrendingUp :size="20" /></div>
        <div class="stat-info">
          <span class="stat-value">+{{ stats.thisWeekNew }}</span>
          <span class="stat-label">本周新增</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon stat-icon--red"><AlertTriangle :size="20" /></div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.deadLinks }}</span>
          <span class="stat-label">失效链接</span>
        </div>
      </div>
    </section>

    <section class="charts-row">
      <div class="chart-card">
        <h3 class="chart-title">分组分布</h3>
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
              <span class="donut-label">标签总数</span>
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
        <h3 class="chart-title">近7天收纳趋势</h3>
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

    <section class="health-card">
      <h3 class="chart-title">标签健康</h3>
      <div class="health-list">
        <div class="health-item">
          <div class="health-left">
            <Copy :size="16" class="health-icon health-icon--amber" />
            <span class="health-text">重复标签</span>
            <span class="health-badge">{{ health.duplicates.count }} 个</span>
          </div>
          <span class="health-desc">{{ health.duplicates.desc }}</span>
          <button class="health-action" @click="navigate('all')">查看 &rarr;</button>
        </div>
        <div class="health-item">
          <div class="health-left">
            <Link2Off :size="16" class="health-icon health-icon--red" />
            <span class="health-text">失效链接</span>
            <span class="health-badge">{{ health.deadLinks.count }} 个</span>
          </div>
          <span class="health-desc">{{ health.deadLinks.desc }}</span>
          <button class="health-action" @click="navigate('all')">查看 &rarr;</button>
        </div>
        <div class="health-item">
          <div class="health-left">
            <FolderOpen :size="16" class="health-icon health-icon--slate" />
            <span class="health-text">未分组</span>
            <span class="health-badge">{{ health.ungrouped.count }} 个</span>
          </div>
          <span class="health-desc">{{ health.ungrouped.desc }}</span>
          <button class="health-action" @click="navigate('all')">归档 &rarr;</button>
        </div>
      </div>
    </section>

    <section class="top-sites-card">
      <h3 class="chart-title">热门站点 Top 5</h3>
      <div class="sites-list">
        <div v-for="(site, idx) in topSites" :key="site.domain" class="site-row">
          <span class="site-rank">{{ idx + 1 }}</span>
          <span class="site-domain">{{ site.domain }}</span>
          <div class="site-bar">
            <div class="site-bar-fill" :style="{ width: (site.count / maxSiteCount * 100) + '%' }"></div>
          </div>
          <span class="site-count">{{ site.count }} tabs</span>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue';
import { AlertTriangle, Copy, Database, FolderOpen, Layers, Link2Off, TrendingUp } from '@lucide/vue';

defineOptions({ name: 'OverviewPanel' });

const navigate = inject<(nav: string) => void>('navigate', () => {});

const stats = {
  totalTabs: 128,
  memorySavedMB: 42.3,
  thisWeekNew: 17,
  deadLinks: 3,
};

const groupDist = [
  { name: '工作', value: 45, color: '#1372FD' },
  { name: '个人', value: 32, color: '#FF9800' },
  { name: '学习', value: 23, color: '#9C27B0' },
  { name: '未分组', value: 28, color: '#CBD5E1' },
];

const total = groupDist.reduce((s, g) => s + g.value, 0);
const circ = 2 * Math.PI * 56;

const donutSegments = computed(() => {
  let cum = 0;
  return groupDist.map((g) => {
    const pct = g.value / total;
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

const weeklyTrend = [
  { day: '周一', count: 8 },
  { day: '周二', count: 12 },
  { day: '周三', count: 5 },
  { day: '周四', count: 15 },
  { day: '周五', count: 9 },
  { day: '周六', count: 3 },
  { day: '周日', count: 6 },
];
const maxWeekly = Math.max(...weeklyTrend.map((d) => d.count));

const health = {
  duplicates: { count: 2, desc: 'github.com 重复 3 次' },
  deadLinks: { count: 3, desc: '2 个 404，1 个超时' },
  ungrouped: { count: 28, desc: '建议归档至分组' },
};

const topSites = [
  { domain: 'github.com', count: 15 },
  { domain: 'stackoverflow.com', count: 12 },
  { domain: 'vuejs.org', count: 8 },
  { domain: 'mdn.io', count: 6 },
  { domain: 'npmjs.com', count: 4 },
];
const maxSiteCount = topSites[0]?.count ?? 1;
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
  grid-template-columns: repeat(4, 1fr);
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
      &--green { background: #E8F5E9; color: #4CAF50; }
      &--purple { background: #F3E5F5; color: #9C27B0; }
      &--red { background: #FFEBEE; color: #EF5350; }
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

    .stat-unit {
      font-size: 12px;
      font-weight: 500;
      color: #A0A8B8;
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

.health-card {
  background: #fff;
  border: 1px solid #edf0f3;
  border-radius: 12px;
  padding: 20px 24px;
}

.health-list {
  display: flex;
  flex-direction: column;
}

.health-item {
  display: flex;
  align-items: center;
  padding-block: 12px;
  gap: 12px;

  & + & {
    border-top: 1px solid #f1f5f9;
  }
}

.health-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
}

.health-icon {
  flex: none;

  &--amber { color: #F59E0B; }
  &--red { color: #EF4444; }
  &--slate { color: #64748B; }
}

.health-text {
  font-size: 13px;
  font-weight: 500;
  color: #4A5568;
}

.health-badge {
  font-size: 12px;
  font-weight: 600;
  color: #1A202C;
  background: #f1f5f9;
  padding: 2px 8px;
  border-radius: 99px;
}

.health-desc {
  flex: 1;
  font-size: 12px;
  color: #A0A8B8;
}

.health-action {
  flex: none;
  font-size: 12px;
  font-weight: 500;
  color: #1372FD;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
  transition: background 150ms;

  &:hover {
    background: #E8EFFD;
  }
}

.top-sites-card {
  background: #fff;
  border: 1px solid #edf0f3;
  border-radius: 12px;
  padding: 20px 24px;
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
