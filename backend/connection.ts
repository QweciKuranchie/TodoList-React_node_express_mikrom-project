import { Options } from '@mikro-orm/core';
import path from 'path';
import { TaskEntity } from './entities/task.entity';

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');

const app = express();
const port = 3000;

// Middleware
app.use(bodyParser.json());

// Initialize SQLite Database
const db = new sqlite3.Database('./database.sqlite', (err) => {
if (err) {
console.error('Error opening database:', err.message);
} else {
console.log('Connected to SQLite database.');
db.run(`CREATE TABLE IF NOT EXISTS users (
id INTEGER PRIMARY KEY AUTOINCREMENT,
name TEXT NOT NULL,
description TEXT NOT NULL,
done BOOLEAN NOT NULL CHECK (done IN (0, 1)
)`);
}
});
const config: Options = {
  entities: [TaskEntity],
  dbName: path.resolve(__dirname, './data/dev.sqlite'),
  debug: true,
  // when using the @mikro-orm/sqlite package the driver is inferred from the package
};

export default config;


