const express = require("express");
const router = express.Router();
const db = require("../database/postgres");

// ==========================
// 질문 등록
// ==========================

router.post("/", async (req, res) => {

    const {
        writerId,
        category,
        title,
        content
    } = req.body;

    if (!writerId || !category || !title || !content) {

        return res.json({
            success: false,
            message: "모든 항목을 입력하세요."
        });

    }

    try {

        const result = await db.query(

            `
            INSERT INTO questions
            (
                writer_id,
                category,
                title,
                content
            )
            VALUES
            (
                $1, $2, $3, $4
            )
            RETURNING id
            `,

            [
                writerId,
                category,
                title,
                content
            ]

        );

        return res.json({

            success: true,

            questionId: result.rows[0].id

        });

    }

    catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,
            message: "DB 오류"

        });

    }

});

// ==========================
// 질문 목록 조회
// ==========================

router.get("/", async (req, res) => {

    const search = req.query.search || "";
    const sort = req.query.sort || "latest";

    let orderBy = "q.id DESC";

    if (sort === "views") {

        orderBy = "q.views DESC";

    }

    else if (sort === "likes") {

        orderBy = "likes DESC";

    }

    try {

        const result = await db.query(

            `
            SELECT

                q.id,

                q.writer_id AS "writerId",

                q.category,

                q.title,

                q.content,

                q.views,

                q.created_at AS "createdAt",

                q.updated_at AS "updatedAt",

                (

                    SELECT COUNT(*)

                    FROM likes

                    WHERE question_id = q.id

                )::INTEGER AS likes,

                (

                    SELECT COUNT(*)

                    FROM comments

                    WHERE question_id = q.id

                )::INTEGER AS comments

            FROM
                questions q

            WHERE

                q.title ILIKE $1

                OR

                q.content ILIKE $2

                OR

                q.category ILIKE $3

            ORDER BY
            ` + orderBy,

            [

                `%${search}%`,
                `%${search}%`,
                `%${search}%`

            ]

        );

        return res.json(result.rows);

    }

    catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,
            message: "질문 목록 조회 실패"

        });

    }

});

// ==========================
// 질문 상세 조회 (조회수 증가 X)
// ==========================

router.get("/detail/:id", async (req, res) => {

    try {

        const result = await db.query(

            `
            SELECT

                q.id,

                q.writer_id AS "writerId",

                q.category,

                q.title,

                q.content,

                q.views,

                q.created_at AS "createdAt",

                q.updated_at AS "updatedAt",

                (

                    SELECT COUNT(*)

                    FROM likes

                    WHERE question_id = q.id

                )::INTEGER AS likes

            FROM questions q

            WHERE q.id = $1
            `,

            [req.params.id]

        );

        const row = result.rows[0];

        if (!row) {

            return res.status(404).json({

                success: false,
                message: "질문을 찾을 수 없습니다."

            });

        }

        return res.json(row);

    }

    catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,
            message: "질문 조회 실패"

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
// 질문 상세 조회 (조회수 증가)
// ==========================

router.get("/:id", async (req, res) => {

    const id = req.params.id;

    try {

        // 조회수 증가
        await db.query(

            `
            UPDATE questions
            SET views = views + 1
            WHERE id = $1
            `,

            [id]

        );

        // 질문 조회
        const result = await db.query(

            `
            SELECT

                q.id,

                q.writer_id AS "writerId",

                q.category,

                q.title,

                q.content,

                q.views,

                q.created_at AS "createdAt",

                q.updated_at AS "updatedAt",

                (
                    SELECT COUNT(*)
                    FROM likes
                    WHERE question_id = q.id
                )::INTEGER AS likes

            FROM questions q

            WHERE q.id = $1
            `,

            [id]

        );

        const row = result.rows[0];

        if (!row) {

            return res.status(404).json({

                success: false,
                message: "질문을 찾을 수 없습니다."

            });

        }

        return res.json(row);

    }

    catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,
            message: "질문 조회 실패"

        });

    }

});

// ==========================
// 질문 수정
// ==========================

router.put("/:id", async (req, res) => {

    const id = req.params.id;

    const {
        studentId,
        isAdmin,
        title,
        content
    } = req.body;

    try {

        const result = await db.query(

            `
            SELECT
                writer_id AS "writerId"
            FROM questions
            WHERE id = $1
            `,

            [id]

        );

        const question = result.rows[0];

        if (!question) {

            return res.status(404).json({

                success: false,
                message: "질문이 없습니다."

            });

        }

        if (
            question.writerId != studentId &&
            !isAdmin
        ) {

            return res.status(403).json({

                success: false,
                message: "수정 권한이 없습니다."

            });

        }

        await db.query(

            `
            UPDATE questions
            SET
                title = $1,
                content = $2,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $3
            `,

            [
                title,
                content,
                id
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
            message: "질문 수정 실패"

        });

    }

});

// ==========================
// 질문 삭제
// ==========================

router.delete("/:id", async (req, res) => {

    const id = req.params.id;

    const {
        studentId,
        isAdmin
    } = req.body;

    try {

        const result = await db.query(

            `
            SELECT
                writer_id AS "writerId"
            FROM questions
            WHERE id = $1
            `,

            [id]

        );

        const question = result.rows[0];

        if (!question) {

            return res.status(404).json({

                success: false,
                message: "질문이 존재하지 않습니다."

            });

        }

        if (
            question.writerId != studentId &&
            !isAdmin
        ) {

            return res.status(403).json({

                success: false,
                message: "삭제 권한이 없습니다."

            });

        }

        await db.query(

            `
            DELETE
            FROM questions
            WHERE id = $1
            `,

            [id]

        );

        return res.json({

            success: true

        });

    }

    catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,
            message: "질문 삭제 실패"

        });

    }

});


module.exports = router;