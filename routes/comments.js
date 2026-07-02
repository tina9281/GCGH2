const express = require("express");
const router = express.Router();
const db = require("../database/database");

// ==========================
// 댓글 등록
// ==========================

router.post("/", (req, res) => {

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

    const now = new Date().toLocaleString("ko-KR");

    db.run(

        `
        INSERT INTO comments
        (
            questionId,
            writerId,
            content,
            createdAt
        )
        VALUES (?, ?, ?, ?)
        `,

        [
            questionId,
            writerId,
            content,
            now
        ],

        function (err) {

            if (err) {

                console.error(err);

                return res.status(500).json({
                    success: false,
                    message: "DB 오류"
                });

            }

            res.json({
                success: true,
                commentId: this.lastID
            });

        }

    );

});

// ==========================
// 댓글 조회
// ==========================

router.get("/:questionId", (req, res) => {

    db.all(

        `
        SELECT *
        FROM comments
        WHERE questionId = ?
        ORDER BY id ASC
        `,

        [req.params.questionId],

        (err, rows) => {

            if (err) {

                console.error(err);

                return res.status(500).json({
                    success: false
                });

            }

            res.json(rows);

        }

    );

});

// ==========================
// 댓글 수정
// ==========================

router.put("/:id", (req, res) => {

    const id = req.params.id;

    const {
        studentId,
        isAdmin,
        content
    } = req.body;

    db.get(

        `
        SELECT writerId
        FROM comments
        WHERE id = ?
        `,

        [id],

        (err, comment) => {

            if (err) {

                console.error(err);

                return res.status(500).json({
                    success: false
                });

            }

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

            db.run(

                `
                UPDATE comments
                SET
                    content = ?,
                    updatedAt = ?
                WHERE id = ?
                `,

                [
                    content,
                    new Date().toLocaleString("ko-KR"),
                    id
                ],

                function (err) {

                    if (err) {

                        console.error(err);

                        return res.status(500).json({
                            success: false
                        });

                    }

                    res.json({
                        success: true
                    });

                }

            );

        }

    );

});

// ==========================
// 댓글 삭제
// ==========================

router.delete("/:id", (req, res) => {

    const id = req.params.id;

    const {
        studentId,
        isAdmin
    } = req.body;

    db.get(

        `
        SELECT writerId
        FROM comments
        WHERE id = ?
        `,

        [id],

        (err, comment) => {

            if (err) {

                console.error(err);

                return res.status(500).json({
                    success: false
                });

            }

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

            db.run(

                `
                DELETE FROM comments
                WHERE id = ?
                `,

                [id],

                function (err) {

                    if (err) {

                        console.error(err);

                        return res.status(500).json({
                            success: false
                        });

                    }

                    res.json({
                        success: true
                    });

                }

            );

        }

    );

});

module.exports = router;