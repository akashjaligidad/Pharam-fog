const supabase = require('./supabaseClient');

async function checkSchema() {
    const tables = ['prescriptions', 'drugs', 'interaction_results', 'patients', 'analyses'];
    for (const table of tables) {
        let { data, error } = await supabase.from(table).select('*').limit(1);
        if (error) {
            console.log(`Table ${table} error:`, error.message);
        } else {
            console.log(`Table ${table} columns:`, data && data.length ? Object.keys(data[0]) : "No data (but table exists)");
        }
    }
}

checkSchema();
