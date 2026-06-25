# 第 6 章 · 支持向量机

> SVM 是机器学习里数学最优雅的模型之一。本章有一条清晰的主线：**最大间隔（想法）→ 对偶问题（求解）→ 核函数（处理非线性）→ 软间隔（容错）→ 支持向量回归 / 核方法（推广）**。顺着这条线走，再硬的公式也有了来龙去脉。

## 一句话理解

**支持向量机要在两类样本之间找一个"最居中"的分界超平面，让它离两边最近的样本都尽可能远——留白越宽，对新样本越稳健。**

## 生活化类比：在两群人之间拉一条线

操场上两群人分站两侧，你要拉一条线把他们分开。能分开的线有无数条，SVM 偏偏选**两边留白最宽**的那条。这样即使有人站得稍微歪了一点，也不容易越线站错边——这就是"鲁棒性强、泛化能力好"。

```mermaid
graph LR
  Q["很多超平面都能分开两类"] --> A["选哪个?"]
  A --> Best["选'正中间'那个:<br/>间隔最大 → 容忍性好 → 泛化最强"]
```

## 核心概念拆解

### 间隔与支持向量

超平面方程为 $\boldsymbol{w}^{\top}\boldsymbol{x} + b = 0$。样本到超平面的距离决定了"间隔"。SVM 要找的就是**让间隔最大**的超平面。

- **支持向量**：离超平面最近的那几个样本（恰好落在间隔边界上）。
- **间隔**：两类支持向量到超平面距离之和，等于 $\dfrac{2}{\lVert \boldsymbol{w}\rVert}$。

::: tip 关键洞察
超平面**只由支持向量决定**，其他样本动一动都不影响——这也是"支持向量机"名字的由来。
:::

## 数学推导

### 基本型：最大间隔

最大化间隔 $\frac{2}{\lVert\boldsymbol{w}\rVert}$，等价于最小化 $\frac{1}{2}\lVert\boldsymbol{w}\rVert^2$，约束是每个样本都被正确分类且在间隔之外：

$$
\min_{\boldsymbol{w}, b}\ \frac{1}{2}\lVert\boldsymbol{w}\rVert^2
\quad \text{s.t.}\quad y_i(\boldsymbol{w}^{\top}\boldsymbol{x}_i + b) \ge 1,\ \ i=1,\dots,m
$$

这是一个**凸二次规划**问题。

### 对偶问题：化繁为简的钥匙

用**拉格朗日乘子法**，对每条约束引入乘子 $\alpha_i \ge 0$：

**第一步**：写拉格朗日函数

$$
L(\boldsymbol{w}, b, \boldsymbol{\alpha}) = \frac{1}{2}\lVert\boldsymbol{w}\rVert^2 + \sum_{i=1}^{m}\alpha_i\bigl(1 - y_i(\boldsymbol{w}^{\top}\boldsymbol{x}_i + b)\bigr)
$$

**第二步**：令 $L$ 对 $\boldsymbol{w}$ 和 $b$ 的偏导为零

$$
\boldsymbol{w} = \sum_{i=1}^{m}\alpha_i y_i \boldsymbol{x}_i, \qquad \sum_{i=1}^{m}\alpha_i y_i = 0
$$

**第三步**：回代，得到**对偶问题**（只含 $\boldsymbol{\alpha}$）：

$$
\max_{\boldsymbol{\alpha}}\ \sum_{i=1}^{m}\alpha_i - \frac{1}{2}\sum_{i=1}^{m}\sum_{j=1}^{m}\alpha_i\alpha_j y_i y_j\,\boldsymbol{x}_i^{\top}\boldsymbol{x}_j
\quad \text{s.t.}\quad \sum_i \alpha_i y_i = 0,\ \alpha_i \ge 0
$$

::: tip 对偶为什么重要
1. 把"求 $\boldsymbol{w}, b$"变成"求 $\boldsymbol{\alpha}$"，样本只以**内积** $\boldsymbol{x}_i^{\top}\boldsymbol{x}_j$ 的形式出现——这为核函数埋下伏笔。
2. 解出来天然稀疏（见下）。
:::

### 解的稀疏性与 KKT 条件

由 **KKT 条件**，对每个样本有 $\alpha_i\bigl(y_i f(\boldsymbol{x}_i) - 1\bigr) = 0$，于是：

- 要么 $\alpha_i = 0$（该样本不出现在最终模型里）；
- 要么 $y_i f(\boldsymbol{x}_i) = 1$（该样本是支持向量）。

::: tip 稀疏性
**训练完成后，大部分样本的 $\alpha_i = 0$，最终模型只与支持向量有关。** 这让 SVM 又快又省。求解常用 **SMO 算法**：每次固定其他变量、只更新一对 $\alpha_i, \alpha_j$，转成单变量二次规划求闭式解，反复迭代直到收敛。
:::

## 核函数：搞定线性不可分

### 问题与思路

如果原始空间里两类样本**线性不可分**怎么办？

```mermaid
graph LR
  P["原始空间线性不可分"] --> Map["映射到更高维特征空间 φ(x)"]
  Map --> Sep["在高维空间线性可分"]
```

把样本 $\boldsymbol{x}$ 映射为高维向量 $\phi(\boldsymbol{x})$，对偶问题里的内积变成 $\phi(\boldsymbol{x}_i)^{\top}\phi(\boldsymbol{x}_j)$。但高维内积可能极难计算（甚至无穷维）。

### 核技巧

**核技巧**：不显式设计映射 $\phi$，而是直接设计一个**核函数**，让它等于高维空间的内积：

