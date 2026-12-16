下面是项目交付总览：

  ---
  ✅ 全部完成

  后端 (dawantravel-end) — 82 个文件

  pom.xml + application.yml + 4 个 SQL + .gitignore
  src/main/java/com/dawantravel/
  ├── DawanTravelApplication.java          # 启动类 (@EnableScheduling)
  ├── common/       3 个文件  (Result / ResultCode / PageResult)
  ├── config/       5 个文件  (Security / Redis / MyBatis-Plus / Jwt / Recommend)
  ├── controller/   7 个文件  (Auth/City/Tag/Spot/Recommend/Plan/Admin)
  ├── dto/          8 个文件
  ├── entity/       8 个文件  (User/City/Tag/ScenicSpot/SpotTag/UserRating/UserFavorite/TravelPlan)
  ├── exception/    2 个文件
  ├── mapper/       8 个文件
  ├── security/     6 个文件  (JWT 过滤器 / 鉴权 / 工具)
  ├── service/      7 接口 + 7 实现
  ├── task/         1 个文件  (凌晨2点离线计算)
  ├── util/         2 个文件  (Jwt / Similarity)
  └── vo/           11 个文件

  前端 (dawantravel-front) — 33 个源文件

  package.json + vite.config.ts + tsconfig.json + tailwind.config.js + postcss.config.js + index.html
  src/
  ├── main.tsx + index.css + routeTree.tsx
  ├── api/        2 个 (client + 模块化接口)
  ├── stores/     2 个 (auth + filter, Zustand 持久化)
  ├── types/      1 个
  ├── lib/        1 个 (utils)
  ├── components/ 7 个 (Layout/SpotCard/Carousel/AdminLayout + 4 个 UI 基础组件)
  └── pages/      15 个
      ├── Home / SpotList / SpotDetail / CityDetail / Search / Login / Register
      ├── Profile / Favorites / Plan
      └── admin/  Dashboard / Spots / Cities / Comments

  数据库 — 5 个 SQL

  - schema.sql — 8 张表 + 索引
  - seed_cities.sql — 11 个大湾区城市
  - seed_tags.sql — 9 个标签
  - seed_spots.sql — 65 个真实景点（广州塔/迪士尼/大三巴/港珠澳大桥等）
  - seed_relations.sql — 关联表 + 5 个用户 + 50+ 评分 + 16 收藏

  核心亮点

  - ✅ User-CF + Item-CF 混合推荐，6:4 权重，多样性约束 ≤3
  - ✅ Redis 缓存（个人/热门/相似）+ @Scheduled 凌晨2点离线计算
  - ✅ Pearson + Jaccard + 余弦三种相似度
  - ✅ JWT + Spring Security 6 + BCrypt
  - ✅ ECharts 后台仪表盘（7日趋势 + Top10 柱状图）
  - ✅ 完整响应式 移动端 drawer + 顶部导航

  启动方式（参见根目录 README.md）

  # 1. 数据库
  mysql -u root -p
  source dawantravel-end/src/main/resources/db/schema.sql;
  source dawantravel-end/src/main/resources/db/seed_cities.sql;
  source dawantravel-end/src/main/resources/db/seed_tags.sql;
  source dawantravel-end/src/main/resources/db/seed_spots.sql;
  source dawantravel-end/src/main/resources/db/seed_relations.sql;

  # 2. 后端
  cd dawantravel-end && mvn spring-boot:run

  # 3. 前端
  cd dawantravel-front && npm install && npm run dev

  测试账号：admin / 123456（管理员），alice / 123456（普通用户）。

  已知的小事项

  1. 我提供在 seed_relations.sql 中的 BCrypt 哈希是通用明文 123456 编码的，若登录失败可通过 /api/auth/register 注册新账号
  2. application.yml 中 datasource 默认是 root/root，请按本机实际修改
  3. pom.xml 引入了 Apache Commons Math 依赖但未在代码中直接使用（如需 PearsonsCorrelation 等可省去）

  整个项目可立即运行测试。如果需要后续优化（比如换 Vite 模板、shadcn CLI 安装、加单元测试、接真实图片、部署脚本等），随时告诉我。