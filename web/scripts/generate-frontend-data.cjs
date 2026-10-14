const fs = require('node:fs');
const path = require('node:path');

const dataDirectory = path.resolve(__dirname, '../../data');
const database = JSON.parse(fs.readFileSync(path.join(dataDirectory, 'database.json'), 'utf8'));

// Explicitly select the fields used by the public catalogue.
// User accounts, climbing attempts and equipment borrowers stay out of this file.
const fields = {
  ClimbingArea: ['area_id', 'area_name', 'area_type', 'address', 'city', 'country', 'latitude', 'longitude'],
  Route: ['route_id', 'route_name', 'route_type', 'difficulty_level', 'wall_profile', 'route_status', 'area_id'],
  Equipment: ['equipment_id', 'equipment_type', 'equipment_weight', 'equipment_size', 'equipment_availability', 'equipment_condition', 'area_id'],
};

const frontend = {};
for (const [table, columns] of Object.entries(fields)) {
  if (!Array.isArray(database[table])) {
    throw new Error(`database.json: ${table} must be an array`);
  }
  frontend[table] = database[table].map((row, index) => {
    return Object.fromEntries(columns.map(column => {
      if (!Object.hasOwn(row, column)) {
        throw new Error(`database.json: ${table}[${index}] is missing ${column}`);
      }
      return [column, row[column]];
    }));
  });
}

fs.writeFileSync(path.join(dataDirectory, 'frontend.json'), JSON.stringify(frontend, null, 2) + '\n');
console.log('Generated data/frontend.json from data/database.json');