$$
\kappa(\boldsymbol{x}_i, \boldsymbol{x}_j) = \phi(\boldsymbol{x}_i)^{\top}\phi(\boldsymbol{x}_j)
$$

::: tip 核技巧省了什么
它**绕过了高维坐标的显式计算**——你永远不需要真的把数据搬到高维，只要算一个低维的核函数值，就等价于在高维算内积。
:::

**Mercer 定理**（充分非必要）：只要一个对称函数对应的核矩阵**半正定**，它就能作为核函数。常用核函数：

| 核函数 | 形式 |
| --- | --- |
| 线性核 | $\boldsymbol{x}_i^{\top}\boldsymbol{x}_j$ |
| 多项式核 | $(\boldsymbol{x}_i^{\top}\boldsymbol{x}_j)^d$ |
| 高斯核（RBF） | $\exp\left(-\frac{\lVert\boldsymbol{x}_i - \boldsymbol{x}_j\rVert^2}{2\sigma^2}\right)$ |

## 软间隔与正则化

### 软间隔：允许犯点错

现实中往往找不到完美分开两类的超平面（或硬要分开就过拟合了）。**软间隔**允许部分样本不满足约束：

```mermaid
graph LR
  Hard["硬间隔: 所有样本都必须分对"] --> Problem["现实难做到, 易过拟合"]
  Problem --> Soft["软间隔: 允许少量样本越界<br/>(引入松弛变量 ξ, 用 C 权衡)"]
```

最理想是用 0/1 损失统计违约样本数，但 0/1 损失**非凸、非连续**，难优化。于是用**替代损失**（数学性质好，是 0/1 损失的上界），最常用 **hinge 损失** $\max(0, 1 - z)$：

$$
\min_{\boldsymbol{w}, b}\ \frac{1}{2}\lVert\boldsymbol{w}\rVert^2 + C\sum_{i=1}^{m}\max\bigl(0,\ 1 - y_i(\boldsymbol{w}^{\top}\boldsymbol{x}_i + b)\bigr)
$$

::: tip 参数 C 的作用
$C$ 权衡"间隔大小"与"分类错误"：$C$ 越大越不容忍错误（趋向硬间隔，易过拟合），$C$ 越小越宽松（间隔更大，容错更多）。hinge 损失保持了解的**稀疏性**。
:::

### 正则化视角

软间隔目标可看作更一般的"正则化"形式：

$$
\underbrace{\frac{1}{2}\lVert\boldsymbol{w}\rVert^2}_{\text{结构风险（模型复杂度）}} + \underbrace{C\sum_i \ell(\cdot)}_{\text{经验风险（拟合训练数据）}}
$$

换掉这两部分就能得到许多模型：换损失得到对率回归，换正则项（L1）得到 LASSO……**这是理解众多模型共性的统一框架。**

## 支持向量回归（SVR）

把支持向量的思想用到**回归**：允许预测值与真实值之间有一个 $\epsilon$ 的偏差——落在 $\epsilon$ "间隔带"内的样本**不计损失**。

```mermaid
graph LR
  SVR["支持向量回归"] --> Band["以预测线为中心建一条 ±ε 间隔带"]
  Band --> InBand["带内样本: 损失为 0"]
  Band --> OutBand["带外样本: 才计算损失"]
  InBand --> Sparse["→ 模型同样稀疏"]
```

对比普通最小二乘（任何偏差都计损失），SVR 的 $\epsilon$ 不敏感损失带来了稀疏性。

## 核方法与表示定理

**表示定理**：无论是 SVM 还是 SVR，学到的模型总可以表示成**核函数的线性组合**：

$$
f(\boldsymbol{x}) = \sum_{i=1}^{m}\alpha_i\,\kappa(\boldsymbol{x}, \boldsymbol{x}_i)
$$

更一般地，对任意单调增正则项和非负损失，最优解都有这种形式。这意味着**很多线性模型都能"核化"**：核 LDA、核 PCA 等。比如核 LDA 就是先把样本映射到高维，再在高维做线性判别分析。

## 常见误区

::: warning 容易踩的坑
1. **核技巧是把数据真搬到高维——错。** 它只算核函数值，等价于高维内积，从不显式构造高维坐标。
2. **C 越大越好——错。** C 太大趋向硬间隔，容易过拟合。
3. **所有样本都参与最终模型——错。** 只有支持向量参与，解是稀疏的。
4. **SVM 只能做分类——错。** SVR 把它推广到回归。
5. **0/1 损失最准就该直接用——不可行。** 它非凸非连续难优化，故用 hinge 等替代损失。
:::

## 费曼自检清单

- [ ] 我能讲清"为什么要最大化间隔"以及间隔为什么是 $\frac{2}{\lVert w\rVert}$ 吗？
- [ ] 对偶问题是怎么从原问题推出来的（三步）？它带来了哪两个好处？
- [ ] 什么是支持向量？为什么 SVM 的解是稀疏的（用 KKT 解释）？
- [ ] 核技巧到底省了什么计算？Mercer 定理说了什么？
- [ ] 软间隔为什么需要替代损失？参数 C 控制什么？
- [ ] 表示定理说了什么？为什么它能让模型"核化"？

## 一句话小结

**SVM = 最大间隔思想 + 对偶求解（稀疏）+ 核技巧（非线性）+ 软间隔（容错）。** 它通过最大化间隔获得强泛化，用对偶和 KKT 得到只依赖支持向量的稀疏解，用核函数优雅地处理线性不可分，再用软间隔容忍噪声，并能推广到回归（SVR）和其他模型的核化。

下一章 [贝叶斯分类器](/chapters/ch07-bayes) 从概率的视角重新看待分类问题。
