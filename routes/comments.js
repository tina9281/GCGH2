const express = require("express");
const router = express.Router();
const db = require("../database/postgres");

// ==========================
// 댓글 등록
// ==========================

router.post("/", async (req, res) => {

    const {
        questionId,
        writerId,
        content
    } = req.body;

    if (!questionId || !writerId || !content) {

        return res.json({
            success: false,
            message: "댓글을 입력하세요."
        });

    }

    try {

        const result = await db.query(

            `
            INSERT INTO comments
            (
                question_id,
                writer_id,
                content
            )
            VALUES
            (
                $1, $2, $3
            )
            RETURNING id
            `,

            [
                questionId,
                writerId,
                content
            ]

        );

        return res.json({

            success: true,

            commentId: result.rows[0].id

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
// 댓글 조회
// ==========================

router.get("/:questionId", async (req, res) => {

    try {

        const result = await db.query(

            `
            SELECT

                id,

                question_id AS "questionId",

                writer_id AS "writerId",

                content,

                created_at AS "createdAt",

                updated_at AS "updatedAt"

            FROM comments

            WHERE question_id = $1

            ORDER BY id ASC
            `,

            [req.params.questionId]

        );

        return res.json(result.rows);

    }

    catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,
            message: "댓글 조회 실패"

        });

    }

});
// ==========================
// 댓글 수정
// ==========================

router.put("/:id", async (req, res) => {

    const id = req.params.id;

    const {
        studentId,
        isAdmin,
        content
    } = req.body;

    try {

        const result = await db.query(

            `
            SELECT
                writer_id AS "writerId"
            FROM comments
            WHERE id = $1
            `,

            [id]

        );

        const comment = result.rows[0];

        if (!comment) {

            return res.status(404).json({

                success: false,
                message: "댓글이 존재하지 않습니다."

            });

        }

        if (
            comment.writerId != studentId &&
            !isAdmin
        ) {

            return res.status(403).json({

                success: false,
                message: "수정 권한이 없습니다."

            });

        }

        await db.query(

            `
            UPDATE comments
            SET
                content = $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
            `,

            [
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
            message: "댓글 수정 실패"

        });

    }

});

// ==========================
// 댓글 삭제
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
            FROM comments
            WHERE id = $1
            `,

            [id]

        );

        const comment = result.rows[0];

        if (!comment) {

            return res.status(404).json({

                success: false,
                message: "댓글이 존재하지 않습니다."

            });

        }

        if (
            comment.writerId != studentId &&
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
            FROM comments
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
            message: "댓글 삭제 실패"

        });

    }

});

module.exports = router;