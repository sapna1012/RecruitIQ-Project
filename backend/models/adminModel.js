import db from "../db.js";

export const findAdminByEmail = async (email) => {
  const [rows] = await db.query(
    "SELECT * FROM admins WHERE email = ?",
    [email]
  );
  return rows;
};

export const createAdmin = async (admin) => {
  const { full_name, email, password_hash, phone_number } = admin;

  return await db.query(
    "INSERT INTO admins (full_name, email, password_hash, phone_number) VALUES (?, ?, ?, ?)",
    [full_name, email, password_hash, phone_number]
  );
};


export const getAdminById = async (admin_id) => {
  const [rows] = await db.query(
    "SELECT admin_id, full_name, email FROM admins WHERE admin_id = ?",
    [admin_id]
  );
  return rows[0];
};
// export const updateRefreshToken = async (admin_id, refreshToken) => {
//   let status = 'active';
//   if(refreshToken === null){
//     status = 'inactive';
//   }
//   return await db.query(
//     "UPDATE admins SET refresh_token=?, last_login=NOW(), status = ? WHERE admin_id=?",
//     [refreshToken, status, admin_id]
//   );
// };

export const updateRefreshToken = async (admin_id, refreshToken) => {
  if (refreshToken === null) {
    // logout
    return await db.query(
      "UPDATE admins SET refresh_token=NULL, status='inactive' WHERE admin_id=?",
      [admin_id]
    );
  } else {
    // login
    return await db.query(
      "UPDATE admins SET refresh_token=?, last_login=NOW(), status='active' WHERE admin_id=?",
      [refreshToken, admin_id]
    );
  }
};


// find admin by refresh token used for logout
export const findAdminByRefreshToken = async (refreshToken) => {
  const [rows] = await db.execute(
    "SELECT * FROM admins WHERE refresh_token = ?",
    [refreshToken]
  );
  return rows;
};