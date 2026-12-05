# 📦 Inventory Manager — CRUD app

React + Vite frontend, Node.js + Express API, Sequelize ORM, PostgreSQL database.
Deployed to AWS (Elastic Beanstalk + RDS PostgreSQL) by GitHub Actions on every push to `main`.

## Features
- Create, read, update and delete products (name, SKU, category, quantity, price, expiry date, description)
- Search by name / SKU / category
- Stock summary: product count, units, stock value (₹), low-stock count
- Low-stock and near-expiry badges
- Validation with clear errors (required fields, no negatives, unique SKU)

## Project structure
```
client/                 React + Vite app
server/                 Express + Sequelize API (also serves the built React app in production)
  src/models/Product.js Sequelize model
  src/routes/products.js CRUD routes
infra/stack.yml         CloudFormation: Elastic Beanstalk + RDS PostgreSQL + IAM + security groups
.github/workflows/      Build + deploy pipeline
```

## API
| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | App + database health |
| GET | `/api/products?search=` | List products (optional search) |
| GET | `/api/products/:id` | Get one product |
| POST | `/api/products` | Create product |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product |

## Run locally
Requires Node.js 20+ and a PostgreSQL database.

```bash
# 1. API
cd server
cp .env.example .env      # edit DB settings
npm install
npm run dev               # http://localhost:5000

# 2. Frontend (new terminal)
cd client
npm install
npm run dev               # http://localhost:5173 (proxies /api to :5000)
```

The `products` table is created automatically on first start.

## Deploy to AWS
The workflow `.github/workflows/deploy.yml` does everything:
1. Builds the React app and bundles it with the Express server.
2. Creates/updates the CloudFormation stack `inventory-crud-app` (RDS PostgreSQL `db.t3.micro`, Elastic Beanstalk single `t3.micro` instance, IAM roles, security groups) in the default VPC.
3. Uploads a new app version to Elastic Beanstalk and deploys it.
4. Smoke-tests `/api/health` and prints the public URL in the run summary.

**Repository secrets required** (Settings → Secrets and variables → Actions):
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` — an IAM user with permission for CloudFormation, Elastic Beanstalk, EC2, RDS, S3, IAM role creation (e.g. `AdministratorAccess-AWSElasticBeanstalk` + `AmazonRDSFullAccess` + `IAMFullAccess` + `AWSCloudFormationFullAccess`, or `AdministratorAccess` for a sandbox account)
The database password is generated automatically and stored in AWS Secrets Manager (`inventory-crud-app-db-password`).

Optional repository variable `AWS_REGION` (default `ap-southeast-2`, Sydney — the only region this AWS Organization allows).

The first deploy takes ~15–20 minutes (the database is created); later deploys take ~3–5 minutes.
App URL: `http://inventory-crud-app-<AWS-account-id>.<region>.elasticbeanstalk.com`

### Tear down
Delete the CloudFormation stack `inventory-crud-app` in the AWS console (a final DB snapshot is kept).
