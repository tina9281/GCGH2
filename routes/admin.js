const express = require("express");
const router = express.Router();
const db = require("../database/database");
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

router.post("/students", (req, res) => {

    if (!checkAdmin(req, res)) {

        return;

    }

    const { studentId } = req.body;

    db.get(

        `
        SELECT isAdmin
        FROM students
        WHERE id = ?
        `,

        [studentId],

        (err, admin) => {

            if (err) {

                console.error(err);

                return res.status(500).json({

                    success: false

                });

            }

            if (!admin || !admin.isAdmin) {

                return res.status(403).json({

                    success: false,
                    message: "권한이 없습니다."

                });

            }

            db.all(

                `
                SELECT

                    id,
                    studentId,
                    name,
                    grade,
                    class,
                    number,
                    isAdmin

                FROM students

                ORDER BY

                    grade,
                    class,
                    number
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

                        students: rows

                    });

                }

            );

        }

    );

});

// ==========================
// 학생 추가
// ==========================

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

    db.get(

        `
        SELECT id
        FROM students
        WHERE studentId = ?
        `,

        [newStudentId],

        async (err, row) => {

            if (err) {

                console.error(err);

                return res.status(500).json({

                    success: false

                });

            }

            if (row) {

                return res.json({

                    success: false,

                    message: "이미 존재하는 학번입니다."

                });

            }

            const hashedPassword =
                await bcrypt.hash("1234", 10);

        
            db.run(

                `
                INSERT INTO students
                (
                    studentId,
                    password,
                    name,
                    grade,
                    class,
                    number,
                    isAdmin,
                    mustChangePassword
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                `,

                [

                    newStudentId,

                    hashedPassword,

                    name,

                    grade,

                    classNum,

                    number,

                    0,

                    1

                ],

                function (err) {

                    if (err) {

                        console.error(err);

                        return res.status(500).json({

                            success: false,

                            message: "학생 추가 실패"

                        });

                    }
                    
                            db.get(

                            "SELECT password FROM students WHERE studentId = ?",

                            [newStudentId],

                            (err, row) => {

                                console.log("DB 저장값 :", row.password);

                            }

                        );

                    res.json({

                        success: true

                    });

                }

            );

        }

    );

});
// ==========================
// 비밀번호 초기화
// ==========================

router.post("/resetPassword", async(req, res) => {

    if (!checkAdmin(req, res)) {

        return;

    }

    const {

        studentId,
        targetId

    } = req.body;

    db.get(

        `
        SELECT isAdmin
        FROM students
        WHERE id = ?
        `,

        [studentId],

        async(err, admin) => {

            if (err) {

                return res.status(500).json({

                    success: false

                });

            }

            if (!admin || !admin.isAdmin) {

                return res.status(403).json({

                    success: false,
                    message: "권한이 없습니다."

                });

            }

            const hashedPassword =
                await bcrypt.hash("1234", 10);

            db.run(

                `
                UPDATE students

                SET

                    password = ?,

                    mustChangePassword = 1

                WHERE id = ?
                `,

                [hashedPassword,targetId],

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
// FAQ 조회
// ==========================

router.get("/faq", (req, res) => {

    db.all(

        `
        SELECT *
        FROM faq
        ORDER BY id DESC
        `,

        [],

        (err, rows) => {

            if (err) {

                return res.status(500).json({
                    success:false
                });

            }

            res.json({

                success:true,

                faq:rows

            });

        }

    );

});
// ==========================
// FAQ 추가
// ==========================

router.post("/faq", (req, res) => {

    const {

        studentId,

        category,

        question,

        answer

    } = req.body;

    db.get(

        "SELECT isAdmin FROM students WHERE id=?",

        [studentId],

        (err, admin)=>{

            if(err){

                return res.status(500).json({
                    success:false
                });

            }

            if(!admin || !admin.isAdmin){

                return res.status(403).json({
                    success:false
                });

            }

            db.run(

                `
                INSERT INTO faq
                (
                    category,
                    question,
                    answer
                )
                VALUES(?,?,?)
                `,

                [

                    category,

                    question,

                    answer

                ],

                function(err){

                    if(err){

                        return res.status(500).json({
                            success:false
                        });

                    }

                    res.json({

                        success:true

                    });

                }

            );

        }

    );

});
// ==========================
// FAQ 수정
// ==========================

router.put("/faq/:id",(req,res)=>{

    const {

        studentId,

        category,

        question,

        answer

    } = req.body;

    db.get(

        "SELECT isAdmin FROM students WHERE id=?",

        [studentId],

        (err,admin)=>{

            if(err){

                return res.status(500).json({
                    success:false
                });

            }

            if(!admin || !admin.isAdmin){

                return res.status(403).json({
                    success:false
                });

            }

            db.run(

                `
                UPDATE faq

                SET

                    category=?,

                    question=?,

                    answer=?

                WHERE id=?
                `,

                [

                    category,

                    question,

                    answer,

                    req.params.id

                ],

                function(err){

                    if(err){

                        return res.status(500).json({
                            success:false
                        });

                    }

                    res.json({

                        success:true

                    });

                }

            );

        }

    );

});

// ==========================
// FAQ 삭제
// ==========================

router.delete("/faq/:id",(req,res)=>{

    const {

        studentId

    }=req.body;

    db.get(

        "SELECT isAdmin FROM students WHERE id=?",

        [studentId],

        (err,admin)=>{

            if(err){

                return res.status(500).json({
                    success:false
                });

            }

            if(!admin || !admin.isAdmin){

                return res.status(403).json({
                    success:false
                });

            }

            db.run(

                "DELETE FROM faq WHERE id=?",

                [req.params.id],

                function(err){

                    if(err){

                        return res.status(500).json({
                            success:false
                        });

                    }

                    res.json({

                        success:true

                    });

                }

            );

        }

    );

});
module.exports = router;