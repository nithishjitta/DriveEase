const fs = require('fs');
const path = require('path');
const Car = require('../model/Car');

// First run only: load the starter fleet from data.json
module.exports = async function seedCars() {
    if (await Car.countDocuments()) return;
    const { cars } = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data.json'), 'utf8'));
    await Car.insertMany(cars.map((car) => ({ ...car, status: 'approved' })));
    console.log(`Loaded ${cars.length} cars`);
};
