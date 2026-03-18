const supabase = require('./supabaseClient');
const fs = require('fs');

async function checkSchema() {
    const tables = ['prescriptions', 'drugs', 'interaction_results', 'patients', 'analyses'];
    let output = '';
    for (const table of tables) {
        let { data, error } = await supabase.from(table).select('*').limit(1);
        if (error) {
            output += `Table ${table} error: ${error.message}\n`;
        } else {
            const columns = data && data.length ? Object.keys(data[0]) : "No data (but table exists)";
            output += `Table ${table} columns: ${Array.isArray(columns) ? columns.join(', ') : columns}\n`;
        }
    }
    fs.writeFileSync('schema_utf8.txt', output, 'utf8');
    console.log('Output written to schema_utf8.txt');
}

checkSchema();
