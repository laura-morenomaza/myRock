const dotenv = require('dotenv');
dotenv.config(); 

const bcrypt = require('bcrypt');
const userRepo = require(__dirname + "/utils/users.repository.js");

async function tryBcrypt(){
    let hash = await bcrypt.hash("wololo", 13);
    let first = await bcrypt.compare("wololoX", hash);
    let second = await bcrypt.compare("wololo", hash);
    console.log(hash);
    console.log(first);
    console.log(second);
}

async function insertPassword(user, pass, role){
    let hash = await bcrypt.hash(pass, 13);
    let sql = "INSERT INTO users VALUES (NULL, NOW(), ?, ?, ?, ?)"; 
    const [okPacket, fields] = await pool.execute(sql, [user, user+"@email.hu", role, hash]); 
    console.log(`INSERT ${user}: ` + JSON.stringify(okPacket));
}

tryBcrypt().then(async function(){
    console.log("WOLOLO");
    pool = require(__dirname + "/utils/db.include.js");
    await pool.execute("DELETE FROM users", [ ]); 
    await insertPassword("bill", "billpass", "USER");
    await insertPassword("joe_user", "joepass", "USER");
    await insertPassword("joe_admin", "joepass", "ADMIN");
    let sql = "SELECT * FROM users"; 
    const [rows, fields] = await pool.execute(sql);
    console.log(rows);

    let billUser = await userRepo.getOneUser("joe_admin");
    console.log("FETCHED USER IS: ");
    console.log(billUser);
	
    let first = await userRepo.areValidCredentials("bill", "billpass");
    console.log(first);
	
    let second = await userRepo.areValidCredentials("bill", "BADPASS");
    console.log(second);
	
    process.exit();
});