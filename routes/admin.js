const express = require("express");
const router = express.Router();
const db = require("../database/postgres");
const bcrypt = require("bcrypt");


// ==========================
// 관리자 권한 확인
// ==========================

function checkAdmin(req, res) {

    const { studentId } = req.body;

    if (!studentId) {

        res.status(401).json({

            success: false,
            message: "로그인이 필요합니다."

        });

        return false;

    }

    return true;

}

// ==========================
// 학생 목록 조회
// ==========================

router.post("/students", async (req, res) => {

    if (!checkAdmin(req, res)) {
        return;
    }

    const { studentId } = req.body;

    try {

        const adminResult = await db.query(

            `
            SELECT
                is_admin AS "isAdmin"
            FROM students
            WHERE id = $1
            `,

            [studentId]

        );

        const admin = adminResult.rows[0];

        if (!admin || !admin.isAdmin) {

            return res.status(403).json({

                success: false,
                message: "권한이 없습니다."

            });

        }

        const studentsResult = await db.query(

            `
            SELECT

                id,

                student_id AS "studentId",

                name,

                grade,

                class,

                number,

                is_admin AS "isAdmin"

            FROM students

            ORDER BY

                grade,
                class,
                number
            `

        );

        return res.json({

            success: true,

            students: studentsResult.rows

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
// 학생 추가
// ==========================


router.post("/addStudent", async (req, res) => {

    if (!checkAdmin(req, res)) {
        return;
    }

    const {
        studentId,
        newStudentId,
        name,
        grade,
        class: classNum,
        number
    } = req.body;

    if (
        !newStudentId ||
        !name ||
        !grade ||
        !classNum ||
        !number
    ) {

        return res.json({
            success: false,
            message: "모든 정보를 입력하세요."
        });

    }

    try {

        // 학번 중복 확인
        const existsResult = await db.query(

            `
            SELECT id
            FROM students
            WHERE student_id = $1
            `,

            [newStudentId]

        );

        if (existsResult.rows.length > 0) {

            return res.json({

                success: false,
                message: "이미 존재하는 학번입니다."

            });

        }

        const hashedPassword =
            await bcrypt.hash("1234", 10);

        await db.query(

            `
            INSERT INTO students
            (
                student_id,
                password,
                name,
                grade,
                class,
                number,
                is_admin,
                must_change_password
            )
            VALUES
            (
                $1, $2, $3, $4, $5, $6, $7, $8
            )
            `,

            [
                newStudentId,
                hashedPassword,
                name,
                grade,
                classNum,
                number,
                false,
                true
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
            message: "학생 추가 실패"

        });

    }

});
// ==========================
// 비밀번호 초기화
// ==========================

router.post("/resetPassword", async (req, res) => {

    if (!checkAdmin(req, res)) {
        return;
    }

    const {
        studentId,
        targetId
    } = req.body;

    try {

        // 관리자 권한 확인
        const adminResult = await db.query(

            `
            SELECT
                is_admin AS "isAdmin"
            FROM students
            WHERE id = $1
            `,

            [studentId]

        );

        const admin = adminResult.rows[0];

        if (!admin || !admin.isAdmin) {

            return res.status(403).json({

                success: false,
                message: "권한이 없습니다."

            });

        }

        const hashedPassword =
            await bcrypt.hash("1234", 10);

        await db.query(

            `
            UPDATE students

            SET

                password = $1,

                must_change_password = TRUE

            WHERE id = $2
            `,

            [
                hashedPassword,
                targetId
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
            message: "비밀번호 초기화 실패"

        });

    }

});

// ==========================
// FAQ 조회
// ==========================

router.get("/faq", async (req, res) => {

    try {

        const result = await db.query(

            `
            SELECT
                id,
                category,
                question,
                answer
            FROM faq
            ORDER BY id DESC
            `

        );

        return res.json({

            success: true,

            faq: result.rows

        });

    }

    catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,
            message: "FAQ 조회 실패"

        });

    }

});

// ==========================
// FAQ 추가
// ==========================

router.post("/faq", async (req, res) => {

    const {

        studentId,

        category,

        question,

        answer

    } = req.body;

    try {

        const adminResult = await db.query(

            `
            SELECT
                is_admin AS "isAdmin"
            FROM students
            WHERE id = $1
            `,

            [studentId]

        );

        const admin = adminResult.rows[0];

        if (!admin || !admin.isAdmin) {

            return res.status(403).json({

                success: false,
                message: "권한이 없습니다."

            });

        }

        await db.query(

            `
            INSERT INTO faq
            (
                category,
                question,
                answer
            )
            VALUES
            (
                $1, $2, $3
            )
            `,

            [

                category,

                question,

                answer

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
            message: "FAQ 등록 실패"

        });

    }

});

// ==========================
// FAQ 수정
// ==========================

router.put("/faq/:id", async (req, res) => {

    const {

        studentId,

        category,

        question,

        answer

    } = req.body;

    try {

        const adminResult = await db.query(

            `
            SELECT
                is_admin AS "isAdmin"
            FROM students
            WHERE id = $1
            `,

            [studentId]

        );

        const admin = adminResult.rows[0];

        if (!admin || !admin.isAdmin) {

            return res.status(403).json({

                success: false,
                message: "권한이 없습니다."

            });

        }

        await db.query(

            `
            UPDATE faq

            SET

                category = $1,

                question = $2,

                answer = $3

            WHERE id = $4
            `,

            [

                category,

                question,

                answer,

                req.params.id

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
            message: "FAQ 수정 실패"

        });

    }

});

// ==========================
// FAQ 삭제
// ==========================

router.delete("/faq/:id", async (req, res) => {

    const { studentId } = req.body;

    try {

        const adminResult = await db.query(

            `
            SELECT
                is_admin AS "isAdmin"
            FROM students
            WHERE id = $1
            `,

            [studentId]

        );

        const admin = adminResult.rows[0];

        if (!admin || !admin.isAdmin) {

            return res.status(403).json({

                success: false,
                message: "권한이 없습니다."

            });

        }

        await db.query(

            `
            DELETE
            FROM faq
            WHERE id = $1
            `,

            [req.params.id]

        );

        return res.json({

            success: true

        });

    }

    catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,
            message: "FAQ 삭제 실패"

        });

    }

});

module.exports = router;