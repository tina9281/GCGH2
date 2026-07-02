const express = require("express");
const router = express.Router();
const db = require("../database/database");
const bcrypt = require("bcrypt");

// ==========================
// 로그인
// ==========================

router.post("/login", async(req, res) => {

    const { studentId, password } = req.body;

    if (!studentId || !password) {

        return res.json({
            success: false,
            message: "아이디와 비밀번호를 입력하세요."
        });

    }

    db.get(

        `
        SELECT *
        FROM students
        WHERE studentId = ?
        `,

        [studentId],

        async(err, user) => {

            if (err) {

                console.error(err);

                return res.status(500).json({
                    success: false,
                    message: "데이터베이스 오류"
                });

            }

            if (!user) {

                return res.json({
                    success: false,
                    message: "존재하지 않는 아이디입니다."
                });

            }

            const passwordMatch =
                await bcrypt.compare(
                    password,
                    user.password
                );

            if (!passwordMatch) {

                return res.json({

                success: false,

                message: "비밀번호가 올바르지 않습니다."

                });

            }

            res.json({

                success: true,

                student: {

                    id: user.id,
                    studentId: user.studentId,
                    name: user.name,
                    grade: user.grade,
                    class: user.class,
                    number: user.number,
                    isAdmin: user.isAdmin,
                    mustChangePassword: user.mustChangePassword

                }

            });

        }

    );

});
// ==========================
// 비밀번호 변경
// ==========================

router.post("/changePassword", async(req, res) => {

    const { studentId, password } = req.body;

    if (!studentId || !password) {

        return res.json({
            success: false,
            message: "잘못된 요청입니다."
        });

    }
    const hashedPassword =
        await bcrypt.hash(password, 10);

    db.run(
        `
        UPDATE students
        SET password = ?,
            mustChangePassword = 0
        WHERE studentId = ?
        `,
        [hashedPassword, studentId],
        
        function (err) {

            if (err) {

                console.error(err);

                return res.status(500).json({
                    success: false,
                    message: "데이터베이스 오류"
                });

            }

            res.json({
                success: true
            });

        }

    );

});

module.exports = router;