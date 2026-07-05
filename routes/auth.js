const express = require("express");
const router = express.Router();
const db = require("../database/postgres");
const bcrypt = require("bcrypt");

// ==========================
// 로그인
// ==========================

router.post("/login", async (req, res) => {

    const { studentId, password } = req.body;

    if (!studentId || !password) {

        return res.json({
            success: false,
            message: "아이디와 비밀번호를 입력하세요."
        });

    }

    try {

        const result = await db.query(

            `
            SELECT
                id,
                student_id AS "studentId",
                password,
                name,
                grade,
                class,
                number,
                is_admin AS "isAdmin",
                must_change_password AS "mustChangePassword"
            FROM students
            WHERE student_id = $1
            `,

            [studentId]

        );

        const user = result.rows[0];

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

        return res.json({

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

    catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,
            message: "데이터베이스 오류"

        });

    }

});

// ==========================
// 비밀번호 변경
// ==========================

router.post("/changePassword", async (req, res) => {

    const { studentId, password } = req.body;

    if (!studentId || !password) {

        return res.json({
            success: false,
            message: "잘못된 요청입니다."
        });

    }

    try {

        const hashedPassword =
            await bcrypt.hash(password, 10);

        await db.query(

            `
            UPDATE students

            SET

                password = $1,

                must_change_password = FALSE

            WHERE student_id = $2
            `,

            [

                hashedPassword,

                studentId

            ]

        );

        return res.json({

            success: true

        });

    }

    catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,
            message: "데이터베이스 오류"

        });

    }

});

module.exports = router;