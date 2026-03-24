import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const envFile = fs.readFileSync(join(__dirname, '.env'), 'utf-8');
const env = Object.fromEntries(
  envFile.split('\n').filter(line => line && !line.startsWith('#')).map(line => {
    const [key, ...values] = line.split('=');
    return [key, values.join('=').replace(/[\r\n"']/g, '')];
  })
);

const supabase = createClient(
  env['VITE_SUPABASE_URL'],
  env['VITE_SUPABASE_PUBLISHABLE_KEY']
);

async function run() {
  const { data, error } = await supabase
    .from("student_plans")
    .select("*, plans(*)")
    .limit(3);
    
  console.log("Error:", error);
  console.log("Data:", JSON.stringify(data, null, 2));
}

run();
