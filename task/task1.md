# HubTab 下一阶段执行方案（2026年6月版）

## 当前状态评估

### 产品

✅ Chrome 商店已上线

✅ 已有自然流量

✅ 已有真实安装

✅ Bug 持续修复

✅ Feedback（Tally）已接入

✅ Help 页面

✅ Privacy 页面

⏳ Edge 审核中

---

### 数据

当前数据：

```text
商店浏览：29
安装：12
用户：4
```

但样本太小：

* 自己至少 2 台设备
* 测试安装若干
* 朋友 CRX 安装不计入商店

因此：

**暂时不要过度分析数据。**

目前无法判断：

* 留存
* 转化率
* 用户画像
* 产品价值

所有统计误差都太大。

---

# 当前阶段目标

不要追求：

```text
DAU
留存
同步功能
AI功能
复杂重构
```

目标只有一个：

```text
获得100个真实用户
```

100用户之前的数据参考价值很有限。

---

# 优先级排序

## P0：持续修 Bug

持续进行。

原则：

```text
明显Bug > 新功能
```

用户量小的时候：

口碑比功能更重要。

---

## P1：建立官网（最重要）

### 域名

直接使用：

```text
hubtab.hubgpt.cc
```

不买新域名。

原因：

* 已有域名
* 成本最低
* 与产品名称一致
* 后续可扩展

例如：

```text
hubtab.hubgpt.cc
chat.hubgpt.cc
```

结构统一。

---

### 官网结构

首页即可。

```text
Hero

Features

Screenshots

FAQ

Footer
```

---

#### Hero

```text
HubTab

Save and organize browser tabs effortlessly.

Install for Chrome
```

配最漂亮的一张截图。

---

#### Features

三个核心卖点：

```text
Save Tabs

Group Sessions

Restore Anytime
```

---

#### Screenshots

展示：

* 收纳前
* 收纳后
* 分组
* 恢复

不要超过 4 张。

---

#### FAQ

```text
What is HubTab?

How is it different from OneTab?

Does it sync?

Is it open source?
```

---

#### Footer

```text
Install
Help
Privacy
Feedback
GitHub
```

---

### 技术方案

推荐：

```text
Astro
```

或者：

```text
VitePress
```

都可以。

控制在：

```text
1天内上线
```

---

# P2：Edge 商店

等待审核。

审核通过后：

同步更新版本。

不要单独维护。

---

# P3：Firefox Add-on

建议上线。

原因：

HubTab 属于：

```text
Tab Manager
Session Manager
OneTab Alternative
```

Firefox 用户群体天然匹配。

投入：

```text
1~2天
```

收益：

额外获得一个流量渠道。

---

# P4：内容曝光

## X

已经发过一次。

不要指望一条帖子起飞。

后续：

```text
功能更新
开发日志
Bug修复
```

持续发即可。

---

## Reddit

优先级高于 X。

目标社区：

```text
r/chrome
r/firefox
r/browsers
r/productivity
```

可发：

```text
I built an open-source alternative to OneTab.
```

重点讲：

* 为什么做
* 与 OneTab 的区别
* 开源

不要直接打广告。

---

# 暂时不做的事情

## 不做 UI 重构

原因：

目前没人因为 UI 离开。

主要问题是：

```text
没人知道 HubTab
```

---

## 不做同步功能

同步是：

```text
100用户以后
```

再考虑。

---

## 不做付费

当前用户规模：

```text
<100
```

付费没有意义。

---

## 不买新域名

当前：

```text
hubtab.hubgpt.cc
```

足够。

---

# 阶段目标

## 2026年6月

完成：

```text
官网上线
Edge上线
```

---

## 2026年7月

完成：

```text
Firefox上线
Reddit发帖
```

---

## 观察指标

不是：

```text
留存率
DAU
```

而是：

```text
真实用户 > 50
```

---

## 下一决策点

达到：

```text
50~100真实用户
```

之后再评估：

* 同步功能
* UI升级
* 品牌域名
* 付费模式

在此之前，HubTab 的核心任务只有一句话：

> 让更多人知道它存在，而不是让它变得更复杂。
