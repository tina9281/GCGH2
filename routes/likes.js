const express = require("express");
const router = express.Router();
const db = require("../database/database");

// ==========================
// 공감 추가 / 취소
// ==========================

router.post("/", (req, res) => {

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

    // 이미 공감했는지 확인
    db.get(

        `
        SELECT *
        FROM likes
        WHERE questionId = ?
        AND studentId = ?
        `,

        [
            questionId,
            studentId
        ],

        (err, like) => {

            if (err) {

                console.error(err);

                return res.status(500).json({
                    success: false
                });

            }

            // 이미 공감한 경우 → 취소
            if (like) {

                db.run(

                    `
                    DELETE
                    FROM likes
                    WHERE id = ?
                    `,

                    [like.id],

                    function (err) {

                        if (err) {

                            console.error(err);

                            return res.status(500).json({
                                success: false
                            });

                        }

                        res.json({

                            success: true,
                            liked: false

                        });

                    }

                );

            }

            // 공감 안 한 경우 → 추가
            else {

                db.run(

                    `
                    INSERT INTO likes
                    (
                        questionId,
                        studentId
                    )
                    VALUES (?, ?)
                    `,

                    [
                        questionId,
                        studentId
                    ],

                    function (err) {

                        if (err) {

                            console.error(err);

                            return res.status(500).json({
                                success: false
                            });

                        }

                        res.json({

                            success: true,
                            liked: true

                        });

                    }

                );

            }

        }

    );

});

// ==========================
// 공감 개수
// ==========================

router.get("/:questionId", (req, res) => {

    db.get(

        `
        SELECT
            COUNT(*) AS count
        FROM
            likes
        WHERE
            questionId = ?
        `,

        [req.params.questionId],

        (err, row) => {

            if (err) {

                console.error(err);

                return res.status(500).json({
                    success: false
                });

            }

            res.json({

                success: true,

                count: row.count

            });

        }

    );

});

module.exports = router;