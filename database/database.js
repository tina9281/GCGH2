const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const bcrypt = require("bcrypt");

// DB 경로
const db = new sqlite3.Database(
    path.join(__dirname, "school.db"),
    (err) => {
        if (err) {
            console.error("데이터베이스 연결 실패");
            console.error(err.message);
        } else {
            console.log("데이터베이스 연결 성공");
        }
    }
);

// =========================
// 테이블 생성
// =========================

db.serialize(() => {

    // 학생
    db.run(`
        CREATE TABLE IF NOT EXISTS students (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            studentId TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            name TEXT NOT NULL,
            grade INTEGER NOT NULL,
            class INTEGER NOT NULL,
            number INTEGER NOT NULL,
            isAdmin INTEGER DEFAULT 0,
            mustChangePassword INTEGER DEFAULT 1
        )
    `);

    // 질문
    db.run(`
        CREATE TABLE IF NOT EXISTS questions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            writerId INTEGER NOT NULL,
            category TEXT NOT NULL,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            views INTEGER DEFAULT 0,
            createdAt TEXT NOT NULL,
            updatedAt TEXT
        )
    `);

    // 댓글
    db.run(`
        CREATE TABLE IF NOT EXISTS comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            questionId INTEGER NOT NULL,
            writerId INTEGER NOT NULL,
            content TEXT NOT NULL,
            createdAt TEXT NOT NULL,
            updatedAt TEXT
        )
    `);

    // 공감
    db.run(`
        CREATE TABLE IF NOT EXISTS likes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            questionId INTEGER NOT NULL,
            studentId INTEGER NOT NULL
        )
    `);

    // FAQ
    db.run(`
        CREATE TABLE IF NOT EXISTS faq (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category TEXT NOT NULL,
            question TEXT NOT NULL,
            answer TEXT NOT NULL
        )
    `);

    // 세션
    db.run(`
        CREATE TABLE IF NOT EXISTS sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            studentId INTEGER NOT NULL,
            token TEXT NOT NULL,
            createdAt TEXT NOT NULL,
            expiresAt TEXT NOT NULL
        )
    `);

    // =========================
    // 최초 관리자 생성
    // =========================

    db.get(
        "SELECT COUNT(*) AS count FROM students",
        (err, row) => {

            if (err) {
                console.error(err);
                return;
            }

            if (row.count === 0) {

                const adminPassword =
                    bcrypt.hashSync("1234", 10);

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
                        "1101",
                        adminPassword,
                        "관리자",
                        1,
                        1,
                        1,
                        1,
                        1
                    ],
                    (err) => {

                        if (err) {

                            console.error(err);

                        } else {

                            console.log("초기 관리자 계정 생성 완료");
                            console.log("아이디 : 1101");
                            console.log("비밀번호 : 1234");

                        }

                    }
                );

            }

        }
    );

});

module.exports = db;