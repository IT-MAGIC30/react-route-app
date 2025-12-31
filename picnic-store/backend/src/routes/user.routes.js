const express = require("express");
const router = express.Router();

// Импорт контроллера
const userController = require("../controllers/user.controller");

// Импорт middleware (упрощенные версии)
const protect = (req, res, next) => {
    console.log("Protect middleware");
    req.user = { id: "test-id" };
    next();
};

const admin = (req, res, next) => {
    console.log("Admin middleware");
    next();
};

const validateUser = (req, res, next) => {
    console.log("Validate middleware");
    next();
};

// Маршруты
router.get("/", protect, admin, userController.getUsers);
router.get("/profile", protect, userController.getUserProfile);
router.put("/profile", protect, userController.updateUserProfile);
router.get("/:id", protect, admin, userController.getUserById);
router.post("/", validateUser, userController.register);
router.post("/login", userController.login);
router.put("/:id", protect, admin, validateUser, userController.updateUser);
router.delete("/:id", protect, admin, userController.deleteUser);

module.exports = router;