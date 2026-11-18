const pool=require('../config/db');

const findAll = async() =>{
    const [rows] = await pool.query('SELECT * FROM statut ORDER BY ordre');
    return rows;
};

const findById = async (id)=>{
    const [rows]=await pool.query('SELECT * FROM statut WHERE id=?',[id]);
    return rows[0];
};

const findByCode = async (code, excludeId = 0)=>{
    const [rows]=await pool.query(
        'SELECT id FROM statut WHERE code = ? AND id <> ?',
        [code, excludeId]
    );
    return rows[0];
};

const create = async ({nom, code, ordre, est_final})=>{
    const [result]=await pool.query(
        'INSERT INTO statut (nom,code,ordre,est_final) VALUES (?,?,?,?)',
        [nom, code ?? null, ordre, est_final ?? false]
    );
    return findById(result.insertId);
};

const update = async (id,{nom, code, ordre, est_final})=>{
    await pool.query(
        'UPDATE statut SET nom=?, code=?, ordre=?, est_final=? WHERE id=?',
        [nom, code ?? null, ordre, est_final ?? false, id]
    );
    return findById(id);
};

const remove = async(id)=>{
    await pool.query('DELETE FROM statut WHERE id=?',[id]);
};

module.exports = {findAll,findById,findByCode,create,update,remove};