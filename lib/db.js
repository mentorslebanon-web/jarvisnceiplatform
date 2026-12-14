import pg from 'pg';
const g=globalThis;
const SCHEMA=[
`CREATE TABLE IF NOT EXISTS users(id SERIAL PRIMARY KEY,email TEXT UNIQUE NOT NULL,name TEXT NOT NULL,pw TEXT NOT NULL,role TEXT NOT NULL DEFAULT 'founder',topics JSONB NOT NULL DEFAULT '[]',created_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
`CREATE TABLE IF NOT EXISTS listings(id SERIAL PRIMARY KEY,user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,type TEXT NOT NULL,name TEXT NOT NULL,sectors JSONB NOT NULL DEFAULT '[]',stage TEXT,region TEXT,lo INT NOT NULL DEFAULT 0,hi INT NOT NULL DEFAULT 0,body TEXT NOT NULL DEFAULT '',active BOOLEAN NOT NULL DEFAULT TRUE,created_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
`CREATE TABLE IF NOT EXISTS intros(id SERIAL PRIMARY KEY,from_user INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,listing_id INT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,message TEXT NOT NULL,created_at TIMESTAMPTZ NOT NULL DEFAULT now(),UNIQUE(from_user,listing_id))`,
`CREATE TABLE IF NOT EXISTS digests(user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,day DATE NOT NULL,body JSONB NOT NULL,PRIMARY KEY(user_id,day))`];
function pool(){if(!g._jcpool){if(!process.env.DATABASE_URL)throw new Error('DATABASE_URL is not set');g._jcpool=new pg.Pool({connectionString:process.env.DATABASE_URL,max:5});}return g._jcpool;}
function ready(){if(!g._jcready)g._jcready=(async()=>{for(const s of SCHEMA)await pool().query(s);})().catch(e=>{g._jcready=null;throw e;});return g._jcready;}
export async function q(text,params){await ready();return pool().query(text,params);}
