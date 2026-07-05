
const bcrypt = require("bcrypt");
const pool = require("./postgres");



async function init() {

    try {

        console.log("PostgreSQL 초기화 시작");

        await pool.query(`
        DROP TABLE IF EXISTS sessions CASCADE;
        DROP TABLE IF EXISTS likes CASCADE;
        DROP TABLE IF EXISTS comments CASCADE;
        DROP TABLE IF EXISTS questions CASCADE;
        DROP TABLE IF EXISTS faq CASCADE;
        DROP TABLE IF EXISTS students CASCADE;
        `);
        // ==========================
        // students
        // ==========================

        await pool.query(`
            CREATE TABLE IF NOT EXISTS students (

                id SERIAL PRIMARY KEY,

                student_id TEXT UNIQUE NOT NULL,

                password TEXT NOT NULL,

                name TEXT NOT NULL,

                grade INTEGER NOT NULL,

                class INTEGER NOT NULL,

                number INTEGER NOT NULL,

                is_admin BOOLEAN DEFAULT FALSE,

                must_change_password BOOLEAN DEFAULT TRUE

            );
        `);

        // ==========================
        // questions
        // ==========================

        await pool.query(`
            CREATE TABLE IF NOT EXISTS questions (

                id SERIAL PRIMARY KEY,

                writer_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,

                category TEXT NOT NULL,

                title TEXT NOT NULL,

                content TEXT NOT NULL,

                views INTEGER DEFAULT 0,

                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                updated_at TIMESTAMP

            );
        `);

        // ==========================
        // comments
        // ==========================

        await pool.query(`
            CREATE TABLE IF NOT EXISTS comments (

                id SERIAL PRIMARY KEY,

                question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,

                writer_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,

                content TEXT NOT NULL,

                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                updated_at TIMESTAMP

            );
        `);

        // ==========================
        // likes
        // ==========================

        await pool.query(`
            CREATE TABLE IF NOT EXISTS likes (

                id SERIAL PRIMARY KEY,

                question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,

                student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,

                UNIQUE(question_id, student_id)

            );
        `);

        // ==========================
        // faq
        // ==========================

        await pool.query(`
            CREATE TABLE IF NOT EXISTS faq (

                id SERIAL PRIMARY KEY,

                category TEXT NOT NULL,

                question TEXT NOT NULL,

                answer TEXT NOT NULL

            );
        `);

        // ==========================
        // sessions
        // ==========================

        await pool.query(`
            CREATE TABLE IF NOT EXISTS sessions (

                id SERIAL PRIMARY KEY,

                student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,

                token TEXT NOT NULL,

                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                expires_at TIMESTAMP NOT NULL

            );
        `);

        // ==========================
        // 관리자 생성
        // ==========================

        const admin = await pool.query(
            `SELECT id FROM students WHERE student_id=$1`,
            ["1101"]
        );

        if (admin.rows.length === 0) {

            const hashedPassword =
                await bcrypt.hash("1234", 10);

            await pool.query(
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
                    $1,$2,$3,$4,$5,$6,$7,$8
                )
                `,
                [
                    "1101",
                    hashedPassword,
                    "관리자",
                    1,
                    1,
                    1,
                    true,
                    true
                ]
            );

            console.log("관리자 계정 생성 완료");

        } else {

            console.log("관리자 계정 이미 존재");

        }

        console.log("초기화 완료");

    }

    catch (err) {

        console.error(err);

    }

    finally {

        await pool.end();

    }

}

init();