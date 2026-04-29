# MyDecision - 决策助手

一个帮助用户快速决策日常小事务的网页应用。使用 React + Python Flask + MySQL 构建。

## 功能特性

- 🎡 **转盘抽奖**: 直观的转盘界面，Q弹动画效果
- ✏️ **自定义选项**: 手动添加/删除选项，灵活定制
- 🎁 **预设模板**: 内置常用决策模板（吃什么、喝什么等）
- 🔐 **用户系统**: 注册登录，保存个人偏好
- 📁 **模板保存**: 登录用户可保存常用决策模板
- 📋 **历史记录**: 记录每次抽签结果，支持回顾
- 🎨 **精美UI**: 紫色系主题，圆角卡片设计

## 技术栈

- **前端**: React 18 + React Router + Axios + Canvas API
- **后端**: Python Flask + Flask-JWT-Extended + Flask-SQLAlchemy
- **数据库**: MySQL
- **动画**: Canvas 原生绘制 + CSS 动画 + confetti 特效

## 项目结构

```
MyDecision/
├── backend/                 # 后端代码
│   ├── app.py              # Flask 主应用
│   ├── requirements.txt    # Python 依赖
│   └── .env.example        # 环境变量示例
├── frontend/               # 前端代码
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/     # React 组件
│   │   │   ├── Navbar.js
│   │   │   └── Wheel.js
│   │   ├── contexts/       # React Context
│   │   │   └── AuthContext.js
│   │   ├── pages/          # 页面组件
│   │   │   ├── HomePage.js
│   │   │   ├── LoginPage.js
│   │   │   ├── RegisterPage.js
│   │   │   ├── HistoryPage.js
│   │   │   └── TemplatesPage.js
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
└── README.md
```

## 环境要求

- Node.js >= 16.0.0
- Python >= 3.8
- MySQL >= 5.7

## 快速开始

### 第一步：准备MySQL数据库

1. 启动MySQL服务
2. 创建数据库：

```sql
CREATE DATABASE mydecision CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 第二步：配置后端

1. 进入后端目录：

```bash
cd backend
```

2. 创建虚拟环境（推荐）：

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

3. 安装依赖：

```bash
pip install -r requirements.txt
```

4. 配置环境变量：

复制 `.env.example` 为 `.env` 并修改配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```env
DATABASE_HOST=localhost
DATABASE_USER=root
DATABASE_PASSWORD=你的MySQL密码
DATABASE_NAME=mydecision
JWT_SECRET_KEY=一个安全的密钥字符串（随便写一串复杂的字符）
```

### 第三步：启动后端

```bash
python app.py
```

后端将在 `http://localhost:5000` 启动。

第一次启动时会自动创建数据库表和预设模板。

### 第四步：启动前端

打开新的终端窗口：

```bash
cd frontend
```

安装依赖：

```bash
npm install
```

启动开发服务器：

```bash
npm start
```

前端将在 `http://localhost:3000` 启动，浏览器会自动打开。

## API 接口

| 方法 | 路径 | 描述 | 认证 |
|------|------|------|------|
| POST | /api/register | 用户注册 | 否 |
| POST | /api/login | 用户登录 | 否 |
| GET | /api/templates | 获取模板列表 | 可选 |
| POST | /api/templates | 创建自定义模板 | 是 |
| DELETE | /api/templates/:id | 删除模板 | 是 |
| GET | /api/history | 获取历史记录 | 是 |
| POST | /api/history | 保存历史记录 | 可选 |
| POST | /api/spin | 抽奖（随机选择） | 否 |

## 验证步骤

### 基础功能验证

1. **打开应用**: 访问 `http://localhost:3000`
2. **查看转盘**: 首页应该显示一个带有默认选项的转盘
3. **测试抽奖**:
   - 点击"开始决定"按钮
   - 转盘应该转动，有平滑的减速动画
   - 最后显示结果，并有彩色纸屑特效
4. **管理选项**:
   - 在"选项列表"中添加新选项
   - 删除现有选项（至少保留2个）
5. **使用模板**:
   - 点击预设模板卡片
   - 转盘应该更新为对应模板的选项

### 用户功能验证

1. **注册账号**:
   - 点击导航栏的"注册"
   - 输入用户名和密码（密码至少4位）
   - 点击注册，应该自动登录并跳转到首页
2. **保存模板**:
   - 在首页修改选项列表
   - 在"保存为模板"区域输入模板名称
   - 点击"保存模板"，应该提示保存成功
3. **查看历史记录**:
   - 点击导航栏的"历史记录"
   - 应该能看到登录后的抽奖记录
4. **查看我的模板**:
   - 点击导航栏的"我的模板"
   - 应该能看到之前保存的自定义模板
5. **退出登录**:
   - 点击导航栏的"退出"
   - 应该回到未登录状态

### 数据库验证

可以使用MySQL客户端连接数据库，查看数据：

```sql
USE mydecision;

-- 查看所有表
SHOW TABLES;

-- 查看预设模板
SELECT * FROM template WHERE is_preset = 1;

-- 查看用户
SELECT * FROM user;

-- 查看历史记录
SELECT * FROM history ORDER BY created_at DESC;
```

## 常见问题

### 1. 后端启动失败，提示无法连接MySQL

- 检查MySQL服务是否启动
- 检查 `.env` 中的数据库配置是否正确
- 确认数据库 `mydecision` 已创建

### 2. 前端无法访问后端API

- 确认后端已启动（端口5000）
- 检查浏览器控制台是否有CORS错误（代码中已配置Flask-CORS）

### 3. 转盘不显示或显示异常

- 检查浏览器控制台是否有JavaScript错误
- 确认选项数量至少为2个

### 4. 注册/登录失败

- 检查后端控制台的错误信息
- 确认数据库表已创建（第一次运行后端时会自动创建）

## 生产部署

### 后端部署

1. 安装生产级WSGI服务器：

```bash
pip install gunicorn
```

2. 启动：

```bash
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### 前端部署

1. 构建生产版本：

```bash
npm run build
```

2. 将 `build` 目录部署到静态服务器（Nginx、Apache等）

## 开发说明

### 后端主要文件

- `app.py`: 包含所有API路由和数据库模型
- `User` 模型: 用户表
- `Template` 模型: 决策模板表
- `History` 模型: 历史记录表

### 前端主要组件

- `Wheel.js`: 转盘组件，使用Canvas绘制
- `HomePage.js`: 首页，包含抽奖、选项管理、模板选择
- `AuthContext.js`: 用户认证状态管理

### 扩展建议

- 添加更多预设模板
- 支持分享决策结果
- 添加转盘音效
- 支持多用户间的模板分享
- 添加数据分析功能（统计选择偏好）

## License

MIT
