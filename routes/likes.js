const express = require("express");
const router = express.Router();
const db = require("../database/postgres");

// ==========================
// 공감 추가 / 취소
// ==========================

router.post("/", async (req, res) => {

    const {
        questionId,
        studentId
    } = req.body;

    if (!questionId || !studentId) {

        return res.json({
            success: false,
            message: "잘못된 요청입니다."
        });

    }

    try {

        const result = await db.query(

            `
            SELECT id
            FROM likes
            WHERE question_id = $1
            AND student_id = $2
            `,

            [
                questionId,
                studentId
            ]

        );

        const like = result.rows[0];

        if (like) {

            await db.query(

                `
                DELETE
                FROM likes
                WHERE id = $1
                `,

                [like.id]

            );

            return res.json({

                success: true,
                liked: false

            });

        }

        await db.query(

            `
            INSERT INTO likes
            (
                question_id,
                student_id
            )
            VALUES
            (
                $1, $2
            )
            `,

            [
                questionId,
                studentId
            ]

        );

        return res.json({

            success: true,
            liked: true

        });

    }

    catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,
            message: "공감 처리 실패"

        });

    }

});

// ==========================
// 공감 개수
// ==========================

router.get("/:questionId", async (req, res) => {

    try {

        const result = await db.query(

            `
            SELECT
                COUNT(*)::INTEGER AS count
            FROM likes
            WHERE question_id = $1
            `,

            [req.params.questionId]

        );

        return res.json({

            success: true,

            count: result.rows[0].count

        });

    }

    catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,
            message: "공감 개수 조회 실패"

        });

    }

});

module.exports = router;