# 大湾区旅游推荐系统

> 基于协同过滤的大湾区旅游推荐系统 - Spring Boot 3 + React 19 全栈实现

## 目录结构

```
dawantravel/
├── README.md                 # 产品需求文档
├── CLAUDE.md                 # AI 协作指南
├── dawantravel-end/          # Spring Boot 后端
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/dawantravel/
│       │   ├── DawanTravelApplication.java
│       │   ├── common/       # Result / ResultCode / PageResult
│       │   ├── config/       # SecurityConfig / RedisConfig / MybatisPlusConfig
│       │   ├── controller/   # AuthController / SpotController / CityController ...
│       │   ├── dto/          # 请求 DTO
│       │   ├── entity/       # 实体
│       │   ├── exception/    # 全局异常
│       │   ├── mapper/       # MyBatis-Plus Mapper
│       │   ├── security/     # JWT 过滤器 / 鉴权
│       │   ├── service/      # 业务 + 实现
│       │   ├── task/         # @Scheduled 定时任务
│       │   ├── util/         # 工具 (JwtUtil / SimilarityUtil)
│       │   └── vo/           # 视图对象
│       └── resources/
│           ├── application.yml
│           └── db/           # schema.sql + 4 个 seed.sql
└── dawantravel-front/        # React 19 + Vite 前端
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.js
    └── src/
        ├── main.tsx
        ├── index.css
        ├── routeTree.tsx     # TanStack Router 路由树
        ├── api/              # Axios 客户端 + 模块化 API
        ├── components/       # Layout / SpotCard / Carousel / UI 基础组件
        ├── pages/            # 11 个业务页面
        │   └── admin/        # 4 个后台页面
        ├── stores/           # Zustand stores
        ├── lib/utils.ts
        └── types/            # TypeScript 类型
```

## 快速开始

### 1. 准备环境

| 组件     | 版本     |
| -------- | -------- |
| JDK      | 17+      |
| Maven    | 3.8+     |
| MySQL    | 8.0+     |
| Redis    | 7+       |
| Node.js  | 20+      |
| npm      | 10+      |

### 2. 初始化数据库

```bash
# 登录 MySQL
mysql -u root -p

# 执行建表脚本
source dawantravel-end/src/main/resources/db/schema.sql;

# 执行种子数据 (按顺序)
source dawantravel-end/src/main/resources/db/seed_cities.sql;
source dawantravel-end/src/main/resources/db/seed_tags.sql;
source dawantravel-end/src/main/resources/db/seed_spots.sql;
source dawantravel-end/src/main/resources/db/seed_relations.sql;
```

`schema.sql` 会自动建库 `dawantravel`，包含 8 张表并预置索引。

种子数据包含：
- 11 个大湾区城市
- 9 个常用标签
- 65 个真实大湾区景点
- 1 个管理员 + 4 个测试用户
- 50+ 条评分/评论
- 16 条收藏

### 3. 启动后端

```bash
cd dawantravel-end

# 修改 src/main/resources/application.yml 中的 datasource 用户名/密码

./mvnw spring-boot:run
# 或
mvn spring-boot:run
```

启动成功后访问 `http://localhost:8080/api`。

**预置账号**（密码统一为 `123456`）：
- 管理员：`admin`
- 普通用户：`alice` / `bob` / `carol` / `david`

> 注：`seed_relations.sql` 中提供的 BCrypt 哈希对应明文 `123456`。如果登录失败，可以用 `/api/auth/register` 重新注册账号。

### 4. 启动前端

```bash
cd dawantravel-front
npm install
npm run dev
```

前端默认运行在 `http://localhost:5173`，已配置 `/api` 代理到 `http://localhost:8080`。

## 核心功能

### ✅ 游客功能
- 首页：轮播横幅、分类入口、个性化推荐（已登录）、热门榜 Top 20、城市导航
- 景点列表：分页、城市/分类/评分筛选、综合/收藏/价格等多种排序、关键词搜索
- 景点详情：图片轮播、评分评论、收藏、相似推荐、猜你喜欢
- 城市详情：城市介绍 + 该城市 Top 10 景点
- 搜索：按关键词检索景点
- 登录/注册：JWT 认证，密码 BCrypt 加密

### ✅ 登录用户功能
- 收藏/取消收藏景点
- 评分（1-5 星）和文字评论
- 个人中心：编辑昵称/头像、修改密码
- 行程规划：选择城市/天数/偏好，AI 智能生成每日 3 个景点
- 我的行程列表与详情

### ✅ 后台管理（管理员）
- 仪表盘：7 个统计卡片 + 7 日评论趋势图 + 热门景点 Top 10 柱状图
- 景点管理：表格 + 新增/编辑表单（含标签、轮播图）
- 城市管理：卡片式 + 新增/编辑模态框
- 评论管理：评论列表 + 删除

## 推荐算法

### 混合协同过滤（User-CF + Item-CF）
- **User-CF**：基于 Pearson 相关系数，K=10 邻居，相似度阈值 > 0.2
- **Item-CF**：基于景点标签的 Jaccard 相似度
- **混合权重**：User-CF 60% + Item-CF 40%
- **多样性约束**：同一推荐列表中，城市/分类不超过 3 个（R-17）
- **冷启动**：评分 < 3 条 → 热门 + 同城市景点兜底

### Redis 缓存
| Key                     | 类型 | TTL   |
| ----------------------- | ---- | ----- |
| `rec:personal:{userId}` | List | 24h   |
| `rec:hot`               | List | 1h    |
| `rec:similar:{spotId}`  | List | 24h   |

### 定时任务
- 每日凌晨 2:00 自动重算（`@Scheduled`）
- 启动后 1 分钟预热

## API 速览

| 模块     | 路径                              | 鉴权 |
| -------- | --------------------------------- | ---- |
| 认证     | `/api/auth/{register,login,me,profile}` | 部分 |
| 城市     | `/api/cities[/{id}]`              | 部分 |
| 景点     | `/api/spots[/{id}]`               | 部分 |
| 标签     | `/api/spots/tags`                 | ❌    |
| 收藏评分 | `/api/spots/{id}/{favorite,rating}` | ✅    |
| 推荐     | `/api/recommend/{personal,hot,similar,guess}` | 部分 |
| 行程     | `/api/plans[/{id}]`               | ✅    |
| 后台     | `/api/admin/{dashboard,comments}` | ✅ 管理员 |

完整接口见后端 `controller/` 目录或原文 `README.md` §五。

## 技术栈

**后端**
- Spring Boot 3.3 + Spring Security 6 + JJWT 0.12
- MyBatis-Plus 3.5.7 + MySQL 8 + Redis 7
- Apache Commons Math（保留以备扩展）
- `@Scheduled` 离线计算

**前端**
- React 19 + TypeScript 5 + Vite 5
- TanStack Router (file-based) + TanStack Query
- Zustand 持久化（auth + filter）
- Tailwind CSS + shadcn 风格基础组件
- ECharts (admin charts) + Embla Carousel (spot 轮播)
- Axios + JWT 注入

## 注意事项

1. **首次运行**：
   - 启动后端时会自动预热推荐缓存
   - 离线推荐计算 1 分钟左右（取决于数据量）
2. **生产部署**：
   - 修改 `application.yml` 中 `jwt.secret`、`datasource` 密码
   - 修改 `seed_relations.sql` 中 admin 真实密码的 BCrypt 哈希
   - 前端 `npm run build` 后将 `dist/` 部署到 Nginx
3. **Redis 不可用**：推荐接口会自动降级为实时计算（仍然可用，只是慢一些）

## License

仅供学习使用。
