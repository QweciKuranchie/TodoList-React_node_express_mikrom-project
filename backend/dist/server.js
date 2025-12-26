"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const body_parser_1 = __importDefault(require("body-parser"));
const connection_1 = require("./connection");
const app = (0, express_1.default)();
const port = 3000;
console.log("Test".replace("Test", "Hello"));
app.use(body_parser_1.default.json());
app.get('/', async (req, res) => {
    await connection_1.pool.connect();
    const user = await connection_1.pool.query("SELECT * FROM public.user_entity ORDER BY id ASC");
    res.send(user === null || user === void 0 ? void 0 : user.rows);
});
app.get('/by-email', async (req, res) => {
    const { email } = req.query;
    console.log(email, "email");
    if (email && email !== "") {
        await connection_1.pool.connect();
        const user = await connection_1.pool.query(`SELECT * FROM public.user_entity where email='${email}'`);
        res.send(user === null || user === void 0 ? void 0 : user.rows);
    }
    else {
        res.status(400);
        res.send({
            error: "You don't give an email in query"
        });
    }
});
app.post('/', async (req, res) => {
    const user = req.body;
    await connection_1.pool.connect();
    const query = {
        text: `INSERT INTO public.user_entity(version, created_at, created_at_bigint,
                                              updated_at, password, email, first_name,
                                              last_name,
                                              avatar, verified, roles, phone,
                                              organization_details)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
        values: [user.version, user.created_at, user.created_at_bigint,
            user.updated_at, user.password, user.email, user.first_name,
            user.last_name,
            user.avatar, user.verified, user.roles, user.phone,
            user.organization_details]
    };
    const userFinal = await connection_1.pool.query(query);
    res.send(userFinal);
});
app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});
//# sourceMappingURL=server.js.map