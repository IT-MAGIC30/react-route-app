const getUsers = (req, res) => res.json({ ok: true, message: "GET all users" });
const getUserById = (req, res) => res.json({ ok: true, message: `GET user ${req.params.id}` });
const createUser = (req, res) => res.status(201).json({ ok: true, message: "CREATE user" });
const updateUser = (req, res) => res.json({ ok: true, message: `UPDATE user ${req.params.id}` });
const deleteUser = (req, res) => res.json({ ok: true, message: `DELETE user ${req.params.id}` });
const login = (req, res) => res.json({ ok: true, message: "LOGIN", token: "jwt-temp" });
const register = (req, res) => res.status(201).json({ ok: true, message: "REGISTER" });
const getUserProfile = (req, res) => res.json({ ok: true, message: "GET profile" });
const updateUserProfile = (req, res) => res.json({ ok: true, message: "UPDATE profile" });

module.exports = {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    login,
    register,
    getUserProfile,
    updateUserProfile
};