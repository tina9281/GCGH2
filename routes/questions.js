const express = require("express");
const router = express.Router();
const db = require("../database/database");

// ==========================
// 질문 등록
// ==========================

router.post("/", (req, res) => {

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

    const now = new Date().toLocaleString("ko-KR");

    db.run(
        `
        INSERT INTO questions
        (
            writerId,
            category,
            title,
            content,
            createdAt
        )
        VALUES (?, ?, ?, ?, ?)
        `,
        [
            writerId,
            category,
            title,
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
                questionId: this.lastID
            });

        }

    );

});

// ==========================
// 질문 목록 조회
// ==========================

router.get("/", (req, res) => {

    const search = req.query.search || "";
    const sort = req.query.sort || "latest";

    let orderBy = "q.id DESC";

    if (sort === "views") {

        orderBy = "q.views DESC";

    }

    else if (sort === "likes") {

        orderBy = "likes DESC";

    }

    db.all(

        `
        SELECT

            q.*,

            (
                SELECT COUNT(*)
                FROM likes
                WHERE questionId = q.id
            ) AS likes,

            (
                SELECT COUNT(*)
                FROM comments
                WHERE questionId = q.id
            ) AS comments

        FROM
            questions q

        WHERE

            q.title LIKE ?

            OR

            q.content LIKE ?

            OR

            q.category LIKE ?

        ORDER BY
            ${orderBy}
        `,

        [

            `%${search}%`,
            `%${search}%`,
            `%${search}%`

        ],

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
// 질문 상세 조회 (조회수 증가 X)
// ==========================

router.get("/detail/:id", (req, res) => {

    db.get(

        `
        SELECT
            q.*,

            (
                SELECT COUNT(*)
                FROM likes
                WHERE questionId = q.id
            ) AS likes

        FROM
            questions q

        WHERE
            q.id = ?
        `,

        [req.params.id],

        (err, row) => {

            if (err) {

                return res.status(500).json({
                    success: false
                });

            }

            res.json(row);

        }

    );

});

// ==========================
// FAQ 조회
// ==========================

router.get("/faq", (req, res) => {

    db.all(

        `
        SELECT
            id,
            category,
            question,
            answer
        FROM
            faq
        ORDER BY
            id DESC
        `,

        [],

        (err, rows) => {

            if (err) {

                console.error(err);

                return res.status(500).json({
                    success: false
                });

            }

            res.json({

                success: true,

                faq: rows

            });

        }

    );

});


// ==========================
// 질문 상세 조회 (조회수 증가)
// ==========================

router.get("/:id", (req, res) => {

    const id = req.params.id;

    db.run(
        `
        UPDATE questions
        SET views = views + 1
        WHERE id = ?
        `,
        [id],
        (err) => {

            if (err) {

                console.error(err);

                return res.status(500).json({
                    success: false
                });

            }

            db.get(
              
                    `
                    SELECT
                    q.*,

                    (
                    SELECT COUNT(*)
                    FROM likes
                    WHERE questionId = q.id
                    ) AS likes

                    FROM
                    questions q

                    WHERE
                    q.id = ?
                    `,
                [id],
                (err, row) => {

                    if (err) {

                        console.error(err);

                        return res.status(500).json({
                            success: false
                        });

                    }

                    if (!row) {

                        return res.status(404).json({
                            success: false,
                            message: "질문을 찾을 수 없습니다."
                        });

                    }

                    res.json(row);

                }

            );

        }

    );

});


// ==========================
// 질문 수정
// ==========================

router.put("/:id", (req, res) => {

    const id = req.params.id;

    const {
        studentId,
        isAdmin,
        title,
        content
    } = req.body;

    db.get(

        `
        SELECT writerId
        FROM questions
        WHERE id = ?
        `,

        [id],

        (err, question) => {

            if (err) {

                return res.status(500).json({
                    success: false
                });

            }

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

            db.run(

                `
                UPDATE questions
                SET
                    title = ?,
                    content = ?,
                    updatedAt = ?
                WHERE id = ?
                `,

                [
                    title,
                    content,
                    new Date().toLocaleString("ko-KR"),
                    id
                ],

                function (err) {

                    if (err) {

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
// 질문 삭제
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
        FROM questions
        WHERE id = ?
        `,

        [id],

        (err, question) => {

            if (err) {

                return res.status(500).json({
                    success: false
                });

            }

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

            db.run(

                `
                DELETE FROM questions
                WHERE id = ?
                `,

                [id],

                function (err) {

                    if (err) {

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